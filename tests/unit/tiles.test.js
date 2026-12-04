// @vitest-environment jsdom
// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-014: tiled A4 pages of plan/DECISIONS.md D-025 (claim C-024).
import { describe, test, expect } from 'vitest';
import { computeAll } from '../../src/geometry.js';
import { templateSvg, holeSvg, tilePages } from '../../src/patterns.js';

const P = (o = {}) => ({ thetaDeg: 45, Dm: 200, tm: 10, Db: 100, tb: 8, e: 0, seating: 'set-on', ...o });
const parse = (text) => {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  expect(doc.getElementsByTagName('parsererror').length).toBe(0);
  return doc.documentElement;
};
const fullSize = (text) => {
  const vb = parse(text).getAttribute('viewBox').split(/\s+/).map(Number);
  return { W: vb[2], H: vb[3] };
};

describe('T-014 tiled A4 pages', () => {
  test.each([
    ['template, default', P(), 'template', templateSvg],
    ['hole, default', P(), 'hole', holeSvg],
    ['template, large pipes', P({ Dm: 1000, tm: 12, Db: 600, tb: 10, thetaDeg: 30 }), 'template', templateSvg],
    ['hole, large pipes', P({ Dm: 1000, tm: 12, Db: 600, tb: 10, thetaDeg: 30 }), 'hole', holeSvg],
  ])('%s', (name, p, kind, full) => {
    const res = computeAll(p);
    const { W, H } = fullSize(full(res));
    const pageW = 180, pageH = 257, overlap = 10;
    const tiles = tilePages(res, kind);
    // Footer height F is computed from the wrapped footer text (D-028); the window is pageH - F.
    const winH = Number(parse(tiles[0].svg).querySelector(':scope > svg').getAttribute('height'));
    expect(winH).toBeGreaterThanOrEqual(150);
    expect(winH).toBeLessThan(pageH);
    const cols = Math.max(1, Math.ceil((W - overlap) / (pageW - overlap)));
    const rows = Math.max(1, Math.ceil((H - overlap) / (winH - overlap)));
    expect(tiles).toHaveLength(rows * cols);
    tiles.forEach((t, k) => {
      expect(t.row).toBe(Math.floor(k / cols));
      expect(t.col).toBe(k % cols);
      expect(t.rows).toBe(rows);
      expect(t.cols).toBe(cols);
      for (const b of ['NaN', 'undefined', 'Infinity', '[object']) expect(t.svg).not.toContain(b);
      const root = parse(t.svg);
      expect(root.getAttribute('width')).toBe('180.000mm');
      expect(root.getAttribute('height')).toBe('257.000mm');
      const inner = root.querySelector(':scope > svg');
      expect(inner).not.toBeNull();
      const [x0, y0, w, h] = inner.getAttribute('viewBox').split(/\s+/).map(Number);
      expect(x0).toBeCloseTo(t.col * (pageW - overlap), 3);
      expect(y0).toBeCloseTo(t.row * (winH - overlap), 3);
      expect(w).toBeCloseTo(pageW, 3);
      expect(h).toBeCloseTo(winH, 3);
      expect(inner.querySelectorAll('path').length).toBeGreaterThan(0);
      expect(inner.querySelector('[data-role="tile-frame"]')).not.toBeNull();
      const bar = root.querySelector(':scope > line[data-role="scale-bar"]');
      expect(bar).not.toBeNull();
      expect(Number(bar.getAttribute('x2')) - Number(bar.getAttribute('x1'))).toBeCloseTo(100, 9);
      expect(root.textContent).toContain(`${t.row + 1}/${rows}`);
      expect(root.textContent).toContain(`${t.col + 1}/${cols}`);
      expect(root.textContent).toContain('100 mm scale check');
      expect(root.querySelector(':scope > text[data-role="design"]').textContent).toContain(`angle ${p.thetaDeg}°`);
      expect(root.querySelector(':scope > text[data-role="orientation"]')).not.toBeNull();
      expect(root.querySelector(':scope > text[data-role="legend"]')).not.toBeNull();
      if (kind === 'hole') expect(root.querySelector(':scope > text[data-role="torch"]').textContent).toContain('parallel to the branch axis');
      expect(Number(inner.getAttribute('height'))).toBeCloseTo(winH, 3);
    });
    // The windows cover the whole sheet.
    expect((cols - 1) * (pageW - overlap) + pageW).toBeGreaterThanOrEqual(W - 1e-9);
    expect((rows - 1) * (winH - overlap) + winH).toBeGreaterThanOrEqual(H - 1e-9);
  });
  test('the default template needs more than one A4 column', () => {
    expect(tilePages(computeAll(P()), 'template')[0].cols).toBeGreaterThanOrEqual(2);
  });
});
