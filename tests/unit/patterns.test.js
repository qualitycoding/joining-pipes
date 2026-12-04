// @vitest-environment jsdom
// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-009: SVG output format of plan/DECISIONS.md D-005 and D-006 (claim C-012).
import { describe, test, expect } from 'vitest';
import { computeAll } from '../../src/geometry.js';
import { templateSvg, holeSvg, VERSION } from '../../src/patterns.js';
import { readFileSync } from 'node:fs';

const P = (o = {}) => ({ thetaDeg: 45, Dm: 200, tm: 10, Db: 100, tb: 8, e: 0, seating: 'set-on', ...o });

function parse(svgText) {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  expect(doc.getElementsByTagName('parsererror').length, 'well-formed XML').toBe(0);
  const root = doc.documentElement;
  expect(root.namespaceURI).toBe('http://www.w3.org/2000/svg');
  expect(root.localName).toBe('svg');
  return root;
}

function points(path) {
  const d = path.getAttribute('d');
  expect(d).toMatch(/^M[-\d. L]+$/);
  for (const n of d.match(/-?\d+(\.\d+)?/g)) expect(n.split('.')[1]?.length ?? 0).toBeLessThanOrEqual(3);
  const nums = d.match(/-?\d+(\.\d+)?/g).map(Number);
  const pts = [];
  for (let k = 0; k < nums.length; k += 2) pts.push([nums[k], nums[k + 1]]);
  return pts;
}

function checkRoot(root) {
  const w = root.getAttribute('width');
  const h = root.getAttribute('height');
  expect(w).toMatch(/^\d+(\.\d{1,3})?mm$/);
  expect(h).toMatch(/^\d+(\.\d{1,3})?mm$/);
  const vb = root.getAttribute('viewBox').split(/\s+/).map(Number);
  expect(vb[0]).toBe(0);
  expect(vb[1]).toBe(0);
  expect(Math.abs(vb[2] - parseFloat(w))).toBeLessThanOrEqual(0.001);
  expect(Math.abs(vb[3] - parseFloat(h))).toBeLessThanOrEqual(0.001);
  const bar = root.querySelector('line[data-role="scale-bar"]');
  expect(bar).not.toBeNull();
  expect(Number(bar.getAttribute('x2')) - Number(bar.getAttribute('x1'))).toBeCloseTo(100, 9);
  expect(root.textContent).toContain('100 mm scale check');
  return { W: vb[2], H: vb[3] };
}

const BAD = ['NaN', 'undefined', 'Infinity', '[object', 'null'];

describe('T-009 branch template SVG', () => {
  test.each([['default', P()], ['equal diameters', P({ Db: 200, tb: 10, thetaDeg: 60 })], ['set-in offset', P({ seating: 'set-in', e: 20 })]])('%s', (name, p) => {
    const res = computeAll(p);
    const text = templateSvg(res);
    for (const b of BAD) expect(text).not.toContain(b);
    const root = parse(text);
    const { W, H } = checkRoot(root);
    const ro = res.radii.ro;
    for (const curve of ['od', 'id', 'env']) {
      const path = root.querySelector(`path[data-curve="${curve}"]`);
      expect(path, curve).not.toBeNull();
      expect(path.getAttribute('fill')).toBe('none');
      const pts = points(path);
      const xs = pts.map(([x]) => x);
      expect(Math.min(...xs)).toBeCloseTo(20, 3);
      expect(Math.abs(Math.max(...xs) - Math.min(...xs) - 2 * Math.PI * ro)).toBeLessThanOrEqual(0.002);
      for (const [x, y] of pts) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(W);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(H);
      }
    }
    // Margin offset: the first od point is the computeAll point shifted by (20, 20).
    const first = points(root.querySelector('path[data-curve="od"]'))[0];
    expect(Math.abs(first[0] - (res.template.od[0][0] + 20))).toBeLessThanOrEqual(0.0006);
    expect(Math.abs(first[1] - (res.template.od[0][1] + 20))).toBeLessThanOrEqual(0.0006);
    expect(root.querySelector('path[data-curve="env"]').getAttribute('stroke-width')).toBe('0.5');
    expect(root.textContent).toContain('Wrap width');
    expect(root.textContent).toContain((2 * Math.PI * ro).toFixed(1));
  });
});

describe('T-009 main pipe hole SVG', () => {
  test.each([['default', P()], ['set-in', P({ seating: 'set-in' })], ['offset', P({ e: -30 })]])('%s', (name, p) => {
    const res = computeAll(p);
    const text = holeSvg(res);
    for (const b of BAD) expect(text).not.toContain(b);
    const root = parse(text);
    checkRoot(root);
    const path = root.querySelector('path[data-curve="hole"]');
    expect(path).not.toBeNull();
    const pts = points(path);
    const xs = pts.map(([x]) => x);
    const ys = pts.map(([, y]) => y);
    expect(Math.abs(Math.max(...xs) - Math.min(...xs) - (res.hole.sMax - res.hole.sMin))).toBeLessThanOrEqual(0.002);
    expect(Math.abs(Math.max(...ys) - Math.min(...ys) - (res.hole.zMax - res.hole.zMin))).toBeLessThanOrEqual(0.002);
    expect(path.getAttribute('stroke-width')).toBe('0.5');
  });
  test('default set-on hole: bore 42 mm on R_o = 100 mm at 45 deg', () => {
    const res = computeAll(P());
    // s span 2*100*asin(0.42); z from (100 cos45 - 42)/sin45 to (100 cos45 + 42)/sin45.
    expect(res.hole.sMax - res.hole.sMin).toBeCloseTo(2 * 100 * Math.asin(0.42), 2);
    expect(res.hole.zMin).toBeCloseTo((100 * Math.SQRT1_2 - 42) / Math.SQRT1_2, 2);
    expect(res.hole.zMax).toBeCloseTo((100 * Math.SQRT1_2 + 42) / Math.SQRT1_2, 2);
  });
});

describe('T-009 non-finite input is refused', () => {
  test('templateSvg throws on a NaN coordinate', () => {
    const res = computeAll(P());
    const broken = { ...res, template: { ...res.template, od: [[0, NaN], ...res.template.od.slice(1)] } };
    expect(() => templateSvg(broken)).toThrow('non-finite coordinate');
  });
});

describe('T-015 design data, orientation, cutting instructions and reference lines (D-005, D-026, D-028)', () => {
  const pkgVersion = JSON.parse(readFileSync('package.json', 'utf8')).version;
  const text = (root, role) => {
    const el = root.querySelector(`text[data-role="${role}"]`);
    expect(el, role).not.toBeNull();
    return el.textContent;
  };
  const pathPts = (root, curve) => points(root.querySelector(`path[data-curve="${curve}"]`));
  test('VERSION matches package.json and appears on the template', () => {
    expect(templateSvg(computeAll(P()))).toContain(`joining-pipes ${VERSION} (build `);
    expect(VERSION).toBe(pkgVersion);
  });
  test('template carries design line, legend, keep/waste, orientation, labelled ticks and the datum', () => {
    const res = computeAll(P({ e: -12.25, thetaDeg: 22.5 }));
    const root = parse(templateSvg(res));
    const design = text(root, 'design');
    for (const s of [`joining-pipes ${pkgVersion} (build `, 'angle 22.5°', 'main OD 200 × 10', 'branch OD 100 × 8', 'offset -12.25', 'set-on']) expect(design).toContain(s);
    expect(text(root, 'legend')).toContain('Cut along the thick line');
    expect(text(root, 'legend')).toContain('below the thick line is waste');
    const orient = text(root, 'orientation');
    expect(orient).toContain('Wrap printed side out, top edge towards the free end of the branch');
    expect(orient).toContain('The 90° saddle goes on the right-hand side (right when looking along the main pipe in the direction the branch leans).');
    for (const s of ['toe 0°', 'saddle 90° (right-hand side)', 'heel 180°', 'saddle 270°', 'toe 360°']) expect(root.textContent).toContain(s);
    const datum = root.querySelector('line[data-role="datum"]');
    expect(Number(datum.getAttribute('x2')) - Number(datum.getAttribute('x1'))).toBeCloseTo(2 * Math.PI * res.radii.ro, 2);
    expect(Number(datum.getAttribute('y1'))).toBeCloseTo(20, 3);
    const ys = ['od', 'id', 'env'].flatMap((c) => pathPts(root, c).map(([, y]) => y));
    const keepY = Number(root.querySelector('text[data-role="keep"]').getAttribute('y'));
    const wasteY = Number(root.querySelector('text[data-role="waste"]').getAttribute('y'));
    expect(keepY).toBeGreaterThan(20);
    expect(keepY).toBeLessThan(Math.min(...ys));
    expect(wasteY).toBeGreaterThan(Math.max(...ys));
    // Not mirrored: the OD point at phi = 90 deg has the sheet y of computeAll.
    const xc = 20 + res.radii.ro * (Math.PI / 2);
    const od = pathPts(root, 'od');
    const k = od.findIndex(([x]) => Math.abs(x - xc) <= 0.0006);
    expect(k).toBeGreaterThanOrEqual(0);
    const j = res.template.od.findIndex(([x]) => Math.abs(x + 20 - xc) <= 0.0006);
    expect(Math.abs(od[k][1] - (res.template.od[j][1] + 20))).toBeLessThanOrEqual(0.0006);
  });
  test('narrow pipes still give a sheet at least 180 mm wide', () => {
    const root = parse(templateSvg(computeAll(P({ Dm: 40, tm: 3, Db: 20, tb: 2 }))));
    expect(Number(root.getAttribute('viewBox').split(/\s+/)[2])).toBeGreaterThanOrEqual(180);
  });
  test('long texts are wrapped into tspans whose text reads as one sentence', () => {
    const root = parse(holeSvg(computeAll(P())));
    const torch = root.querySelector('text[data-role="torch"]');
    expect(torch.querySelectorAll('tspan').length).toBeGreaterThanOrEqual(2);
    expect(torch.getAttribute('font-family')).toContain('DejaVu Sans');
    expect(torch.textContent).toContain('Cut with the torch parallel to the branch axis (tilted towards the way the branch leans), not square to the pipe.');
  });
  const g = (thetaDeg, a) => ((Math.acos(Math.sin((thetaDeg * Math.PI) / 180) * Math.cos(a)) * 180) / Math.PI).toFixed(1);
  test.each([
    ['centred', P(), true],
    ['offset beyond the bore', P({ e: 48 }), false],
    ['set-in, 90 deg', P({ seating: 'set-in', thetaDeg: 90 }), true],
    ['shallow angle', P({ thetaDeg: 20 }), true],
  ])('hole sheet: %s', (name, p, spansCentre) => {
    const res = computeAll(p);
    const root = parse(holeSvg(res));
    const W = Number(root.getAttribute('viewBox').split(/\s+/)[2]);
    expect(text(root, 'design')).toContain(p.seating);
    expect(text(root, 'legend')).toContain('Cut along the line; the inside is the hole.');
    expect(text(root, 'orientation')).toContain('right-hand side = right when looking along the main pipe in the direction the branch leans');
    const torch = text(root, 'torch');
    expect(torch).toContain('parallel to the branch axis');
    const Ro = res.radii.Ro;
    expect(torch).toContain(`${g(p.thetaDeg, res.hole.sMin / Ro)}° at the left edge`);
    expect(torch).toContain(`${g(p.thetaDeg, res.hole.sMax / Ro)}° at the right edge`);
    if (spansCentre) expect(torch).toContain(`${g(p.thetaDeg, 0)}° on the centreline`);
    else expect(torch).not.toContain('on the centreline');
    const maxG = Math.max(...[res.hole.sMin, res.hole.sMax, ...(spansCentre ? [0] : [])].map((s) => Number(g(p.thetaDeg, s / Ro))));
    if (maxG > 45) expect(torch).toContain('use a cutting guide');
    else expect(torch).not.toContain('cutting guide');
    const cl = root.querySelector('line[data-role="centreline"]');
    const x = Number(cl.getAttribute('x1'));
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(W);
    expect(Number(cl.getAttribute('x2'))).toBeCloseTo(x, 6);
  });
  test('hole sheet is neither mirrored nor upside down (offset 30 mm, 45 deg)', () => {
    const res = computeAll(P({ e: 30 }));
    const root = parse(holeSvg(res));
    const cx = Number(root.querySelector('line[data-role="centreline"]').getAttribute('x1'));
    const pts = pathPts(root, 'hole');
    const xs = pts.map(([x]) => x);
    const ys = pts.map(([, y]) => y);
    expect(Math.abs(Math.max(...xs) - cx - res.hole.sMax)).toBeLessThanOrEqual(0.002);
    expect(Math.abs(cx - Math.min(...xs) + res.hole.sMin)).toBeLessThanOrEqual(0.002);
    // For theta < 90 deg the widest point lies below the middle of the hole's height (larger sheet y).
    const widest = pts[xs.indexOf(Math.max(...xs))];
    expect(widest[1]).toBeGreaterThan((Math.min(...ys) + Math.max(...ys)) / 2);
    expect(Math.min(...ys)).toBeCloseTo(20, 3);
  });
});
