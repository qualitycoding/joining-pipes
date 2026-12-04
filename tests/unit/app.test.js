// @vitest-environment jsdom
// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-012 and T-013: page glue (src/app.js) in a minimal DOM, per plan/DECISIONS.md D-007 to D-010.
// jsdom has no WebGL (C-022), so the 3D panel must fall back while the patterns still draw.
import { describe, test, expect, beforeEach, vi } from 'vitest';
import { startApp } from '../../src/app.js';

const FIELDS = { angle: '45', mainOd: '200', mainWall: '10', branchOd: '100', branchWall: '8', offset: '0' };

function buildDom() {
  document.body.innerHTML = '';
  delete document.body.dataset.ready;
  delete document.body.dataset.renderCount;
  delete document.body.dataset.renderMs;
  const form = document.createElement('form');
  for (const [id, value] of Object.entries(FIELDS)) {
    const input = document.createElement('input');
    input.id = id;
    input.name = id;
    input.type = 'text';
    input.value = value;
    form.append(input);
  }
  const sel = document.createElement('select');
  sel.id = 'seating';
  sel.name = 'seating';
  for (const v of ['set-on', 'set-in']) {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = v;
    sel.append(o);
  }
  form.append(sel);
  document.body.append(form);
  const errors = document.createElement('ul');
  errors.id = 'errors';
  document.body.append(errors);
  for (const id of ['template', 'hole', 'view3d']) {
    const div = document.createElement('div');
    div.id = id;
    document.body.append(div);
  }
  for (const id of ['download-template', 'download-hole']) {
    const b = document.createElement('button');
    b.id = id;
    b.type = 'button';
    document.body.append(b);
  }
}

function setField(id, value) {
  const el = document.getElementById(id);
  el.value = value;
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
  el.dispatchEvent(new window.Event('change', { bubbles: true }));
}

const svgIn = (id) => document.querySelector(`#${id} svg`);

beforeEach(() => {
  window.history.replaceState(null, '', '/joining-pipes/');
  buildDom();
});

describe('T-012 page glue', () => {
  test('first draw: both patterns, ready flag, render count and time', () => {
    startApp(document, window);
    expect(svgIn('template')).not.toBeNull();
    expect(svgIn('hole')).not.toBeNull();
    expect(document.body.dataset.ready).toBe('1');
    expect(document.body.dataset.renderCount).toBe('1');
    expect(document.body.dataset.renderMs).toMatch(/^\d+\.\d{2}$/);
    expect(document.getElementById('errors').hidden).toBe(true);
  });

  test('editing a field redraws and updates the URL', () => {
    startApp(document, window);
    const before = document.getElementById('template').innerHTML;
    setField('angle', '30');
    expect(Number(document.body.dataset.renderCount)).toBeGreaterThanOrEqual(2);
    expect(document.getElementById('template').innerHTML).not.toBe(before);
    expect(new URLSearchParams(window.location.search).get('angle')).toBe('30');
  });

  test('invalid input clears every drawing and marks the field', () => {
    startApp(document, window);
    setField('angle', 'abc');
    expect(svgIn('template')).toBeNull();
    expect(svgIn('hole')).toBeNull();
    expect(document.querySelector('#view3d canvas')).toBeNull();
    expect(document.getElementById('angle').getAttribute('aria-invalid')).toBe('true');
    const errors = document.getElementById('errors');
    expect(errors.hidden).toBe(false);
    expect(errors.textContent.length).toBeGreaterThan(0);
    expect(document.getElementById('download-template').disabled).toBe(true);
    setField('angle', '45');
    expect(svgIn('template')).not.toBeNull();
    expect(document.getElementById('download-template').disabled).toBe(false);
    expect(document.getElementById('angle').getAttribute('aria-invalid')).not.toBe('true');
    expect(errors.hidden).toBe(true);
  });

  test('values in the URL fill the fields at start; invalid URL values show as errors', () => {
    window.history.replaceState(null, '', '/joining-pipes/?angle=60&mainOd=300&seating=set-in');
    startApp(document, window);
    expect(document.getElementById('angle').value).toBe('60');
    expect(document.getElementById('mainOd').value).toBe('300');
    expect(document.getElementById('seating').value).toBe('set-in');
    expect(svgIn('template')).not.toBeNull();
    buildDom();
    window.history.replaceState(null, '', '/joining-pipes/?angle=%3Cb%3Ex%3C%2Fb%3E');
    startApp(document, window);
    expect(document.getElementById('angle').value).toBe('<b>x</b>');
    expect(document.querySelector('#errors b')).toBeNull();
    expect(svgIn('template')).toBeNull();
  });

  test('3D panel falls back without WebGL and patterns stay', async () => {
    startApp(document, window);
    const view = document.getElementById('view3d');
    await vi.waitFor(() => expect(view.dataset.state).toBe('unavailable'), { timeout: 10000 });
    expect(view.textContent).toContain('3D view unavailable in this browser');
    expect(svgIn('template')).not.toBeNull();
  });

  test('no3d=1 forces the fallback and is kept in the URL', async () => {
    window.history.replaceState(null, '', '/joining-pipes/?no3d=1');
    startApp(document, window);
    const view = document.getElementById('view3d');
    await vi.waitFor(() => expect(view.dataset.state).toBe('unavailable'), { timeout: 10000 });
    setField('angle', '50');
    expect(new URLSearchParams(window.location.search).get('no3d')).toBe('1');
  });

  test('download buttons create an SVG blob and revoke its URL', async () => {
    const created = [];
    const revoked = [];
    window.URL.createObjectURL = vi.fn((blob) => { created.push(blob); return `blob:test/${created.length}`; });
    window.URL.revokeObjectURL = vi.fn((u) => revoked.push(u));
    const clicks = vi.spyOn(window.HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    startApp(document, window);
    document.getElementById('download-template').click();
    document.getElementById('download-hole').click();
    expect(created).toHaveLength(2);
    for (const b of created) expect(b.type).toBe('image/svg+xml');
    await vi.waitFor(() => expect(revoked).toEqual(['blob:test/1', 'blob:test/2']), { timeout: 3000 });
    expect(clicks).toHaveBeenCalledTimes(2);
    const names = clicks.mock.contexts.map((a) => a.download);
    expect(names).toEqual(['branch-template.svg', 'main-hole.svg']);
    clicks.mockRestore();
  });
});

describe('T-016 print area follows the current design (D-027)', () => {
  test('beforeprint builds tiles of the current design; invalid input empties it', () => {
    const area = document.createElement('div');
    area.id = 'print-area';
    document.body.append(area);
    const btn = document.createElement('button');
    btn.id = 'print-tiles';
    btn.type = 'button';
    document.body.append(btn);
    window.print = vi.fn(() => window.dispatchEvent(new window.Event('beforeprint')));
    startApp(document, window);
    window.dispatchEvent(new window.Event('beforeprint'));
    const once = area.querySelectorAll('.sheet').length;
    expect(once).toBeGreaterThanOrEqual(3);
    expect(area.textContent).toContain('angle 45°');
    window.dispatchEvent(new window.Event('beforeprint'));
    expect(area.querySelectorAll('.sheet').length).toBe(once);
    btn.click();
    expect(window.print).toHaveBeenCalledTimes(1);
    expect(area.querySelectorAll('.sheet').length).toBe(once);
    setField('angle', 'abc');
    expect(area.querySelectorAll('.sheet').length).toBe(0);
    window.dispatchEvent(new window.Event('beforeprint'));
    expect(area.querySelectorAll('.sheet').length).toBe(0);
    expect(area.textContent).toContain('No valid design to print.');
    expect(btn.disabled).toBe(true);
    setField('angle', '30');
    expect(area.querySelectorAll('.sheet').length).toBe(0);
    window.dispatchEvent(new window.Event('beforeprint'));
    expect(area.textContent).toContain('angle 30°');
    expect(area.textContent).not.toContain('angle 45°');
  });
});

describe('T-013 rendered text never shows stringified values', () => {
  test('valid and invalid states', () => {
    startApp(document, window);
    const bad = ['[object', 'undefined', 'NaN', 'null'];
    for (const b of bad) expect(document.body.textContent).not.toContain(b);
    setField('mainOd', '');
    for (const b of bad) expect(document.body.textContent).not.toContain(b);
    setField('mainOd', '200');
    setField('offset', '70');
    for (const b of bad) expect(document.body.textContent).not.toContain(b);
  });
});
