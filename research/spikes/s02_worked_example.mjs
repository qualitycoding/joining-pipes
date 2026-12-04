// Spike S02: reproduce the research note's worked-example table (p. 8) and mid-wall values
// with plain JavaScript doubles, the arithmetic the app will use (claims C-006 to C-009).
// Run: node research/spikes/s02_worked_example.mjs > research/spikes/s02_worked_example.out
// Exit status 0 only if every row matches to the table's printed precision (+-0.01 mm, +-0.01 deg).

const deg = Math.PI / 180;
const Lof = (R, r, e, th, p) =>
  (Math.sqrt(R * R - (e + r * Math.sin(p)) ** 2) - r * Math.cos(p) * Math.cos(th)) / Math.sin(th);

// Concave in r (C-004), so ternary search finds the interior maximum over [ri, ro].
function Lmax(R, ri, ro, e, th, p) {
  let a = ri, b = ro;
  for (let k = 0; k < 200; k++) {
    const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3;
    if (Lof(R, m1, e, th, p) < Lof(R, m2, e, th, p)) a = m1; else b = m2;
  }
  const rs = (a + b) / 2;
  return { L: Math.max(Lof(R, ri, e, th, p), Lof(R, ro, e, th, p), Lof(R, rs, e, th, p)), rstar: rs };
}

// Research note's formula for r*(phi), checked against the numerical maximiser.
function rstarFormula(R, e, th, p) {
  const sp = Math.sin(p), cp = Math.cos(p);
  return (1 / sp) * (-Math.sign(sp) * R * cp * Math.cos(th) / Math.sqrt(sp * sp + cp * cp * Math.cos(th) ** 2) - e);
}

const Ro = 100, ro = 50, ri = 42, th = 45 * deg;
// [phi, sb, LOD e0, LID e0, LOD e25, LID e25, sh, Zh]  (set-in hole uses R=Ro, r=ro, e=0)
const table = [
  [0, 0.00, 91.42, 99.42, 86.93, 94.93, 0.00, 29.29],
  [45, 39.27, 96.93, 105.34, 77.40, 88.69, 36.14, 43.54],
  [90, 78.54, 122.47, 128.34, 93.54, 104.99, 52.36, 86.60],
  [120, 104.72, 152.48, 152.73, 128.30, 132.65, 44.78, 125.49],
  [135, 117.81, 167.64, 164.74, 148.11, 148.09, 36.14, 143.54],
  [180, 157.08, 191.42, 183.42, 186.93, 178.93, 0.00, 170.71],
  [270, 235.62, 122.47, 128.34, 136.93, 139.36, -52.36, 86.60],
];
let fails = 0;
const near = (a, b, tol = 0.006) => Math.abs(a - b) <= tol; // printed to 2 dp, allow rounding
for (const [pd, sb, a, b, c, d, sh, zh] of table) {
  const p = pd * deg;
  const got = [ro * p, Lof(Ro, ro, 0, th, p), Lof(Ro, ri, 0, th, p), Lof(Ro, ro, 25, th, p), Lof(Ro, ri, 25, th, p),
    Ro * Math.asin((0 + ro * Math.sin(p)) / Ro), (Math.sqrt(Ro * Ro - (ro * Math.sin(p)) ** 2) * Math.cos(th) - ro * Math.cos(p)) / Math.sin(th)];
  const want = [sb, a, b, c, d, sh, zh];
  const bad = got.map((g, i) => (near(g, want[i]) ? '' : `col${i}:${g.toFixed(4)}!=${want[i]}`)).filter(Boolean);
  if (bad.length) fails++;
  console.log(`${bad.length ? 'FAIL' : 'PASS'} phi=${pd}: ${got.map((g) => g.toFixed(2)).join(' ')} ${bad.join(' ')}`);
}

// Mid-wall protrusion values quoted under the table.
for (const [e, pd, want] of [[0, 120, 152.75], [25, 135, 148.21]]) {
  const m = Lmax(Ro, ri, ro, e, th, pd * deg);
  const good = near(m.L, want);
  if (!good) fails++;
  console.log(`${good ? 'PASS' : 'FAIL'} Lmax e=${e} phi=${pd}: ${m.L.toFixed(4)} (table ${want}), numerical r*=${m.rstar.toFixed(4)}, formula r*=${rstarFormula(Ro, e, th, pd * deg).toFixed(4)}`);
}
// Heavy-wall example: Ro=100, ro=60, tb=15, e=0, 45 deg, phi=125: r* = 54.16, protrudes 0.23 mm.
{
  const m = Lmax(100, 45, 60, 0, th, 125 * deg);
  const protr = m.L - Math.max(Lof(100, 45, 0, th, 125 * deg), Lof(100, 60, 0, th, 125 * deg));
  const rf = rstarFormula(100, 0, th, 125 * deg);
  const good = near(m.rstar, 54.16, 0.01) && near(protr, 0.23, 0.006) && near(rf, 54.16, 0.01);
  if (!good) fails++;
  console.log(`${good ? 'PASS' : 'FAIL'} heavy-wall r*: numerical ${m.rstar.toFixed(4)}, formula ${rf.toFixed(4)}, protrusion ${protr.toFixed(4)} (note: 54.16, 0.23)`);
}
// Stretch ratio asin(beta)/beta quoted values.
for (const [b, want] of [[0.2, 1.0068], [0.5, 1.0472], [0.8, 1.1591], [1.0, Math.PI / 2]]) {
  const v = Math.asin(b) / b; const good = Math.abs(v - want) < 6e-5; if (!good) fails++;
  console.log(`${good ? 'PASS' : 'FAIL'} stretch beta=${b}: ${v.toFixed(5)} (note ${want.toFixed(4)})`);
}
// Performance (C-009): 4096 samples of OD, ID and envelope curves plus header hole, best of 20 runs.
{
  const N = 4096; let best = Infinity;
  for (let k = 0; k < 20; k++) {
    const t0 = performance.now(); let acc = 0;
    for (let i = 0; i < N; i++) {
      const p = (2 * Math.PI * i) / N;
      acc += Lof(Ro, ro, 0, th, p) + Lof(Ro, ri, 0, th, p) + Lmax(Ro, ri, ro, 0, th, p).L + Math.asin((ro * Math.sin(p)) / Ro);
    }
    best = Math.min(best, performance.now() - t0); if (!Number.isFinite(acc)) fails++;
  }
  console.log(`INFO 4096-sample curve set: best ${best.toFixed(2)} ms over 20 runs (node ${process.version})`);
}
console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
process.exit(fails ? 1 : 0);
