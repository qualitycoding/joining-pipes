// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// Geometry tests. Oracle values come from the research note's worked-example table
// (docs/research/Pipe_Intersection_Geometry_Equations.pdf, p. 8), reproduced independently
// by research/spikes/s02_worked_example.mjs (claims C-006, C-007).
import { describe, test, expect } from 'vitest';
import { coping, envelope, curve3d, holePoint, holeInterval, samplePhi, computeAll } from '../../src/geometry.js';

const deg = Math.PI / 180;
const TH = 45 * deg;
// Table rows: [phi deg, L_OD e=0, L_ID e=0, L_OD e=25, L_ID e=25, s_h, Z_h]; R_o=100, r_o=50, r_i=42.
const TABLE = [
  [0, 91.42, 99.42, 86.93, 94.93, 0.0, 29.29],
  [45, 96.93, 105.34, 77.4, 88.69, 36.14, 43.54],
  [90, 122.47, 128.34, 93.54, 104.99, 52.36, 86.6],
  [120, 152.48, 152.73, 128.3, 132.65, 44.78, 125.49],
  [135, 167.64, 164.74, 148.11, 148.09, 36.14, 143.54],
  [180, 191.42, 183.42, 186.93, 178.93, 0.0, 170.71],
  [270, 122.47, 128.34, 136.93, 139.36, -52.36, 86.6],
];
const TOL = 0.006; // the table prints two decimals

// Deterministic pseudo-random numbers (mulberry32) so failures are reproducible.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function params(overrides = {}) {
  return { thetaDeg: 45, Dm: 200, tm: 10, Db: 100, tb: 8, e: 0, seating: 'set-on', ...overrides };
}

describe('T-001 coping L(phi) against the worked-example table (C-001, C-006)', () => {
  test.each(TABLE)('phi=%s deg', (p, odE0, idE0, odE25, idE25) => {
    expect(Math.abs(coping(100, 50, 0, TH, p * deg) - odE0), 'L_OD e=0').toBeLessThanOrEqual(TOL);
    expect(Math.abs(coping(100, 42, 0, TH, p * deg) - idE0), 'L_ID e=0').toBeLessThanOrEqual(TOL);
    expect(Math.abs(coping(100, 50, 25, TH, p * deg) - odE25), 'L_OD e=25').toBeLessThanOrEqual(TOL);
    expect(Math.abs(coping(100, 42, 25, TH, p * deg) - idE25), 'L_ID e=25').toBeLessThanOrEqual(TOL);
  });
  test('returns NaN where the radicand is negative', () => {
    expect(Number.isNaN(coping(100, 50, 80, TH, 90 * deg))).toBe(true);
  });
});

describe('T-002 unrolled hole against the worked-example table (C-003, C-006)', () => {
  test.each(TABLE)('phi=%s deg', (p, a, b, c, d, sh, zh) => {
    const h = holePoint(100, 50, 0, TH, p * deg);
    expect(Math.abs(h.s - sh), 's_h').toBeLessThanOrEqual(TOL);
    expect(Math.abs(h.z - zh), 'Z_h').toBeLessThanOrEqual(TOL);
  });
  test('holeInterval gives the axial extent on the top centreline and null outside the span', () => {
    const iv = holeInterval(100, 50, 0, TH, 0);
    expect(Math.abs(iv.zLow - 29.29)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(iv.zHigh - 170.71)).toBeLessThanOrEqual(TOL);
    expect(holeInterval(100, 50, 0, TH, 60)).toBeNull();
    expect(holeInterval(100, 50, 0, TH, -60)).toBeNull();
  });
  test('every hole outline vertex lies on one end of its holeInterval', () => {
    for (const p of [params(), params({ e: 25 }), params({ seating: 'set-in' }), params({ thetaDeg: 90, Db: 200, tb: 10 })]) {
      const res = computeAll(p);
      const { Ro, rHole } = res.radii;
      for (const [s, z] of res.hole.outline) {
        const iv = holeInterval(Ro, rHole, res.e, res.thetaRad, s);
        expect(iv, `interval at s=${s}`).not.toBeNull();
        const d = Math.min(Math.abs(z - iv.zLow), Math.abs(z - iv.zHigh));
        expect(d, `vertex (${s}, ${z})`).toBeLessThanOrEqual(1e-6 * Ro + 1e-6);
      }
    }
  });
});

describe('T-003 radial-cut envelope (C-004, C-007)', () => {
  test('mid-wall maxima quoted under the table', () => {
    expect(Math.abs(envelope(100, 42, 50, 0, TH, 120 * deg).L - 152.75)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(envelope(100, 42, 50, 25, TH, 135 * deg).L - 148.21)).toBeLessThanOrEqual(TOL);
  });
  test('heavy-wall example: r* = 54.17 mm and 0.23 mm protrusion', () => {
    const p = 125 * deg;
    const env = envelope(100, 45, 60, 0, TH, p);
    expect(Math.abs(env.rStar - 54.167)).toBeLessThanOrEqual(0.01);
    const protrusion = env.L - Math.max(coping(100, 45, 0, TH, p), coping(100, 60, 0, TH, p));
    expect(Math.abs(protrusion - 0.2306)).toBeLessThanOrEqual(TOL);
  });
  test('envelope is never below either wall edge (random cases)', () => {
    const rand = rng(7);
    for (let k = 0; k < 500; k++) {
      const R = 20 + rand() * 480;
      const rOut = rand() * R * 0.95;
      const rIn = rOut * (0.3 + rand() * 0.69);
      const e = (rand() - 0.5) * 2 * (R - rOut) * 0.99;
      const th = (5 + rand() * 85) * deg;
      const p = rand() * 2 * Math.PI;
      const env = envelope(R, rIn, rOut, e, th, p);
      expect(env.L).toBeGreaterThanOrEqual(coping(R, rIn, e, th, p) - 1e-9 * R);
      expect(env.L).toBeGreaterThanOrEqual(coping(R, rOut, e, th, p) - 1e-9 * R);
      expect(env.rStar).toBeGreaterThanOrEqual(rIn - 1e-9);
      expect(env.rStar).toBeLessThanOrEqual(rOut + 1e-9);
    }
  });
});

describe('T-003b envelope is the maximum across the whole wall (C-004, C-007; assumption audit AA-4)', () => {
  test('random cases including sin(phi) < 0 and e != 0', () => {
    const rand = rng(2024);
    let negSin = 0;
    for (let k = 0; k < 400; k++) {
      const R = 20 + rand() * 480;
      const rOut = rand() * R * 0.95;
      const rIn = rOut * (0.3 + rand() * 0.69);
      const e = (rand() - 0.5) * 2 * (R - rOut) * 0.99;
      const th = (5 + rand() * 85) * deg;
      const p = rand() * 2 * Math.PI;
      if (Math.sin(p) < 0) negSin += 1;
      const env = envelope(R, rIn, rOut, e, th, p);
      for (let j = 0; j <= 50; j++) {
        const r = rIn + ((rOut - rIn) * j) / 50;
        expect(env.L, `R=${R} rIn=${rIn} rOut=${rOut} e=${e} th=${th} phi=${p} r=${r}`).toBeGreaterThanOrEqual(coping(R, r, e, th, p) - 1e-9 * R);
      }
      expect(Math.abs(env.L - coping(R, env.rStar, e, th, p))).toBeLessThanOrEqual(1e-9 * R);
    }
    expect(negSin).toBeGreaterThan(100);
  });
});

describe('T-004 intersection points lie on both cylinders (C-001, C-002)', () => {
  test('random full-penetration cases', () => {
    const rand = rng(42);
    for (let k = 0; k < 2000; k++) {
      const R = 10 + rand() * 990;
      const r = rand() * R;
      const e = (rand() - 0.5) * 2 * (R - r);
      const th = (1 + rand() * 89) * deg;
      const p = rand() * 2 * Math.PI;
      const [X, Y, Z] = curve3d(R, r, e, th, p);
      const scale = R * R;
      expect(Math.abs(X * X + Y * Y - R * R) / scale, 'on main cylinder').toBeLessThanOrEqual(1e-9);
      expect(X).toBeGreaterThanOrEqual(0);
      // Distance from the branch axis through (0, e, 0) with direction w = (sin th, 0, cos th).
      const dx = X, dy = Y - e, dz = Z;
      const along = dx * Math.sin(th) + dz * Math.cos(th);
      const perp2 = dx * dx + dy * dy + dz * dz - along * along;
      expect(Math.abs(perp2 - r * r) / scale, 'on branch cylinder').toBeLessThanOrEqual(1e-9);
      // The axial coordinate along w equals coping().
      expect(Math.abs(along - coping(R, r, e, th, p)) / R).toBeLessThanOrEqual(1e-9);
    }
  });
});

describe('T-005 equal diameters keep exact right-angle corners (C-005, D-002)', () => {
  test('vertices at phi = 90 and 270 deg with one-sided slopes whose product is -1', () => {
    const p = params({ thetaDeg: 60, Dm: 200, tm: 10, Db: 200, tb: 10 });
    const res = computeAll(p);
    const ro = res.radii.ro;
    const th = res.thetaRad;
    for (const corner of [Math.PI / 2, (3 * Math.PI) / 2]) {
      const xc = ro * corner;
      const i = res.template.od.findIndex(([x]) => Math.abs(x - xc) <= 1e-9 * ro);
      expect(i, `vertex at x=${xc}`).toBeGreaterThan(0);
      const [x0, y0] = res.template.od[i - 1];
      const [x1, y1] = res.template.od[i];
      const [x2, y2] = res.template.od[i + 1];
      const left = (y1 - y0) / (x1 - x0);
      const right = (y2 - y1) / (x2 - x1);
      expect(Math.abs(left * right + 1), `slope product at ${corner}`).toBeLessThanOrEqual(0.01);
      // Sheet y = Lref - L, so the sheet slopes are the negatives of dL/ds.
      // Left of 90 deg the sheet slope is +tan(theta/2); left of 270 deg it is +cot(theta/2).
      const expectLeft = corner < Math.PI ? Math.tan(th / 2) : 1 / Math.tan(th / 2);
      expect(Math.abs(left - expectLeft) / Math.abs(expectLeft)).toBeLessThanOrEqual(0.01);
    }
  });
});

function chordDeviation(points, trueY, ro) {
  let worst = 0;
  for (let k = 1; k < points.length; k++) {
    const [xa, ya] = points[k - 1];
    const [xb, yb] = points[k];
    const xm = (xa + xb) / 2;
    const ym = trueY(xm / ro);
    const len = Math.hypot(xb - xa, yb - ya);
    const dist = len === 0 ? Math.hypot(xm - xa, ym - ya) : Math.abs((xb - xa) * (ya - ym) - (xa - xm) * (yb - ya)) / len;
    worst = Math.max(worst, dist);
  }
  return worst;
}

describe('T-006 chord deviation of every template curve <= 0.05 mm (D-002)', () => {
  const cases = {
    default: params(),
    equalDiameters: params({ thetaDeg: 60, Db: 200, tb: 10 }),
    nearTangency: params({ tm: 2, e: 50 }),
    offset: params({ e: 25 }),
    shallowAngle: params({ thetaDeg: 10 }),
    setIn: params({ seating: 'set-in' }),
  };
  test.each(Object.entries(cases))('%s', (name, p) => {
    const res = computeAll(p);
    const { Rseat, ro, ri } = res.radii;
    const { e, thetaRad: th } = res;
    const Lref = res.template.Lref;
    const odY = (phi) => Lref - coping(Rseat, ro, e, th, phi);
    const idY = (phi) => Lref - coping(Rseat, ri, e, th, phi);
    const envY = (phi) => Lref - envelope(Rseat, ri, ro, e, th, phi).L;
    expect(chordDeviation(res.template.od, odY, ro), 'od').toBeLessThanOrEqual(0.05);
    expect(chordDeviation(res.template.id, idY, ro), 'id').toBeLessThanOrEqual(0.05);
    expect(chordDeviation(res.template.env, envY, ro), 'env').toBeLessThanOrEqual(0.05);
  });
  test('samplePhi returns a sorted set covering [0, 2*PI] with the four exact azimuths', () => {
    const phis = samplePhi((phi) => [50 * phi, 10 * Math.sin(phi)]);
    expect(phis[0]).toBe(0);
    expect(phis[phis.length - 1]).toBe(2 * Math.PI);
    for (const a of [Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) expect(phis).toContain(a);
    for (let k = 1; k < phis.length; k++) expect(phis[k]).toBeGreaterThan(phis[k - 1]);
    expect(phis.length).toBeGreaterThanOrEqual(1441);
  });
});

describe('T-008 seating selects the radii of D-004', () => {
  test('set-on', () => {
    const r = computeAll(params()).radii;
    expect(r).toMatchObject({ Ro: 100, Ri: 90, ro: 50, ri: 42, Rseat: 100, rHole: 42 });
  });
  test('computeAll returns the validated params unchanged', () => {
    const p = params({ e: 12.5 });
    expect(computeAll(p).params).toEqual(p);
  });
  test('set-in', () => {
    const r = computeAll(params({ seating: 'set-in' })).radii;
    expect(r).toMatchObject({ Ro: 100, Ri: 90, ro: 50, ri: 42, Rseat: 90, rHole: 50 });
  });
});

describe('T-010 template sheet coordinates and datum (D-005)', () => {
  test.each([['set-on', params()], ['set-in offset', params({ seating: 'set-in', e: -20, thetaDeg: 70 })]])('%s', (name, p) => {
    const res = computeAll(p);
    const { Rseat, ro, ri } = res.radii;
    const { e, thetaRad: th } = res;
    const t = res.template;
    expect(Math.abs(t.width - 2 * Math.PI * ro)).toBeLessThanOrEqual(1e-9 * ro);
    let maxL = -Infinity;
    for (const [curve, r] of [[t.od, ro], [t.id, ri]]) {
      expect(curve[0][0]).toBe(0);
      expect(Math.abs(curve[curve.length - 1][0] - 2 * Math.PI * ro)).toBeLessThanOrEqual(1e-9 * ro);
      for (const [x, y] of curve) {
        const L = coping(Rseat, r, e, th, x / ro);
        expect(Math.abs(y + L - t.Lref)).toBeLessThanOrEqual(1e-9 * Rseat + 1e-9);
        maxL = Math.max(maxL, L);
      }
    }
    for (const [x, y] of t.env) maxL = Math.max(maxL, t.Lref - y);
    expect(Math.abs(t.Lref - (maxL + 20))).toBeLessThanOrEqual(0.05);
    // Hole span on the main OD: s from Ro*asin((e - rHole)/Ro) to Ro*asin((e + rHole)/Ro) (C-003).
    const { Ro, rHole } = res.radii;
    expect(Math.abs(res.hole.sMin - Ro * Math.asin((e - rHole) / Ro))).toBeLessThanOrEqual(0.01);
    expect(Math.abs(res.hole.sMax - Ro * Math.asin((e + rHole) / Ro))).toBeLessThanOrEqual(0.01);
  });
});
