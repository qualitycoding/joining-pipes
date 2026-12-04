// Spike S09 prototype (throwaway; NOT the deliverable). Checks the frozen T-009 tests can pass (D-005, D-006).
const M = 20;
const n = (x) => { if (!Number.isFinite(x)) throw new Error('non-finite coordinate'); return x.toFixed(3); };
const path = (pts, curve, width, dash) => `<path data-curve="${curve}" fill="none" stroke="black" stroke-width="${width}"${dash ? ' stroke-dasharray="2 1"' : ''} d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x + M)} ${n(y + M)}`).join(' ')}"/>`;
const svg = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}mm" height="${n(H)}mm" viewBox="0 0 ${n(W)} ${n(H)}">${body}</svg>`;
const bar = (y) => `<line data-role="scale-bar" x1="20" y1="${n(y)}" x2="120" y2="${n(y)}" stroke="black" stroke-width="0.5"/><text x="20" y="${n(y + 6)}" font-size="4">100 mm scale check</text>`;

export const VERSION = '0.1.0';
const num = (x) => String(Number(x.toFixed(2)) || 0);
const design = (p) => `joining-pipes ${VERSION} · angle ${num(p.thetaDeg)}° · main OD ${num(p.Dm)} × ${num(p.tm)} · branch OD ${num(p.Db)} × ${num(p.tb)} · offset ${num(p.e)} · ${p.seating}`;
const T_OR = 'Wrap printed side out, top edge towards the free end of the branch. Left edge = toe (obtuse side). The 90° saddle goes on the offset side.';
const H_OR = 'Lay printed side out on the main pipe, top edge towards the way the branch leans, right-hand side = offset side.';
const txt = (role, x, y, s) => `<text${role ? ` data-role="${role}"` : ''} x="${n(x)}" y="${n(y)}" font-size="3.5">${s}</text>`;
function templateParts(res) {
  const t = res.template;
  let maxY = 0;
  for (const c of [t.od, t.id, t.env]) for (const [x, y] of c) { n(x); n(y); maxY = Math.max(maxY, y); }
  const W = t.width + 2 * M, H = maxY + 2 * M + 30;
  const ro = res.radii.ro;
  const ticks = [[0, 'toe 0°'], [90, 'saddle 90° (offset side)'], [180, 'heel 180°'], [270, 'saddle 270°'], [360, 'toe 360°']]
    .map(([d, s]) => { const x = M + ro * d * Math.PI / 180; return `<line x1="${n(x)}" y1="${n(M - 4)}" x2="${n(x)}" y2="${n(M)}" stroke="black" stroke-width="0.25"/>` + txt('', x, M - 6, s); }).join('');
  const body = path(t.od, 'od', 0.25) + path(t.id, 'id', 0.25, true) + path(t.env, 'env', 0.5)
    + `<line data-role="datum" x1="${n(M)}" y1="${n(M)}" x2="${n(M + t.width)}" y2="${n(M)}" stroke="black" stroke-width="0.25"/>` + ticks;
  const foot = (y0) => bar(y0) + txt('', 140, y0 + 6, `Wrap width 2πr_o = ${t.width.toFixed(1)} mm`) + txt('design', 20, y0 + 12, design(res.params)) + txt('orientation', 20, y0 + 17, T_OR);
  return { W, H, body, footY: maxY + M + 10, foot };
}
function holeParts(res) {
  const h = res.hole, Ro = res.radii.Ro, th = res.thetaRad;
  const sL = Math.min(h.sMin, 0), sR = Math.max(h.sMax, 0);
  const pts = h.outline.map(([s, z]) => [s - sL, h.zMax - z]);
  const W = sR - sL + 2 * M, H = h.zMax - h.zMin + 2 * M + 30;
  const g = (a) => (Math.acos(Math.sin(th) * Math.cos(a)) * 180 / Math.PI).toFixed(1);
  const aMax = Math.max(Math.abs(h.sMin), Math.abs(h.sMax)) / Ro;
  let body = path(pts, 'hole', 0.5) + `<line data-role="centreline" x1="${n(M - sL)}" y1="${n(M)}" x2="${n(M - sL)}" y2="${n(H - 30 - M)}" stroke="grey" stroke-width="0.2"/>`;
  if (h.zMin <= 0 && h.zMax >= 0) body += `<line data-role="work-plane" x1="${n(M)}" y1="${n(h.zMax + M)}" x2="${n(W - M)}" y2="${n(h.zMax + M)}" stroke="grey" stroke-width="0.2"/>`;
  const foot = (y0) => bar(y0) + txt('', 140, y0 + 6, `Hole ${(h.sMax - h.sMin).toFixed(1)} mm round, ${(h.zMax - h.zMin).toFixed(1)} mm along`) + txt('design', 20, y0 + 12, design(res.params)) + txt('orientation', 20, y0 + 17, H_OR)
    + txt('torch', 20, y0 + 22, `Cut with the torch parallel to the branch axis, not square to the pipe: tilt from square ${g(0)}° on the centreline to ${g(aMax)}° at the sides.`);
  return { W, H, body, footY: h.zMax - h.zMin + M + 10, foot };
}
export function templateSvg(res) { const p = templateParts(res); return svg(p.W, p.H, p.body + p.foot(p.footY)); }
export function holeSvg(res) { const p = holeParts(res); return svg(p.W, p.H, p.body + p.foot(p.footY)); }

// D-025 tiles.
export function tilePages(res, kind, { pageW = 180, pageH = 257, overlap = 10 } = {}) {
  const parts = kind === 'template' ? templateParts(res) : holeParts(res);
  const full = parts.body + parts.foot(parts.footY);
  const { W, H } = parts;
  const winH = pageH - 35;
  const cols = Math.max(1, Math.ceil((W - overlap) / (pageW - overlap)));
  const rows = Math.max(1, Math.ceil((H - overlap) / (winH - overlap)));
  const label = kind === 'template' ? 'Template' : 'Hole';
  const orient = kind === 'template' ? T_OR : H_OR;
  const out = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const x0 = col * (pageW - overlap), y0 = row * (winH - overlap);
    const inner = `<svg x="0" y="0" width="${n(pageW)}" height="${n(winH)}" viewBox="${n(x0)} ${n(y0)} ${n(pageW)} ${n(winH)}">${full}<rect data-role="tile-frame" x="${n(x0)}" y="${n(y0)}" width="${n(pageW)}" height="${n(winH)}" fill="none" stroke="grey" stroke-width="0.2"/></svg>`;
    const foot = `<line data-role="scale-bar" x1="20" y1="${n(winH + 6)}" x2="120" y2="${n(winH + 6)}" stroke="black" stroke-width="0.5"/>` + txt('', 20, winH + 11, '100 mm scale check')
      + txt('', 20, winH + 16, `${label} sheet ${row + 1}/${rows} × ${col + 1}/${cols}, overlap ${overlap} mm — print at 100 %`)
      + txt('design', 20, winH + 21, design(res.params)) + `<text data-role="orientation" x="20" y="${n(winH + 26)}" font-size="2.5">${orient}</text>`;
    out.push({ row, col, rows, cols, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${n(pageW)}mm" height="${n(pageH)}mm" viewBox="0 0 ${n(pageW)} ${n(pageH)}">${inner}${foot}</svg>` });
  }
  return out;
}
