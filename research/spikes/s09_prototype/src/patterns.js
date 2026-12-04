// Spike S09 prototype (throwaway; NOT the deliverable). Checks the frozen pattern and tile tests can pass (D-005, D-006, D-025, D-026, D-028).
const M = 20;
const FONT = 'DejaVu Sans, Arial, Helvetica, sans-serif';
const n = (x) => { if (!Number.isFinite(x)) throw new Error('non-finite coordinate'); return x.toFixed(3); };
const path = (pts, curve, width, dash) => `<path data-curve="${curve}" fill="none" stroke="black" stroke-width="${width}"${dash ? ' stroke-dasharray="2 1"' : ''} d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x + M)} ${n(y + M)}`).join(' ')}"/>`;
const svg = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}mm" height="${n(H)}mm" viewBox="0 0 ${n(W)} ${n(H)}">${body}</svg>`;

export const VERSION = '0.1.0';
// eslint-disable-next-line no-undef
export const BUILD = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
const num = (x) => String(Number(x.toFixed(2)) || 0);
const design = (p) => `joining-pipes ${VERSION} (build ${BUILD}) · angle ${num(p.thetaDeg)}° · main OD ${num(p.Dm)} × ${num(p.tm)} · branch OD ${num(p.Db)} × ${num(p.tb)} · offset ${num(p.e)} · ${p.seating}`;
const T_LEG = 'Cut along the thick line (safe line for a square cut through the wall). Thin line = outside surface, dashed = inside surface. Keep the side towards the top edge; below the thick line is waste.';
const H_LEG = 'Cut along the line; the inside is the hole.';
const T_OR = 'Wrap printed side out, top edge towards the free end of the branch, left edge (toe) on the side the branch leans away from. The 90° saddle goes on the right-hand side (right when looking along the main pipe in the direction the branch leans).';
const H_OR = 'Lay printed side out on the main pipe, top edge towards the way the branch leans; right-hand side = right when looking along the main pipe in the direction the branch leans.';

function wrap(s, maxChars) {
  const words = s.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (cur && (cur.length + 1 + w.length) > maxChars) { lines.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  return lines;
}
// Returns { svg, lines } for a wrapped text block starting at (x, y).
function block(role, x, y, s, size, width) {
  const lines = wrap(s, Math.floor(width / (0.65 * size)));
  const step = 1.4 * size;
  const spans = lines.map((l, i) => `<tspan x="${n(x)}" dy="${i ? n(step) : '0'}">${l}${i < lines.length - 1 ? ' ' : ''}</tspan>`).join('');
  return { svg: `<text${role ? ` data-role="${role}"` : ''} x="${n(x)}" y="${n(y)}" font-family="${FONT}" font-size="${size}">${spans}</text>`, lines: lines.length };
}
function stack(items, x, y0, size, width, step) {
  let y = y0, out = '', total = 0;
  for (const [role, s] of items) { const b = block(role, x, y, s, size, width); out += b.svg; y += b.lines * step; total += b.lines; }
  return { svg: out, lines: total };
}
const bar = (y) => `<line data-role="scale-bar" x1="20" y1="${n(y)}" x2="120" y2="${n(y)}" stroke="black" stroke-width="0.5"/>`;
const gamma = (th, a) => (Math.acos(Math.sin(th) * Math.cos(a)) * 180 / Math.PI).toFixed(1);

function torchText(res) {
  const h = res.hole, Ro = res.radii.Ro, th = res.thetaRad;
  const parts = [`${gamma(th, h.sMin / Ro)}° at the left edge`];
  const vals = [Number(gamma(th, h.sMin / Ro)), Number(gamma(th, h.sMax / Ro))];
  if (h.sMin <= 0 && h.sMax >= 0) { parts.push(`${gamma(th, 0)}° on the centreline`); vals.push(Number(gamma(th, 0))); }
  parts.push(`${gamma(th, h.sMax / Ro)}° at the right edge`);
  let s = `Cut with the torch parallel to the branch axis (tilted towards the way the branch leans), not square to the pipe. Tilt from square: ${parts.join(', ')}.`;
  if (Math.max(...vals) > 45) s += ' Tilts above 45° are hard to hold by hand; use a cutting guide.';
  return s;
}

function templateParts(res) {
  const t = res.template;
  let maxY = 0;
  for (const c of [t.od, t.id, t.env]) for (const [x, y] of c) { n(x); n(y); maxY = Math.max(maxY, y); }
  const W = Math.max(t.width + 2 * M, 180);
  const bottom = maxY + M;
  const ro = res.radii.ro;
  const ticks = [[0, 'toe 0°', 'start'], [90, 'saddle 90° (right-hand side)', 'middle'], [180, 'heel 180°', 'middle'], [270, 'saddle 270°', 'middle'], [360, 'toe 360°', 'end']]
    .map(([d, s, a]) => { const x = M + ro * d * Math.PI / 180; return `<line x1="${n(x)}" y1="${n(M - 4)}" x2="${n(x)}" y2="${n(M)}" stroke="black" stroke-width="0.25"/><text x="${n(x)}" y="${n(M - 6)}" text-anchor="${a}" font-family="${FONT}" font-size="3.5">${s}</text>`; }).join('');
  const body = path(t.od, 'od', 0.25) + path(t.id, 'id', 0.25, true) + path(t.env, 'env', 0.5)
    + `<line data-role="datum" x1="${n(M)}" y1="${n(M)}" x2="${n(M + t.width)}" y2="${n(M)}" stroke="black" stroke-width="0.25"/>` + ticks
    + `<text data-role="keep" x="24" y="31" font-family="${FONT}" font-size="3.5">KEEP</text>`
    + `<text data-role="waste" x="24" y="${n(bottom + 6)}" font-family="${FONT}" font-size="3.5">WASTE (below the thick line)</text>`;
  const texts = [['', '100 mm scale check'], ['', `Wrap width 2πr_o = ${t.width.toFixed(1)} mm`], ['legend', T_LEG], ['orientation', T_OR], ['design', design(res.params)]];
  return { W, bottom, body, texts, label: 'Template' };
}
function holeParts(res) {
  const h = res.hole;
  const sL = Math.min(h.sMin, 0), sR = Math.max(h.sMax, 0);
  const pts = h.outline.map(([s, z]) => [s - sL, h.zMax - z]);
  const W = Math.max(sR - sL + 2 * M, 180);
  const bottom = h.zMax - h.zMin + M;
  let body = path(pts, 'hole', 0.5) + `<line data-role="centreline" x1="${n(M - sL)}" y1="${n(M)}" x2="${n(M - sL)}" y2="${n(bottom)}" stroke="grey" stroke-width="0.2"/>`;
  if (h.zMin <= 0 && h.zMax >= 0) body += `<line data-role="work-plane" x1="${n(M)}" y1="${n(h.zMax + M)}" x2="${n(M + sR - sL)}" y2="${n(h.zMax + M)}" stroke="grey" stroke-width="0.2"/>`;
  const texts = [['', '100 mm scale check'], ['', `Hole ${(h.sMax - h.sMin).toFixed(1)} mm round, ${(h.zMax - h.zMin).toFixed(1)} mm along`], ['legend', H_LEG], ['orientation', H_OR], ['torch', torchText(res)], ['design', design(res.params)]];
  return { W, bottom, body, texts, label: 'Hole' };
}
function full(parts) {
  const yB = parts.bottom + 12;
  const st = stack(parts.texts, 20, yB + 12, 3.5, parts.W - 40, 4.9);
  const H = yB + 12 + 4.9 * st.lines + 6;
  return { W: parts.W, H, svg: svg(parts.W, H, parts.body + bar(yB + 4) + st.svg), body: parts.body + bar(yB + 4) + st.svg };
}
export function templateSvg(res) { return full(templateParts(res)).svg; }
export function holeSvg(res) { return full(holeParts(res)).svg; }

export function tilePages(res, kind, { pageW = 180, pageH = 257, overlap = 10 } = {}) {
  const parts = kind === 'template' ? templateParts(res) : holeParts(res);
  const f = full(parts);
  const W = f.W, H = f.H;
  const footTexts = (row, rows, col, cols) => [['', '100 mm scale check'], ['', `${parts.label} sheet ${row + 1}/${rows} × ${col + 1}/${cols}, overlap ${overlap} mm — print at 100 %`], ...parts.texts.filter(([r]) => r)];
  const linesN = stack(footTexts(98, 99, 98, 99), 20, 0, 2.5, pageW - 40, 3.5).lines;
  const F = Math.ceil(12 + 3.5 * linesN);
  const winH = pageH - F;
  const cols = Math.max(1, Math.ceil((W - overlap) / (pageW - overlap)));
  const rows = Math.max(1, Math.ceil((H - overlap) / (winH - overlap)));
  const out = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const x0 = col * (pageW - overlap), y0 = row * (winH - overlap);
    const inner = `<svg x="0" y="0" width="${n(pageW)}" height="${n(winH)}" viewBox="${n(x0)} ${n(y0)} ${n(pageW)} ${n(winH)}">${f.body}<rect data-role="tile-frame" x="${n(x0)}" y="${n(y0)}" width="${n(pageW)}" height="${n(winH)}" fill="none" stroke="grey" stroke-width="0.2"/></svg>`;
    const foot = bar(winH + 5) + stack(footTexts(row, rows, col, cols), 20, winH + 10, 2.5, pageW - 40, 3.5).svg;
    out.push({ row, col, rows, cols, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${n(pageW)}mm" height="${n(pageH)}mm" viewBox="0 0 ${n(pageW)} ${n(pageH)}">${inner}${foot}</svg>` });
  }
  return out;
}
