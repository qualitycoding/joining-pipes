// Page glue (plan/DECISIONS.md D-007 to D-010, D-025, D-027): reads the form, calls the modules, writes the DOM.
// All text goes in through textContent or nodes; innerHTML is used only for SVG strings made by src/patterns.js.
import { computeAll } from './geometry.js';
import { parseNumber, validate } from './validate.js';
import { templateSvg, holeSvg, tilePages, tileCount } from './patterns.js';

const FIELD_IDS = ['angle', 'mainOd', 'mainWall', 'branchOd', 'branchWall', 'offset', 'seating'];
const MAX_TILES = 60;
const FALLBACK_3D = '3D view unavailable in this browser. The flat patterns are unaffected.';
const DRAW_FAILED = 'The drawing could not be produced for these inputs. Please report them.';
const NO_DESIGN = 'No valid design to print.';

// Typed text goes into the URL as it is, unless it is long (padding zeros, say): then the value is written in canonical form.
function urlText(id, text) {
  if (text.length <= 24 || id === 'seating') return text;
  const value = parseNumber(text, { signed: id === 'offset' });
  return value === null ? text.slice(0, 24) : value.toFixed(10).replace(/\.?0+$/, '');
}

export function startApp(doc, win) {
  const $ = (id) => doc.getElementById(id);
  const fields = Object.fromEntries(FIELD_IDS.map((id) => [id, $(id)]));
  const errorsEl = $('errors');
  const templateEl = $('template');
  const holeEl = $('hole');
  const viewEl = $('view3d');
  const downloadTemplate = $('download-template');
  const downloadHole = $('download-hole');
  const printBtn = $('print-tiles');
  const printArea = $('print-area');

  let current = null; // { result, template, hole } of the last successful redraw
  let token = 0; // incremented on every redraw; a late 3D import checks it
  let scene = null;
  let sceneFailed = false;
  let renderCount = 0;

  const query = new URLSearchParams(win.location.search);
  const no3d = query.get('no3d') === '1';
  for (const id of FIELD_IDS) {
    if (fields[id] && query.has(id)) fields[id].value = query.get(id);
  }

  let printMessage = null;
  if (printBtn) {
    printMessage = doc.createElement('p');
    printMessage.id = 'print-message';
    printMessage.setAttribute('role', 'status');
    printMessage.hidden = true;
    printBtn.after(printMessage);
  }

  const setDisabled = (disabled) => {
    for (const b of [downloadTemplate, downloadHole, printBtn]) if (b) b.disabled = disabled;
  };

  const clearView = () => {
    if (scene) {
      scene.dispose();
      scene = null;
    }
    if (viewEl) {
      viewEl.replaceChildren();
      delete viewEl.dataset.state;
    }
  };

  const clearDrawings = () => {
    current = null;
    if (templateEl) templateEl.replaceChildren();
    if (holeEl) holeEl.replaceChildren();
    if (printArea) printArea.replaceChildren();
    if (printMessage) {
      printMessage.hidden = true;
      printMessage.textContent = '';
    }
    clearView();
    setDisabled(true);
  };

  const showErrors = (messages) => {
    if (!errorsEl) return;
    errorsEl.replaceChildren(...messages.map((m) => {
      const li = doc.createElement('li');
      li.textContent = m;
      return li;
    }));
    errorsEl.hidden = messages.length === 0;
  };

  const markInvalid = (invalid) => {
    for (const id of FIELD_IDS) {
      if (!fields[id]) continue;
      if (invalid.has(id)) fields[id].setAttribute('aria-invalid', 'true');
      else fields[id].removeAttribute('aria-invalid');
    }
  };

  const showFallback3d = () => {
    if (!viewEl) return;
    viewEl.textContent = FALLBACK_3D;
    viewEl.dataset.state = 'unavailable';
  };

  const draw3d = (result, myToken) => {
    if (!viewEl) return;
    if (no3d || sceneFailed) {
      showFallback3d();
      return;
    }
    if (scene) {
      try {
        scene.update(result);
      } catch {
        sceneFailed = true;
        clearView();
        showFallback3d();
      }
      return;
    }
    import('./scene3d.js').then((mod) => {
      if (myToken !== token || !current) return;
      try {
        scene = mod.mountScene(viewEl, result);
        viewEl.dataset.state = 'ready';
      } catch {
        sceneFailed = true;
        showFallback3d();
      }
    }, () => {
      if (myToken !== token || !current) return;
      sceneFailed = true;
      showFallback3d();
    });
  };

  const writeUrl = (raw) => {
    const params = new URLSearchParams();
    for (const id of FIELD_IDS) params.set(id, urlText(id, raw[id]));
    if (no3d) params.set('no3d', '1');
    try {
      win.history.replaceState(null, '', `${win.location.pathname}?${params}${win.location.hash}`);
    } catch {
      // The address-bar state is a convenience (D-010); drawing must not depend on it.
    }
  };

  const redraw = () => {
    const t0 = win.performance.now();
    token += 1;
    const myToken = token;
    const raw = {};
    for (const id of FIELD_IDS) raw[id] = fields[id] ? fields[id].value : undefined;
    const verdict = validate(raw);
    if (!verdict.ok) {
      clearDrawings();
      delete doc.body.dataset.renderError;
      markInvalid(new Set(verdict.errors.map((e) => e.field)));
      showErrors(verdict.errors.map((e) => e.message));
      return;
    }
    let drawn;
    try {
      const result = computeAll(verdict.params);
      drawn = { result, template: templateSvg(result), hole: holeSvg(result) };
    } catch {
      clearDrawings();
      markInvalid(new Set());
      showErrors([DRAW_FAILED]);
      doc.body.dataset.renderError = '1';
      return;
    }
    delete doc.body.dataset.renderError;
    markInvalid(new Set());
    showErrors([]);
    current = drawn;
    if (templateEl) templateEl.innerHTML = drawn.template;
    if (holeEl) holeEl.innerHTML = drawn.hole;
    if (printArea) printArea.replaceChildren();
    if (printMessage) {
      printMessage.hidden = true;
      printMessage.textContent = '';
    }
    setDisabled(false);
    renderCount += 1;
    doc.body.dataset.renderCount = String(renderCount);
    doc.body.dataset.renderMs = (win.performance.now() - t0).toFixed(2);
    doc.body.dataset.ready = '1';
    writeUrl(raw);
    draw3d(drawn.result, myToken);
  };

  const download = (svg, filename) => {
    const blob = new win.Blob([svg], { type: 'image/svg+xml' });
    const href = win.URL.createObjectURL(blob);
    const a = doc.createElement('a');
    a.href = href;
    a.download = filename;
    doc.body.append(a);
    a.click();
    a.remove();
    win.setTimeout(() => win.URL.revokeObjectURL(href), 1000);
  };

  const note = (text) => {
    const p = doc.createElement('p');
    p.textContent = text;
    return p;
  };

  const tooManySheets = (total) => {
    const text = `Too many sheets to print (${total}); download the SVG and print it with a poster or tiling tool.`;
    printArea.append(note(text));
    if (printMessage) {
      printMessage.textContent = text;
      printMessage.hidden = false;
    }
    return false;
  };

  // Returns true when the print area holds sheets that can be printed.
  const buildPrintArea = () => {
    if (!printArea) return false;
    printArea.replaceChildren();
    if (printMessage) {
      printMessage.hidden = true;
      printMessage.textContent = '';
    }
    if (!current) {
      printArea.append(note(NO_DESIGN));
      return false;
    }
    let tiles;
    try {
      // Count first: the cap must not depend on building thousands of tiles (print click, Ctrl+P).
      const total = tileCount(current.result, 'template') + tileCount(current.result, 'hole');
      if (total > MAX_TILES) return tooManySheets(total);
      tiles = [...tilePages(current.result, 'template'), ...tilePages(current.result, 'hole')];
    } catch {
      printArea.append(note(DRAW_FAILED));
      return false;
    }
    for (const tile of tiles) {
      const sheet = doc.createElement('div');
      sheet.className = 'sheet';
      sheet.innerHTML = tile.svg;
      printArea.append(sheet);
    }
    return true;
  };

  for (const form of doc.querySelectorAll('form')) form.addEventListener('submit', (e) => e.preventDefault());
  for (const id of FIELD_IDS) {
    if (!fields[id]) continue;
    fields[id].addEventListener('input', redraw);
    fields[id].addEventListener('change', redraw);
  }
  if (downloadTemplate) downloadTemplate.addEventListener('click', () => { if (current) download(current.template, 'branch-template.svg'); });
  if (downloadHole) downloadHole.addEventListener('click', () => { if (current) download(current.hole, 'main-hole.svg'); });
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      if (buildPrintArea()) win.print();
    });
  }
  if (printArea) win.addEventListener('beforeprint', buildPrintArea);

  redraw();
  return { redraw };
}
