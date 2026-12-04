// Spike S09 prototype (throwaway; NOT the deliverable). Checks the frozen T-012/T-013 and e2e tests can pass (D-007 to D-010).
import { DEFAULTS, validate } from './validate.js';
import { computeAll } from './geometry.js';
import { templateSvg, holeSvg, tilePages } from './patterns.js';

const KEYS = ['angle', 'mainOd', 'mainWall', 'branchOd', 'branchWall', 'offset', 'seating'];
const FALLBACK = '3D view unavailable in this browser. The flat patterns are unaffected.';

export function startApp(doc, win) {
  const $ = (id) => doc.getElementById(id);
  const url = new win.URL(win.location.href);
  const no3d = url.searchParams.get('no3d') === '1';
  for (const k of KEYS) { const v = url.searchParams.get(k); if (v !== null && $(k)) $(k).value = v; }
  let last = null;
  let scene = null;
  let sceneLoading = null;
  let gen = 0;
  const view = $('view3d');

  const unavailable = () => { scene = null; view.replaceChildren(doc.createTextNode(FALLBACK)); view.dataset.state = 'unavailable'; };
  const update3d = (res) => {
    if (no3d) { unavailable(); return; }
    if (scene) { scene.update(res); return; }
    if (sceneLoading) return;
    const myGen = gen;
    sceneLoading = import('./scene3d.js').then((m) => {
      if (!last || myGen !== gen) { if (last) update3d(last); return; }
      view.replaceChildren();
      try { scene = m.mountScene(view, last); view.dataset.state = 'ready'; } catch { unavailable(); }
    }).catch(unavailable).finally(() => { sceneLoading = null; });
  };

  function redraw() {
    const t0 = win.performance.now();
    const raw = {};
    for (const k of KEYS) raw[k] = $(k) ? $(k).value : DEFAULTS[k];
    gen += 1;
    const res = validate(raw);
    const errors = $('errors');
    for (const k of KEYS) $(k)?.removeAttribute('aria-invalid');
    if (!res.ok) {
      last = null;
      $('template').replaceChildren(); $('hole').replaceChildren();
      if (scene) { scene.dispose(); scene = null; }
      view.replaceChildren(); delete view.dataset.state;
      errors.replaceChildren(...res.errors.map((e) => { const li = doc.createElement('li'); li.textContent = e.message; return li; }));
      errors.hidden = false;
      for (const id of ['download-template', 'download-hole', 'print-tiles']) if ($(id)) $(id).disabled = true;
      for (const e of res.errors) $(e.field)?.setAttribute('aria-invalid', 'true');
      return;
    }
    errors.replaceChildren(); errors.hidden = true;
    for (const id of ['download-template', 'download-hole', 'print-tiles']) if ($(id)) $(id).disabled = false;
    last = computeAll(res.params);
    $('template').innerHTML = templateSvg(last);
    $('hole').innerHTML = holeSvg(last);
    const q = new win.URLSearchParams();
    for (const k of KEYS) q.set(k, raw[k]);
    if (no3d) q.set('no3d', '1');
    win.history.replaceState(null, '', `${win.location.pathname}?${q}`);
    doc.body.dataset.renderMs = (win.performance.now() - t0).toFixed(2);
    doc.body.dataset.renderCount = String(Number(doc.body.dataset.renderCount || 0) + 1);
    doc.body.dataset.ready = '1';
    update3d(last);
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
  $('print-tiles')?.addEventListener('click', () => {
    if (!last) return;
    const area = $('print-area');
    area.replaceChildren();
    const all = [...tilePages(last, 'template'), ...tilePages(last, 'hole')];
    if (all.length > 60) return;
    for (const t of all) {
      const div = doc.createElement('div'); div.className = 'sheet'; div.innerHTML = t.svg; area.append(div);
    }
    win.print();
  });
  redraw();
  return { redraw };
}
