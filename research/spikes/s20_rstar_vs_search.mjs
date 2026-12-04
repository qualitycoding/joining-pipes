// Spike S20: closed-form r* (D-003) against an independent ternary search, including sin(phi) < 0 and e != 0 (claim C-007).
// Run: node research/spikes/s20_rstar_vs_search.mjs > research/spikes/s20_rstar_vs_search.out (exit 0 iff worst relative difference < 1e-9).
const L = (R, r, e, th, p) => (Math.sqrt(R * R - (e + r * Math.sin(p)) ** 2) - r * Math.cos(p) * Math.cos(th)) / Math.sin(th);
function closed(R, ri, ro, e, th, p) {
  const sp = Math.sin(p), cp = Math.cos(p);
  let best = Math.max(L(R, ri, e, th, p), L(R, ro, e, th, p));
  if (sp !== 0) {
    const rs = (1 / sp) * (-Math.sign(sp) * R * cp * Math.cos(th) / Math.sqrt(sp * sp + cp * cp * Math.cos(th) ** 2) - e);
    if (Number.isFinite(rs) && rs > ri && rs < ro) best = Math.max(best, L(R, rs, e, th, p));
  }
  return best;
}
function search(R, ri, ro, e, th, p) {
  let a = ri, b = ro;
  for (let k = 0; k < 200; k++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (L(R, m1, e, th, p) < L(R, m2, e, th, p)) a = m1; else b = m2; }
  return Math.max(L(R, ri, e, th, p), L(R, ro, e, th, p), L(R, (a + b) / 2, e, th, p));
}
let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
let worst = 0, n = 0, negSin = 0, nonZeroE = 0, interior = 0;
for (let k = 0; k < 200000; k++) {
  const R = 20 + rnd() * 480, ro = rnd() * R * 0.95, ri = ro * (0.3 + rnd() * 0.69), e = (rnd() - 0.5) * 2 * (R - ro) * 0.99;
  const th = (5 + rnd() * 85) * Math.PI / 180, p = rnd() * 2 * Math.PI;
  const c = closed(R, ri, ro, e, th, p), t = search(R, ri, ro, e, th, p);
  worst = Math.max(worst, Math.abs(c - t) / R); n++;
  if (Math.sin(p) < 0) negSin++; if (Math.abs(e) > 1e-9) nonZeroE++;
  if (c > Math.max(L(R, ri, e, th, p), L(R, ro, e, th, p)) + 1e-12) interior++;
}
console.log(`cases ${n}; sin(phi)<0 in ${negSin}; e!=0 in ${nonZeroE}; interior maximum in ${interior}; worst relative difference ${worst.toExponential(3)}`);
process.exit(worst < 1e-9 ? 0 : 1);
