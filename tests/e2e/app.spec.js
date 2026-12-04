// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// End-to-end tests against the production build served at /joining-pipes/ (playwright.config.js).
// IDs: T-020 to T-029 (plan/TRACEABILITY.md). WebGL is asserted only in Chromium (D-016, C-021).
import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

function collectErrors(page) {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

async function ready(page, path = './') {
  await page.goto(path);
  await expect(page.locator('body[data-ready="1"]')).toHaveCount(1, { timeout: 15000 });
}

test('T-020 loads under the Pages base path with both patterns and no console errors', async ({ page }, info) => {
  const errors = collectErrors(page);
  await ready(page);
  await expect(page).toHaveTitle('Joining pipes');
  await expect(page.locator('#template svg')).toBeVisible();
  await expect(page.locator('#hole svg')).toBeVisible();
  const view = page.locator('#view3d');
  await expect(view).toHaveAttribute('data-state', /^(ready|unavailable)$/, { timeout: 15000 });
  if (info.project.name === 'chromium') {
    await expect(view).toHaveAttribute('data-state', 'ready');
    await expect(page.locator('#view3d canvas')).toHaveCount(1);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

test('T-021 redraw after an input change takes <= 100 ms (median of 10)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'budget defined for Chromium on ubuntu-24.04 only (D-014)');
  await ready(page);
  const times = [];
  for (let k = 0; k < 10; k++) {
    const before = Number(await page.locator('body').getAttribute('data-render-count'));
    await page.locator('#angle').fill(String(30 + 5 * k));
    await expect.poll(async () => Number(await page.locator('body').getAttribute('data-render-count'))).toBeGreaterThan(before);
    times.push(Number(await page.locator('body').getAttribute('data-render-ms')));
  }
  times.sort((a, b) => a - b);
  const median = (times[4] + times[5]) / 2;
  console.log(`T-021 render times ms: ${times.join(', ')}; median ${median}`);
  expect(times.every((t) => Number.isFinite(t) && t > 0)).toBe(true);
  expect(median).toBeLessThanOrEqual(100);
});

test('T-022 invalid input shows an error and removes the drawings; fixing it restores them', async ({ page }) => {
  await ready(page);
  await page.locator('#angle').fill('abc');
  await expect(page.locator('#errors')).toBeVisible();
  await expect(page.locator('#angle')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#template svg')).toHaveCount(0);
  await expect(page.locator('#hole svg')).toHaveCount(0);
  await page.locator('#angle').fill('45');
  await expect(page.locator('#template svg')).toBeVisible();
  await expect(page.locator('#errors')).toBeHidden();
});

test('T-023 no3d=1 shows the fallback and keeps the patterns', async ({ page }) => {
  await ready(page, './?no3d=1');
  const view = page.locator('#view3d');
  await expect(view).toHaveAttribute('data-state', 'unavailable');
  await expect(view).toContainText('3D view unavailable in this browser');
  await expect(page.locator('#template svg')).toBeVisible();
  await expect(page.locator('#hole svg')).toBeVisible();
});

async function download(page, id) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator(`#${id}`).click()]);
  const path = await dl.path();
  return { name: dl.suggestedFilename(), text: await readFile(path, 'utf8') };
}

test('T-024 downloads are standalone SVG files sized in millimetres', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('mobile'), 'downloads are checked on desktop projects');
  await ready(page);
  const t = await download(page, 'download-template');
  expect(t.name).toBe('branch-template.svg');
  expect(t.text.trimStart()).toMatch(/^(<\?xml[^>]*>\s*)?<svg[\s>]/);
  expect(t.text).toMatch(/width="\d+(\.\d+)?mm"/);
  const h = await download(page, 'download-hole');
  expect(h.name).toBe('main-hole.svg');
  expect(h.text).toMatch(/height="\d+(\.\d+)?mm"/);
});

test('T-025 the page fits a phone-width viewport without horizontal scrolling', async ({ page }) => {
  await ready(page);
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
  await expect(page.locator('#angle')).toBeVisible();
  await expect(page.locator('#template svg')).toBeVisible();
});

test('T-026 the downloaded template renders its 100 mm scale bar at 96/25.4 px per mm', async ({ page, browser }, info) => {
  test.skip(info.project.name.startsWith('mobile'), 'desktop projects only');
  await ready(page);
  const t = await download(page, 'download-template');
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
  const p2 = await ctx.newPage();
  await p2.setContent(`<!doctype html><html><body style="margin:0">${t.text.replace(/^<\?xml[^>]*>/, '')}</body></html>`);
  const width = await p2.evaluate(() => document.querySelector('line[data-role="scale-bar"]').getBoundingClientRect().width);
  await ctx.close();
  expect(Math.abs(width - (100 * 96) / 25.4)).toBeLessThanOrEqual(0.6);
});

test('T-027 "Print on A4 pages" lays out 180 mm sheets and calls print once', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('mobile'), 'desktop projects only');
  await page.addInitScript(() => { window.__printCalls = 0; window.print = () => { window.__printCalls += 1; }; });
  await ready(page);
  await page.locator('#print-tiles').click();
  await expect.poll(() => page.evaluate(() => window.__printCalls)).toBe(1);
  await page.emulateMedia({ media: 'print' });
  const sheets = page.locator('#print-area .sheet');
  expect(await sheets.count()).toBeGreaterThanOrEqual(3);
  await expect(page.locator('#template')).toBeHidden();
  const widths = await page.$$eval('#print-area .sheet > svg', (els) => els.map((e) => e.getBoundingClientRect().width));
  expect(widths.length).toBe(await sheets.count());
  for (const w of widths) expect(Math.abs(w - (180 * 96) / 25.4)).toBeLessThanOrEqual(1);
  await page.emulateMedia({ media: 'screen' });
  await expect(page.locator('#print-area')).toBeHidden();
});

test('T-028 the angle and offset are defined in their labels and the hole sheet says how to cut', async ({ page }) => {
  await ready(page);
  await expect(page.locator('label[for="angle"]')).toContainText('Angle between the pipe centrelines (degrees, 90 = square tee)');
  await expect(page.locator('label[for="offset"]')).toContainText('Offset of the branch centreline (mm, positive = to the right when looking along the main pipe in the direction the branch leans)');
  await expect(page.locator('#hole svg text[data-role="torch"]')).toContainText('parallel to the branch axis');
  await expect(page.locator('#help')).toContainText('parallel to the branch axis');
});

test('T-029 every text on the sheets and tiles fits inside its sheet when rendered', async ({ page, browser }, info) => {
  test.skip(info.project.name.startsWith('mobile'), 'desktop projects only');
  const cases = ['./', './?branchOd=20&branchWall=2&mainOd=40&mainWall=3', './?offset=48', './?angle=20'];
  const svgs = [];
  await page.addInitScript(() => { window.print = () => {}; });
  for (const path of cases) {
    await ready(page, path);
    svgs.push((await download(page, 'download-template')).text, (await download(page, 'download-hole')).text);
    await page.locator('#print-tiles').click();
    svgs.push(...(await page.$$eval('#print-area .sheet > svg', (els) => els.map((e) => e.outerHTML))));
  }
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
  const p2 = await ctx.newPage();
  const problems = [];
  for (const [k, svg] of svgs.entries()) {
    await p2.setContent(`<!doctype html><html><body style="margin:0">${svg.replace(/^<\?xml[^>]*>/, '')}</body></html>`);
    problems.push(...(await p2.evaluate((k) => {
      const root = document.querySelector('body > svg');
      const [, , W, H] = root.getAttribute('viewBox').split(/\s+/).map(Number);
      const out = [];
      for (const t of root.querySelectorAll(':scope > text, :scope > g text')) {
        const b = t.getBBox();
        if (b.x < -0.01 || b.y < -0.01 || b.x + b.width > W + 0.01 || b.y + b.height > H + 0.01) out.push(`svg ${k} ${t.dataset.role || t.textContent.slice(0, 20)}: box ${b.x.toFixed(1)},${b.y.toFixed(1)} ${b.width.toFixed(1)}x${b.height.toFixed(1)} outside ${W}x${H}`);
      }
      return out;
    }, k)));
  }
  await ctx.close();
  expect(svgs.length).toBeGreaterThanOrEqual(12);
  expect(problems, problems.join('\n')).toEqual([]);
});
