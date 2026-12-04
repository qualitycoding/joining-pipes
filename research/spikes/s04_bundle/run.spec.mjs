import { test, expect } from '@playwright/test';
test('bundle loads, WebGL state reported, svg mm sizing', async ({ page }) => {
  const errors = []; page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:4173/');
  await page.waitForSelector('body[data-ready="1"]');
  const r = await page.evaluate(() => ({ spike: window.__spike, w: document.getElementById('sheet').getBoundingClientRect().width }));
  console.log('RESULT', JSON.stringify({ ...r, errors }));
  expect(Math.abs(r.w - 100 * 96 / 25.4)).toBeLessThan(0.5);
});
