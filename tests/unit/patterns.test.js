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

describe('T-015 design data, orientation, cutting instructions and reference lines (D-005, D-026)', () => {
  const pkgVersion = JSON.parse(readFileSync('package.json', 'utf8')).version;
  test('VERSION matches package.json and appears on the template', () => {
    expect(templateSvg(computeAll(P()))).toContain(`joining-pipes ${VERSION}`);
    expect(VERSION).toBe(pkgVersion);
  });
  test('template carries design line, orientation, labelled ticks and the datum', () => {
    const res = computeAll(P({ e: -12.25, thetaDeg: 22.5 }));
    const root = parse(templateSvg(res));
    const design = root.querySelector('text[data-role="design"]').textContent;
    for (const s of [`joining-pipes ${pkgVersion}`, 'angle 22.5°', 'main OD 200 × 10', 'branch OD 100 × 8', 'offset -12.25', 'set-on']) expect(design).toContain(s);
    const orient = root.querySelector('text[data-role="orientation"]').textContent;
    expect(orient).toContain('printed side out');
    expect(orient).toContain('offset side');
    for (const s of ['toe 0°', 'saddle 90° (offset side)', 'heel 180°', 'saddle 270°', 'toe 360°']) expect(root.textContent).toContain(s);
    const datum = root.querySelector('line[data-role="datum"]');
    expect(datum).not.toBeNull();
    expect(Number(datum.getAttribute('x2')) - Number(datum.getAttribute('x1'))).toBeCloseTo(2 * Math.PI * res.radii.ro, 2);
    expect(Number(datum.getAttribute('y1'))).toBeCloseTo(20, 3);
  });
  test.each([['centred', P()], ['offset beyond the bore', P({ e: 48 })], ['set-in, 90 deg', P({ seating: 'set-in', thetaDeg: 90 })]])('hole sheet: %s', (name, p) => {
    const res = computeAll(p);
    const root = parse(holeSvg(res));
    const W = Number(root.getAttribute('viewBox').split(/\s+/)[2]);
    expect(root.querySelector('text[data-role="design"]').textContent).toContain(p.seating);
    expect(root.querySelector('text[data-role="orientation"]').textContent).toContain('right-hand side = offset side');
    const torch = root.querySelector('text[data-role="torch"]').textContent;
    expect(torch).toContain('parallel to the branch axis');
    const g = (a) => ((Math.acos(Math.sin((p.thetaDeg * Math.PI) / 180) * Math.cos(a)) * 180) / Math.PI).toFixed(1);
    const aMax = Math.max(Math.abs(res.hole.sMin), Math.abs(res.hole.sMax)) / res.radii.Ro;
    expect(torch).toContain(`${g(0)}°`);
    expect(torch).toContain(`${g(aMax)}°`);
    const cl = root.querySelector('line[data-role="centreline"]');
    expect(cl).not.toBeNull();
    const x = Number(cl.getAttribute('x1'));
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(W);
    expect(Number(cl.getAttribute('x2'))).toBeCloseTo(x, 6);
  });
});
