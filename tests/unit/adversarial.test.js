// @vitest-environment jsdom
// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-035 to T-038: breaks confirmed by the adversarial review (reviews/ADVERSARIAL_REVIEW.md, decision D-031).
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';

const spy = { tilePages: 0 };
vi.mock('../../src/patterns.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, tilePages: (...a) => { spy.tilePages += 1; return actual.tilePages(...a); } };
});

const { computeAll } = await import('../../src/geometry.js');
const { templateSvg, holeSvg, tileCount, tilePages } = await import('../../src/patterns.js');
const { validate, DEFAULTS } = await import('../../src/validate.js');
const { startApp } = await import('../../src/app.js');

const P = (o = {}) => ({ thetaDeg: 45, Dm: 200, tm: 10, Db: 100, tb: 8, e: 0, seating: 'set-on', ...o });
const parse = (text) => new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;

describe('T-035 template tick labels stay readable and on the sheet (M-1)', () => {
  const FONT = 3.5;
  const box = (t) => {
    const w = t.textContent.length * 0.65 * FONT;
    const x = Number(t.getAttribute('x'));
    const a = t.getAttribute('text-anchor');
    const x0 = a === 'start' ? x : a === 'end' ? x - w : x - w / 2;
    return { x0, x1: x0 + w, y0: Number(t.getAttribute('y')) - FONT, y1: Number(t.getAttribute('y')) };
  };
  test.each([[10], [20], [30], [40], [60], [100], [300]])('branch OD %s mm', (Db) => {
    const res = computeAll(P({ Db, tb: Math.min(8, Db / 4), Dm: Math.max(200, Db), tm: 5 }));
    const root = parse(templateSvg(res));
    const W = Number(root.getAttribute('viewBox').split(/\s+/)[2]);
    const boxes = [...root.querySelectorAll('text[data-role="tick-label"]')].map(box);
    expect(boxes).toHaveLength(5);
    for (const b of boxes) {
      expect(b.x0).toBeGreaterThanOrEqual(0);
      expect(b.x1).toBeLessThanOrEqual(W);
      expect(b.y0).toBeGreaterThanOrEqual(0);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const rowsOverlap = boxes[i].y0 < boxes[j].y1 && boxes[j].y0 < boxes[i].y1;
        const colsOverlap = boxes[i].x0 < boxes[j].x1 && boxes[j].x0 < boxes[i].x1;
        expect(rowsOverlap && colsOverlap, `labels ${i} and ${j} overlap`).toBe(false);
      }
    }
  });
  test('short marks are explained in the text band, in full', () => {
    const root = parse(templateSvg(computeAll(P({ Db: 20, tb: 2 }))));
    const key = root.querySelector('text[data-role="ticks-key"]');
    expect(key).not.toBeNull();
    for (const s of ['toe 0°', 'saddle 90° (right-hand side)', 'heel 180°', 'saddle 270°', 'toe 360°']) expect(key.textContent).toContain(s);
  });
  test('wide templates keep the full labels and have no key line', () => {
    const root = parse(templateSvg(computeAll(P())));
    expect(root.querySelector('text[data-role="ticks-key"]')).toBeNull();
    expect(root.textContent).toContain('saddle 90° (right-hand side)');
  });
});

describe('T-036 handedness wording says which way up the pipe is (M-2)', () => {
  const orient = (svg) => parse(svg).querySelector('text[data-role="orientation"]').textContent;
  test('both sheets say the branch is above', () => {
    const res = computeAll(P());
    expect(orient(templateSvg(res))).toContain('with the branch above');
    expect(orient(holeSvg(res))).toContain('with the branch above');
  });
  test('at 90 degrees both sheets say to pick one direction and keep it; at other angles they do not', () => {
    const sq = computeAll(P({ thetaDeg: 90 }));
    for (const svg of [templateSvg(sq), holeSvg(sq)]) expect(orient(svg)).toContain('At 90° the branch does not lean');
    const res = computeAll(P({ thetaDeg: 89 }));
    for (const svg of [templateSvg(res), holeSvg(res)]) expect(orient(svg)).not.toContain('At 90°');
  });
  test('the page says the same', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain('with the branch on top');
    expect(html).toContain('At 90° the branch does not lean');
    expect(html).toMatch(/<label for="offset">[^<]*with the branch on top/);
  });
});

function buildDom(extra = {}) {
  document.body.innerHTML = '';
  const values = { angle: '45', mainOd: '200', mainWall: '10', branchOd: '100', branchWall: '8', offset: '0', ...extra };
  for (const [id, v] of Object.entries(values)) {
    const i = document.createElement('input');
    i.id = id;
    i.value = v;
    document.body.append(i);
  }
  const sel = document.createElement('select');
  sel.id = 'seating';
  for (const v of ['set-on', 'set-in']) {
    const o = document.createElement('option');
    o.value = v;
    sel.append(o);
  }
  document.body.append(sel);
  const ul = document.createElement('ul');
  ul.id = 'errors';
  document.body.append(ul);
  for (const id of ['template', 'hole', 'view3d', 'print-area']) {
    const d = document.createElement('div');
    d.id = id;
    document.body.append(d);
  }
  for (const id of ['download-template', 'download-hole', 'print-tiles']) {
    const b = document.createElement('button');
    b.id = id;
    document.body.append(b);
  }
}
const setField = (id, value) => {
  const el = document.getElementById(id);
  el.value = value;
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
};

describe('T-037 the sheet cap is checked before any tile is built (L-3)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/joining-pipes/?no3d=1');
    spy.tilePages = 0;
  });
  test('tileCount equals the number of tiles tilePages returns', () => {
    for (const p of [P(), P({ Dm: 1000, tm: 12, Db: 600, tb: 10, thetaDeg: 30 }), P({ thetaDeg: 90, Db: 200, tb: 10 })]) {
      const res = computeAll(p);
      for (const kind of ['template', 'hole']) expect(tileCount(res, kind)).toBe(tilePages(res, kind).length);
    }
  });
  test('a huge valid design shows the "Too many sheets" text without building tiles', () => {
    buildDom({ mainOd: '10000', mainWall: '10', branchOd: '10000', branchWall: '10', angle: '90' });
    window.print = vi.fn();
    startApp(document, window);
    spy.tilePages = 0;
    document.getElementById('print-tiles').click();
    expect(spy.tilePages).toBe(0);
    expect(window.print).not.toHaveBeenCalled();
    expect(document.getElementById('print-area').textContent).toMatch(/Too many sheets to print \(\d+\)/);
    expect(document.getElementById('print-area').querySelectorAll('.sheet').length).toBe(0);
  });
  test('a normal design still builds its tiles and prints', () => {
    buildDom();
    window.print = vi.fn();
    startApp(document, window);
    document.getElementById('print-tiles').click();
    expect(window.print).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('#print-area .sheet').length).toBeGreaterThanOrEqual(3);
  });
});

describe('T-038 URL state stays short and messages name their field (L-5, L-4)', () => {
  test('a long padded number is written to the URL in canonical form and reads back the same', () => {
    window.history.replaceState(null, '', '/joining-pipes/?no3d=1');
    buildDom({ angle: `${'0'.repeat(200000)}45` });
    startApp(document, window);
    expect(document.querySelector('#template svg')).not.toBeNull();
    expect(window.location.search.length).toBeLessThan(300);
    expect(new URLSearchParams(window.location.search).get('angle')).toBe('45');
  });
  test('short typed text is kept as typed', () => {
    window.history.replaceState(null, '', '/joining-pipes/?no3d=1');
    buildDom({ angle: '22,5' });
    startApp(document, window);
    expect(new URLSearchParams(window.location.search).get('angle')).toBe('22,5');
  });
  test('two bad fields give two different messages, each naming its field', () => {
    const res = validate({ ...DEFAULTS, angle: 'x', mainOd: 'y' });
    expect(res.ok).toBe(false);
    const byField = Object.fromEntries(res.errors.map((e) => [e.field, e.message]));
    expect(byField.angle).toContain('Angle');
    expect(byField.mainOd).toContain('Main pipe outside diameter');
    expect(byField.angle).not.toBe(byField.mainOd);
  });
  test('range messages name their field too', () => {
    const big = validate({ ...DEFAULTS, mainOd: '20000' }).errors.find((e) => e.code === 'too-large');
    expect(big.message).toContain('Main pipe outside diameter');
    const zero = validate({ ...DEFAULTS, branchOd: '0' }).errors.find((e) => e.code === 'positive');
    expect(zero.message).toContain('Branch pipe outside diameter');
  });
});
