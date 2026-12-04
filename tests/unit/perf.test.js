// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-011: geometry performance budget (A-022, D-014). Budget applies to the GitHub-hosted
// ubuntu-24.04 runner in the CI 'unit' job; the planning sandbox measured 8.1 ms (C-009).
import { test, expect } from 'vitest';
import { computeAll } from '../../src/geometry.js';

const cases = {
  default: { thetaDeg: 45, Dm: 200, tm: 10, Db: 100, tb: 8, e: 0, seating: 'set-on' },
  equalDiameters: { thetaDeg: 60, Dm: 200, tm: 10, Db: 200, tb: 10, e: 0, seating: 'set-on' },
};

test.each(Object.entries(cases))('T-011 computeAll %s: best of 20 runs <= 20 ms', (name, p) => {
  computeAll(p); // warm-up
  let best = Infinity;
  for (let k = 0; k < 20; k++) {
    const t0 = performance.now();
    const res = computeAll(p);
    const dt = performance.now() - t0;
    expect(res.template.od.length).toBeGreaterThan(1440);
    best = Math.min(best, dt);
  }
  console.log(`T-011 ${name}: best ${best.toFixed(2)} ms`);
  expect(best).toBeLessThanOrEqual(20);
});
