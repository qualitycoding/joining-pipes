// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-034: the 3D geometry of src/scene3d.js against geometry.js (D-004, D-007; code review finding M-2, decision D-030).
// buildGeometry() is pure (no WebGL), so surfaces can be checked against the same oracles as the flat patterns.
import { describe, test, expect } from 'vitest';
import { computeAll, holeInterval } from '../../src/geometry.js';
import { buildGeometry, mountScene } from '../../src/scene3d.js';

const P = (o = {}) => ({ thetaDeg: 45, Dm: 200, tm: 10, Db: 100, tb: 8, e: 0, seating: 'set-on', ...o });
const CASES = {
  default: P(),
  'set-in with offset': P({ seating: 'set-in', e: 20, thetaDeg: 60 }),
  'equal diameters': P({ Db: 200, tb: 10, thetaDeg: 60 }),
  'offset, shallow angle': P({ e: -25, thetaDeg: 30 }),
};
const TOL = 1e-3; // positions are Float32; the radii are of the order of 100 mm

const arrays = (g) => ({ pos: g.getAttribute('position').array, nor: g.getAttribute('normal').array, idx: g.getIndex().array });
const partOf = (built, name) => built.parts.find(([n]) => n === name)[1];

describe.each(Object.entries(CASES))('T-034 3D geometry: %s', (name, p) => {
  const res = computeAll(p);
  const built = buildGeometry(res);
  const { Ro, Ri, ro, ri, Rseat, rHole } = res.radii;
  const th = res.thetaRad;
  const e = res.e;

  test('every surface is finite, indexed within range and has unit normals', () => {
    expect(built.parts.map(([n]) => n)).toEqual(['branchOuter', 'branchInner', 'branchEnd', 'mainOuter', 'mainInner']);
    for (const [part, g] of built.parts) {
      const { pos, nor, idx } = arrays(g);
      expect(pos.length, part).toBeGreaterThan(0);
      expect(pos.every(Number.isFinite), `${part} positions`).toBe(true);
      expect(idx.length % 3, part).toBe(0);
      expect(Math.max(...idx), part).toBeLessThan(pos.length / 3);
      for (let k = 0; k < nor.length; k += 3) expect(Math.abs(Math.hypot(nor[k], nor[k + 1], nor[k + 2]) - 1), `${part} normal`).toBeLessThan(1e-5);
    }
  });

  test('triangle winding agrees with the surface normals (front faces point outwards, or into the bore)', () => {
    for (const [part, g] of built.parts) {
      const { pos, nor, idx } = arrays(g);
      let positive = 0;
      let negative = 0;
      for (let k = 0; k < idx.length; k += 3) {
        const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3];
        const u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]];
        const v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
        const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const d = f[0] * nor[a] + f[1] * nor[a + 1] + f[2] * nor[a + 2];
        if (d > 1e-9) positive += 1;
        else if (d < -1e-9) negative += 1;
      }
      expect(positive, `${part} has front-facing triangles`).toBeGreaterThan(0);
      expect(negative, `${part} back-facing triangles`).toBe(0);
    }
  });

  test('branch surfaces lie on the branch cylinder, and the outer one meets the main cylinder on the seat radius', () => {
    const w = [Math.sin(th), 0, Math.cos(th)];
    const dist = (x, y, z) => {
      const d = [x, y - e, z];
      const along = d[0] * w[0] + d[2] * w[2];
      return Math.sqrt(Math.max(0, d[0] * d[0] + d[1] * d[1] + d[2] * d[2] - along * along));
    };
    for (const [part, r] of [['branchOuter', ro], ['branchInner', ri]]) {
      const { pos } = arrays(partOf(built, part));
      for (let k = 0; k < pos.length; k += 3) expect(Math.abs(dist(pos[k], pos[k + 1], pos[k + 2]) - r), part).toBeLessThanOrEqual(TOL);
      // Vertices alternate [start of the branch at the cut, free end]; the start lies on the seat cylinder.
      for (let k = 0; k < pos.length; k += 6) expect(Math.abs(Math.hypot(pos[k], pos[k + 1]) - Rseat), `${part} start`).toBeLessThanOrEqual(TOL);
    }
  });

  test('the main pipe surfaces have the right radii and their hole edges lie on the hole outline', () => {
    for (const [part, R] of [['mainOuter', Ro], ['mainInner', Ri]]) {
      const { pos } = arrays(partOf(built, part));
      let edge = 0;
      for (let k = 0; k < pos.length; k += 12) {
        // One column is [bottom, lowest hole z, highest hole z, top].
        const col = [0, 1, 2, 3].map((j) => pos.slice(k + 3 * j, k + 3 * j + 3));
        for (const q of col) expect(Math.abs(Math.hypot(q[0], q[1]) - R), `${part} radius`).toBeLessThanOrEqual(TOL);
        const s = R * Math.atan2(col[1][1], col[1][0]);
        const iv = holeInterval(R, rHole, e, th, s);
        if (iv && col[2][2] - col[1][2] > 1e-6) {
          expect(Math.abs(col[1][2] - iv.zLow), `${part} lower edge`).toBeLessThanOrEqual(TOL);
          expect(Math.abs(col[2][2] - iv.zHigh), `${part} upper edge`).toBeLessThanOrEqual(TOL);
          edge += 1;
        }
      }
      expect(edge, `${part} columns inside the hole`).toBeGreaterThan(100);
    }
  });

  test('the intersection curve lies on both the main cylinder and the branch outer surface', () => {
    const pts = built.curve.getAttribute('position').array;
    expect(pts.length / 3).toBeGreaterThan(700);
    const w = [Math.sin(th), 0, Math.cos(th)];
    for (let k = 0; k < pts.length; k += 3) {
      expect(Math.abs(Math.hypot(pts[k], pts[k + 1]) - Rseat), 'main cylinder').toBeLessThanOrEqual(TOL);
      const d = [pts[k], pts[k + 1] - e, pts[k + 2]];
      const along = d[0] * w[0] + d[2] * w[2];
      const perp = Math.sqrt(Math.max(0, d[0] * d[0] + d[1] * d[1] + d[2] * d[2] - along * along));
      expect(Math.abs(perp - ro), 'branch cylinder').toBeLessThanOrEqual(TOL);
    }
  });
});

describe('T-034 mountScene without WebGL', () => {
  test('throws "WebGL unavailable" and creates nothing else', () => {
    const container = { ownerDocument: { createElement: () => ({ getContext: () => null }) } };
    expect(() => mountScene(container, computeAll(P()))).toThrow('WebGL unavailable');
  });
});
