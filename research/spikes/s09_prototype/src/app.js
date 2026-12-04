// Spike S09 prototype (throwaway; NOT the deliverable). Checks the frozen app tests can pass (D-007 to D-010, D-025 to D-027).
import { DEFAULTS, validate } from './validate.js';
import { computeAll } from './geometry.js';
import { templateSvg, holeSvg, tilePages } from './patterns.js';

const KEYS = ['angle', 'mainOd', 'mainWall', 'branchOd', 'branchWall', 'offset', 'seating'];
const FALLBACK = '3D view unavailable in this browser. The flat patterns are unaffected.';
const OUTPUTS = ['download-template', 'download-hole', 'print-tiles'];

export function startApp(doc, win) {
  const $ = (id) => doc.getElementById(id);
  const url = new win.URL(win.location.href);
  const no3d = url.searchParams.get('no3d') === '1';
  for (const k of KEYS) { const v = url.searchParams.get(k); if (v !== null && $(k)) $(k).value = v; }
  let last = null;
  let scene = null;
  let gen = 0;
  const view = $('view3d');
  const errors = $('errors');

  const setOutputs = (on) => { for (const id of OUTPUTS) if ($(id)) $(id).disabled = !on; };
  const unavailable = () => { scene = null; view.replaceChildren(doc.createTextNode(FALLBACK)); view.dataset.state = 'unavailable'; };
  const clear3d = () => { if (scene) { scene.dispose(); scene = null; } view.replaceChildren(); delete view.dataset.state; };
  const showErrors = (messages) => {
    errors.replaceChildren(...messages.map((m) => { const li = doc.createElement('li'); li.textContent = m; return li; }));
    errors.hidden = false;
  };
  const update3d = () => {
    if (no3d) { unavailable(); return; }
    if (scene) { scene.update(last); return; }
    const myGen = gen;
    import('./scene3d.js').then((m) => {
      if (!last || scene) return;
      if (myGen !== gen) { update3d(); return; }
      view.replaceChildren();
      try { scene = m.mountScene(view, last); view.dataset.state = 'ready'; } catch { unavailable(); }
    }).catch(() => { if (myGen === gen && last) unavailable(); });
  };

  function buildPrintArea() {
    const area = $('print-area');
    if (!area) return 0;
    area.replaceChildren();
    const p = (text) => { const el = doc.createElement('p'); el.textContent = text; area.append(el); };
    if (!last) { p('No valid design to print.'); return 0; }
    const all = [...tilePages(last, 'template'), ...tilePages(last, 'hole')];
    if (all.length > 60) { p(`Too many sheets to print (${all.length}); download the SVG and print it with a poster or tiling tool.`); return 0; }
    for (const t of all) { const div = doc.createElement('div'); div.className = 'sheet'; div.innerHTML = t.svg; area.append(div); }
    return all.length;
  }

  function fail(messages) {
    last = null;
    $('template').replaceChildren(); $('hole').replaceChildren();
    clear3d();
    showErrors(messages);
    setOutputs(false);
  }

  function redraw() {
    const t0 = win.performance.now();
    gen += 1;
    $('print-area')?.replaceChildren();
    const raw = {};
    for (const k of KEYS) raw[k] = $(k) ? $(k).value : DEFAULTS[k];
    const res = validate(raw);
    for (const k of KEYS) $(k)?.removeAttribute('aria-invalid');
    if (!res.ok) {
      fail(res.errors.map((e) => e.message));
      for (const e of res.errors) $(e.field)?.setAttribute('aria-invalid', 'true');
      return;
    }
    let result, tSvg, hSvg;
    try {
      result = computeAll(res.params);
      tSvg = templateSvg(result);
      hSvg = holeSvg(result);
    } catch {
      fail(['The drawing could not be produced for these inputs. Please report them.']);
      doc.body.dataset.renderError = '1';
      return;
    }
    delete doc.body.dataset.renderError;
    last = result;
    errors.replaceChildren(); errors.hidden = true;
    setOutputs(true);
    $('template').innerHTML = tSvg;
    $('hole').innerHTML = hSvg;
    const q = new win.URLSearchParams();
    for (const k of KEYS) q.set(k, raw[k]);
    if (no3d) q.set('no3d', '1');
    win.history.replaceState(null, '', `${win.location.pathname}?${q}`);
    doc.body.dataset.renderMs = (win.performance.now() - t0).toFixed(2);
    doc.body.dataset.renderCount = String(Number(doc.body.dataset.renderCount || 0) + 1);
    doc.body.dataset.ready = '1';
    update3d();
  }

  const save = (name, svgFn) => () => {
    if (!last) return;
    const blob = new win.Blob([svgFn(last)], { type: 'image/svg+xml' });
    const href = win.URL.createObjectURL(blob);
    const a = doc.createElement('a');
    a.href = href; a.download = name;
    doc.body.append(a); a.click(); a.remove();
    win.setTimeout(() => win.URL.revokeObjectURL(href), 1000);
  };
  for (const k of KEYS) { $(k)?.addEventListener('input', redraw); $(k)?.addEventListener('change', redraw); }
  $('download-template').addEventListener('click', save('branch-template.svg', templateSvg));
  $('download-hole').addEventListener('click', save('main-hole.svg', holeSvg));
  $('print-tiles')?.addEventListener('click', () => { if (buildPrintArea() > 0) win.print(); });
  win.addEventListener('beforeprint', buildPrintArea);
  redraw();
  return { redraw };
}
