// @vitest-environment jsdom
// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-017: a failure while drawing leaves no stale drawing (plan/DECISIONS.md D-027; pre-mortem P1-11).
import { test, expect, vi } from 'vitest';

vi.mock('../../src/patterns.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    templateSvg: (r) => {
      if (globalThis.__failTemplate) throw new Error('simulated writer failure');
      return actual.templateSvg(r);
    },
  };
});

const { startApp } = await import('../../src/app.js');

function buildDom() {
  document.body.innerHTML = '';
  const ids = { angle: '45', mainOd: '200', mainWall: '10', branchOd: '100', branchWall: '8', offset: '0' };
  for (const [id, value] of Object.entries(ids)) {
    const i = document.createElement('input');
    i.id = id;
    i.value = value;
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

function setField(id, value) {
  const el = document.getElementById(id);
  el.value = value;
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
}

test('T-017 a drawing failure clears every drawing, disables output and recovers', () => {
  window.history.replaceState(null, '', '/joining-pipes/?no3d=1');
  buildDom();
  globalThis.__failTemplate = false;
  startApp(document, window);
  expect(document.querySelector('#template svg')).not.toBeNull();
  globalThis.__failTemplate = true;
  setField('angle', '30');
  expect(document.querySelector('#template svg')).toBeNull();
  expect(document.querySelector('#hole svg')).toBeNull();
  expect(document.querySelectorAll('#print-area .sheet').length).toBe(0);
  expect(document.getElementById('download-template').disabled).toBe(true);
  expect(document.getElementById('download-hole').disabled).toBe(true);
  expect(document.getElementById('errors').hidden).toBe(false);
  expect(document.getElementById('errors').textContent).toContain('could not be produced');
  expect(document.body.dataset.renderError).toBe('1');
  globalThis.__failTemplate = false;
  setField('angle', '31');
  expect(document.querySelector('#template svg')).not.toBeNull();
  expect(document.body.dataset.renderError).toBeUndefined();
  expect(document.getElementById('download-template').disabled).toBe(false);
});
