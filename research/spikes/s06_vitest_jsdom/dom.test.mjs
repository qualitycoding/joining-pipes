import { test, expect } from 'vitest';
test('jsdom gives a DOM, SVG namespace and no WebGL', () => {
  document.body.innerHTML = '<input id="a" value="1,5"><div id="o"></div>';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '100mm'); document.getElementById('o').append(svg);
  const gl = document.createElement('canvas').getContext?.('webgl2') ?? null;
  expect(document.querySelector('svg').getAttribute('width')).toBe('100mm');
  expect(gl).toBeNull();
});
test('full-penetration condition equals radicand non-negative for all phi', () => {
  let mismatches = 0;
  for (let k = 0; k < 20000; k++) {
    const R = 10 + Math.random() * 500, r = Math.random() * R * 1.2, e = (Math.random() - 0.5) * R;
    let minRad = Infinity;
    for (let i = 0; i < 2000; i++) { const p = (2 * Math.PI * i) / 2000; minRad = Math.min(minRad, R * R - (e + r * Math.sin(p)) ** 2); }
    const cond = Math.abs(e) + r <= R;
    if (cond !== (minRad >= -1e-9 * R * R)) mismatches++;
  }
  expect(mismatches).toBeLessThan(5); // sampled grid may miss the exact extremum by a hair near equality
});
