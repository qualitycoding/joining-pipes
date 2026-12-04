// SVG strings for the flat patterns and their A4 tiles (plan/DECISIONS.md D-005, D-006, D-025, D-026, D-028).
// Pure functions of the computeAll() result: no DOM access, and no field input string can reach the output.

export const VERSION = '0.1.0'; // must equal package.json version (D-026)
// D-028: the Vite define __BUILD_ID__, or 'dev' where it is absent (Vitest).
export const BUILD = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev'; // eslint-disable-line no-undef

const MARGIN = 20;
const FONT_FAMILY = 'DejaVu Sans, Arial, Helvetica, sans-serif';
const FULL_FONT = 3.5;
const TILE_FONT = 2.5;
const MIN_SHEET_WIDTH = 180;
const BAR_LENGTH = 100;

// Every coordinate goes through here (D-006).
function num(x) {
  if (!Number.isFinite(x)) throw new Error('non-finite coordinate');
  const s = x.toFixed(3);
  return s === '-0.000' ? '0.000' : s;
}

// Numbers in texts: at most two decimals, no trailing zeros (D-028).
const fmt = (x) => String(Number(x.toFixed(2)));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function pathD(points, map) {
  return points.map(([a, b], k) => {
    const [x, y] = map(a, b);
    return `${k === 0 ? 'M' : 'L'}${num(x)} ${num(y)}`;
  }).join(' ');
}

// Greedy wrap at spaces; every line except the last keeps one trailing space (D-028).
function wrap(text, limit) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line !== '' && line.length + 1 + word.length > limit) {
      lines.push(`${line} `);
      line = word;
    } else {
      line = line === '' ? word : `${line} ${word}`;
    }
  }
  lines.push(line);
  return lines;
}

const lineLimit = (width, fontSize) => Math.max(1, Math.floor((width - 2 * MARGIN) / (0.65 * fontSize)));

function textBlock(role, lines, x, y, fontSize) {
  const step = 1.4 * fontSize;
  const spans = lines.map((l, k) => `<tspan x="${num(x)}" dy="${k === 0 ? '0' : num(step)}">${esc(l)}</tspan>`).join('');
  return `<text data-role="${role}" x="${num(x)}" y="${num(y)}" font-family="${FONT_FAMILY}" font-size="${fontSize}" fill="black">${spans}</text>`;
}

function label(role, content, x, y, anchor) {
  return `<text data-role="${role}" x="${num(x)}" y="${num(y)}" text-anchor="${anchor}" font-family="${FONT_FAMILY}" font-size="${FULL_FONT}" fill="black">${esc(content)}</text>`;
}

function line(attrs, x1, y1, x2, y2, width, extra = '') {
  return `<line ${attrs} x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke="black" stroke-width="${width}"${extra}/>`;
}

function curvePath(curve, d, width, dashed) {
  return `<path data-curve="${curve}" d="${d}" fill="none" stroke="black" stroke-width="${width}"${dashed ? ' stroke-dasharray="2 1"' : ''}/>`;
}

const gamma = (thetaRad, alpha) => (Math.acos(Math.sin(thetaRad) * Math.cos(alpha)) * 180) / Math.PI;

function designText(result) {
  const { thetaDeg, Dm, tm, Db, tb, e, seating } = result.params;
  const seat = seating === 'set-in' ? 'set-in' : 'set-on';
  return `joining-pipes ${VERSION} (build ${BUILD}) · angle ${fmt(thetaDeg)}° · main OD ${fmt(Dm)} × ${fmt(tm)} · branch OD ${fmt(Db)} × ${fmt(tb)} · offset ${fmt(e)} · ${seat}`;
}

function torchText(result) {
  const { hole, radii, thetaRad } = result;
  const stated = [['at the left edge', hole.sMin]];
  if (hole.sMin <= 0 && hole.sMax >= 0) stated.push(['on the centreline', 0]);
  stated.push(['at the right edge', hole.sMax]);
  const angles = stated.map(([where, s]) => [where, gamma(thetaRad, s / radii.Ro).toFixed(1)]);
  const parts = angles.map(([where, g]) => `${g}° ${where}`);
  let text = 'Cut with the torch parallel to the branch axis (tilted towards the way the branch leans), not square to the pipe. '
    + `Tilt from square: ${parts.join(', ')}.`;
  if (Math.max(...angles.map(([, g]) => Number(g))) > 45) text += ' Tilts above 45° are hard to hold by hand; use a cutting guide.';
  return text;
}

const LEGEND = {
  template: 'Cut along the thick line (safe line for a square cut through the wall). Thin line = outside surface, dashed = inside surface. Keep the side towards the top edge; below the thick line is waste.',
  hole: 'Cut along the line; the inside is the hole.',
};
const ORIENTATION = {
  template: 'Wrap printed side out, top edge towards the free end of the branch, left edge (toe) on the side the branch leans away from. The 90° saddle goes on the right-hand side (right when looking along the main pipe in the direction the branch leans). The main pipe lies with the branch above it.',
  hole: 'Lay printed side out on the main pipe, top edge towards the way the branch leans; right-hand side = right when looking along the main pipe in the direction the branch leans, with the branch above.',
};
const SQUARE_TEE = ' At 90° the branch does not lean: look along the main pipe in either direction, and use that same direction for the offset and for both sheets.';
const orientationText = (kind, result) => ORIENTATION[kind] + (result.params.thetaDeg === 90 ? SQUARE_TEE : '');

// The drawing (everything above the text band), in full-sheet coordinates, and the sheet's own measurements.
function drawing(kind, result) {
  const parts = [];
  let drawingWidth;
  let bottom;
  let extents;
  let key = null;
  if (kind === 'template') {
    const { template, radii } = result;
    const ro = radii.ro;
    drawingWidth = template.width;
    const shift = (x, y) => [x + MARGIN, y + MARGIN];
    const ys = [];
    for (const curve of ['od', 'id', 'env']) for (const [, y] of template[curve]) ys.push(y + MARGIN);
    bottom = Math.max(...ys);
    parts.push(line('data-role="datum"', MARGIN, MARGIN, MARGIN + drawingWidth, MARGIN, 0.25));
    // Full tick names need about 66 mm between ticks; narrower templates get short marks on two rows and the names move to the text band.
    const FULL_TICKS = [[0, 'toe 0°', 'start'], [90, 'saddle 90° (right-hand side)', 'middle'], [180, 'heel 180°', 'middle'], [270, 'saddle 270°', 'middle'], [360, 'toe 360°', 'end']];
    const crowded = (ro * Math.PI) / 2 < 66;
    if (crowded) key = `Marks along the top edge: ${FULL_TICKS.map(([, text]) => text).join(', ')}.`;
    FULL_TICKS.forEach(([deg, text, anchor], k) => {
      const x = MARGIN + ro * ((deg * Math.PI) / 180);
      parts.push(line('data-role="tick"', x, MARGIN - 4, x, MARGIN, 0.25));
      parts.push(label('tick-label', crowded ? `${deg}°` : text, x, MARGIN - (crowded && k % 2 === 1 ? 11 : 6), anchor));
    });
    parts.push(label('keep', 'KEEP', 24, 31, 'start'));
    parts.push(curvePath('od', pathD(template.od, shift), 0.25, false));
    parts.push(curvePath('id', pathD(template.id, shift), 0.25, true));
    parts.push(curvePath('env', pathD(template.env, shift), 0.5, false));
    parts.push(label('waste', 'WASTE (below the thick line)', 24, bottom + 6, 'start'));
    extents = `Wrap width 2πr_o = ${(2 * Math.PI * ro).toFixed(1)} mm`;
  } else {
    const { hole } = result;
    const sLeft = Math.min(hole.sMin, 0);
    const sRight = Math.max(hole.sMax, 0);
    drawingWidth = sRight - sLeft;
    bottom = hole.zMax - hole.zMin + MARGIN;
    const map = (s, z) => [s - sLeft + MARGIN, hole.zMax - z + MARGIN];
    parts.push(line('data-role="centreline"', -sLeft + MARGIN, MARGIN, -sLeft + MARGIN, bottom, 0.25, ' stroke-dasharray="6 1.5 1 1.5"'));
    if (hole.zMin <= 0 && hole.zMax >= 0) {
      const y = hole.zMax + MARGIN;
      parts.push(line('data-role="work-plane"', MARGIN, y, MARGIN + drawingWidth, y, 0.25, ' stroke-dasharray="1 1"'));
    }
    parts.push(curvePath('hole', pathD(hole.outline, map), 0.5, false));
    extents = `Hole: ${(hole.sMax - hole.sMin).toFixed(1)} mm around the pipe, ${(hole.zMax - hole.zMin).toFixed(1)} mm along the pipe`;
  }
  return { body: parts.join(''), width: Math.max(drawingWidth + 2 * MARGIN, MIN_SHEET_WIDTH), bottom, extents, key };
}

function bandTexts(kind, result, extents, key) {
  const texts = [['scale-label', '100 mm scale check'], ['extents', extents]];
  if (key) texts.push(['ticks-key', key]);
  texts.push(['legend', LEGEND[kind]], ['orientation', orientationText(kind, result)]);
  if (kind === 'hole') texts.push(['torch', torchText(result)]);
  texts.push(['design', designText(result)]);
  return texts;
}

function fullSheet(kind, result) {
  const d = drawing(kind, result);
  const limit = lineLimit(d.width, FULL_FONT);
  const blocks = bandTexts(kind, result, d.extents, d.key).map(([role, text]) => [role, wrap(text, limit)]);
  const yB = d.bottom + 12;
  const step = 1.4 * FULL_FONT;
  const out = [];
  out.push(line('data-role="scale-bar"', MARGIN, yB + 4, MARGIN + BAR_LENGTH, yB + 4, 0.5));
  let y = yB + 12;
  let n = 0;
  for (const [role, lines] of blocks) {
    out.push(textBlock(role, lines, MARGIN, y, FULL_FONT));
    y += step * lines.length;
    n += lines.length;
  }
  const H = yB + 12 + step * n + 6;
  return { W: d.width, H, body: d.body, band: out.join(''), extents: d.extents, key: d.key };
}

function wrapRoot(W, H, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${num(W)}mm" height="${num(H)}mm" viewBox="0 0 ${num(W)} ${num(H)}">${content}</svg>`;
}

export function templateSvg(result) {
  const s = fullSheet('template', result);
  return wrapRoot(s.W, s.H, s.body + s.band);
}

export function holeSvg(result) {
  const s = fullSheet('hole', result);
  return wrapRoot(s.W, s.H, s.body + s.band);
}

const KIND_NAME = { template: 'Template', hole: 'Hole' };

function tileLayout(result, kind, { pageW = 180, pageH = 257, overlap = 10 } = {}) {
  if (!(kind in KIND_NAME)) throw new Error('unknown sheet kind');
  const sheet = fullSheet(kind, result);
  const W = Number(num(sheet.W));
  const H = Number(num(sheet.H));
  const limit = lineLimit(pageW, TILE_FONT);
  const sheetLabel = (row, col, rows, cols) => `${KIND_NAME[kind]} sheet ${row + 1}/${rows} × ${col + 1}/${cols}, overlap ${overlap} mm — print at 100 %`;
  const footer = (row, col, rows, cols) => {
    const texts = bandTexts(kind, result, sheet.extents, sheet.key);
    const at = texts.findIndex(([role]) => role === 'extents');
    texts[at] = ['sheet-label', sheetLabel(row, col, rows, cols)];
    return texts.map(([role, text]) => [role, wrap(text, limit)]);
  };
  // F depends only on the number of wrapped lines; the sheet label stays one line for any tile count the page allows.
  const lineCount = footer(998, 998, 999, 999).reduce((n, [, lines]) => n + lines.length, 0);
  const F = Math.ceil(12 + 3.5 * lineCount);
  const winH = pageH - F;
  const cols = Math.max(1, Math.ceil((W - overlap) / (pageW - overlap)));
  const rows = Math.max(1, Math.ceil((H - overlap) / (winH - overlap)));
  return { sheet, footer, winH, cols, rows, pageW, pageH, overlap };
}

// How many tiles tilePages would return, without building any of them.
export function tileCount(result, kind, opts) {
  const { rows, cols } = tileLayout(result, kind, opts);
  return rows * cols;
}

export function tilePages(result, kind, opts) {
  const { sheet, footer, winH, cols, rows, pageW, pageH, overlap } = tileLayout(result, kind, opts);
  const step = 1.4 * TILE_FONT;
  const tiles = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x0 = col * (pageW - overlap);
      const y0 = row * (winH - overlap);
      const frame = `<rect data-role="tile-frame" x="${num(x0)}" y="${num(y0)}" width="${num(pageW)}" height="${num(winH)}" fill="none" stroke="black" stroke-width="0.2"/>`;
      const inner = `<svg x="0" y="0" width="${num(pageW)}" height="${num(winH)}" viewBox="${num(x0)} ${num(y0)} ${num(pageW)} ${num(winH)}">${sheet.body}${frame}</svg>`;
      const out = [line('data-role="scale-bar"', MARGIN, winH + 5, MARGIN + BAR_LENGTH, winH + 5, 0.5)];
      let y = winH + 10;
      for (const [role, lines] of footer(row, col, rows, cols)) {
        out.push(textBlock(role, lines, MARGIN, y, TILE_FONT));
        y += step * lines.length;
      }
      tiles.push({ row, col, rows, cols, svg: wrapRoot(pageW, pageH, inner + out.join('')) });
    }
  }
  return tiles;
}
