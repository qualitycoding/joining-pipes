// Spike S09 prototype (throwaway; NOT the deliverable). Checks the frozen T-009 tests can pass (D-005, D-006).
const M = 20;
const n = (x) => { if (!Number.isFinite(x)) throw new Error('non-finite coordinate'); return x.toFixed(3); };
const path = (pts, curve, width, dash) => `<path data-curve="${curve}" fill="none" stroke="black" stroke-width="${width}"${dash ? ' stroke-dasharray="2 1"' : ''} d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x + M)} ${n(y + M)}`).join(' ')}"/>`;
const svg = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}mm" height="${n(H)}mm" viewBox="0 0 ${n(W)} ${n(H)}">${body}</svg>`;
const bar = (y) => `<line data-role="scale-bar" x1="20" y1="${n(y)}" x2="120" y2="${n(y)}" stroke="black" stroke-width="0.5"/><text x="20" y="${n(y + 6)}" font-size="4">100 mm scale check</text>`;

export function templateSvg(res) {
  const t = res.template;
  let maxY = 0;
  for (const c of [t.od, t.id, t.env]) for (const [x, y] of c) { n(x); n(y); maxY = Math.max(maxY, y); }
  const W = t.width + 2 * M, H = maxY + 2 * M + 30;
  const body = path(t.od, 'od', 0.25) + path(t.id, 'id', 0.25, true) + path(t.env, 'env', 0.5)
    + bar(maxY + M + 10) + `<text x="140" y="${n(maxY + M + 16)}" font-size="4">Wrap width 2πr_o = ${(t.width).toFixed(1)} mm</text>`;
  return svg(W, H, body);
}

export function holeSvg(res) {
  const h = res.hole;
  const pts = h.outline.map(([s, z]) => [s - h.sMin, h.zMax - z]);
  const W = h.sMax - h.sMin + 2 * M, H = h.zMax - h.zMin + 2 * M + 30;
  const body = path(pts, 'hole', 0.5) + bar(h.zMax - h.zMin + M + 10)
    + `<text x="140" y="${n(h.zMax - h.zMin + M + 16)}" font-size="4">Hole ${(h.sMax - h.sMin).toFixed(1)} mm round, ${(h.zMax - h.zMin).toFixed(1)} mm along</text>`;
  return svg(W, H, body);
}

// D-025 tiles. Rebuilds the full-sheet body and frames windows of it.
function sheet(res, kind) {
  const text = kind === 'template' ? templateSvg(res) : holeSvg(res);
  const m = text.match(/viewBox="0 0 ([\d.]+) ([\d.]+)">([\s\S]*)<\/svg>$/);
  return { W: Number(m[1]), H: Number(m[2]), body: m[3] };
}
export function tilePages(res, kind, { pageW = 180, pageH = 257, overlap = 10 } = {}) {
  const { W, H, body } = sheet(res, kind);
  const winH = pageH - 25;
  const cols = Math.max(1, Math.ceil((W - overlap) / (pageW - overlap)));
  const rows = Math.max(1, Math.ceil((H - overlap) / (winH - overlap)));
  const label = kind === 'template' ? 'Template' : 'Hole';
  const out = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const x0 = col * (pageW - overlap), y0 = row * (winH - overlap);
    const inner = `<svg x="0" y="0" width="${n(pageW)}" height="${n(winH)}" viewBox="${n(x0)} ${n(y0)} ${n(pageW)} ${n(winH)}">${body}<rect data-role="tile-frame" x="${n(x0)}" y="${n(y0)}" width="${n(pageW)}" height="${n(winH)}" fill="none" stroke="grey" stroke-width="0.2"/></svg>`;
    const foot = `<line data-role="scale-bar" x1="20" y1="${n(winH + 8)}" x2="120" y2="${n(winH + 8)}" stroke="black" stroke-width="0.5"/><text x="20" y="${n(winH + 14)}" font-size="4">100 mm scale check</text><text x="20" y="${n(winH + 20)}" font-size="4">${label} sheet ${row + 1}/${rows} × ${col + 1}/${cols}, overlap ${overlap} mm — print at 100 %</text>`;
    out.push({ row, col, rows, cols, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${n(pageW)}mm" height="${n(pageH)}mm" viewBox="0 0 ${n(pageW)} ${n(pageH)}">${inner}${foot}</svg>` });
  }
  return out;
}
