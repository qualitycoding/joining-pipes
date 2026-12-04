// Spike S09 prototype (throwaway; NOT the deliverable). Used only to check that the frozen
// unit tests can pass against an implementation of plan/DECISIONS.md D-002 to D-005.
const TWO_PI = 2 * Math.PI;

export function coping(R, r, e, theta, phi) {
  const y = e + r * Math.sin(phi);
  const rad = R * R - y * y;
  if (rad < 0) return NaN;
  return (Math.sqrt(rad) - r * Math.cos(phi) * Math.cos(theta)) / Math.sin(theta);
}

export function envelope(R, rIn, rOut, e, theta, phi) {
  const sp = Math.sin(phi), cp = Math.cos(phi);
  let best = { L: coping(R, rIn, e, theta, phi), rStar: rIn };
  const Lo = coping(R, rOut, e, theta, phi);
  if (Lo > best.L) best = { L: Lo, rStar: rOut };
  if (sp !== 0) {
    const rs = (1 / sp) * (-Math.sign(sp) * R * cp * Math.cos(theta) / Math.sqrt(sp * sp + cp * cp * Math.cos(theta) ** 2) - e);
    if (Number.isFinite(rs) && rs > rIn && rs < rOut) {
      const Ls = coping(R, rs, e, theta, phi);
      if (Ls > best.L) best = { L: Ls, rStar: rs };
    }
  }
  return best;
}

export function curve3d(R, r, e, theta, phi) {
  const Y = e + r * Math.sin(phi);
  const X = Math.sqrt(Math.max(0, R * R - Y * Y));
  const Z = (X * Math.cos(theta) - r * Math.cos(phi)) / Math.sin(theta);
  return [X, Y, Z];
}

export function holePoint(R, r, e, theta, phi) {
  const [X, Y, Z] = curve3d(R, r, e, theta, phi);
  return { s: R * Math.asin(Math.max(-1, Math.min(1, Y / R))), z: Z };
}

export function holeInterval(R, r, e, theta, s) {
  const Y = R * Math.sin(s / R);
  const q = r * r - (Y - e) * (Y - e);
  if (Math.abs(s / R) > Math.PI / 2 || q < -1e-12 * r * r) return null;
  const root = Math.sqrt(Math.max(0, q));
  const c = R * Math.cos(s / R) * Math.cos(theta);
  return { zLow: (c - root) / Math.sin(theta), zHigh: (c + root) / Math.sin(theta) };
}

function distToChord(p, a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  return Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / len;
}

export function samplePhi(f, tolerance = 0.05) {
  const N = 1440;
  const base = [];
  for (let i = 0; i < N; i++) base.push((TWO_PI * i) / N);
  for (const k of [0, 1, 2, 3]) base[(k * N) / 4] = (k * Math.PI) / 2;
  base.push(TWO_PI);
  const out = [base[0]];
  const refine = (p0, p1, f0, f1, depth) => {
    const pm = (p0 + p1) / 2;
    const fm = f(pm);
    if (depth < 12 && distToChord(fm, f0, f1) > tolerance) {
      refine(p0, pm, f0, fm, depth + 1);
      refine(pm, p1, fm, f1, depth + 1);
    } else out.push(p1);
  };
  for (let i = 1; i < base.length; i++) refine(base[i - 1], base[i], f(base[i - 1]), f(base[i]), 0);
  return out;
}

export function computeAll(p) {
  const theta = (p.thetaDeg * Math.PI) / 180;
  const Ro = p.Dm / 2, Ri = Ro - p.tm, ro = p.Db / 2, ri = ro - p.tb;
  const setIn = p.seating === 'set-in';
  const Rseat = setIn ? Ri : Ro;
  const rHole = setIn ? ro : ri;
  const e = p.e;
  const Lod = (phi) => coping(Rseat, ro, e, theta, phi);
  const Lid = (phi) => coping(Rseat, ri, e, theta, phi);
  const Lenv = (phi) => envelope(Rseat, ri, ro, e, theta, phi).L;
  const phisOd = samplePhi((phi) => [ro * phi, -Lod(phi)]);
  const phisId = samplePhi((phi) => [ro * phi, -Lid(phi)]);
  const phisEnv = samplePhi((phi) => [ro * phi, -Lenv(phi)]);
  const od = phisOd.map((phi) => [ro * phi, Lod(phi)]);
  const id = phisId.map((phi) => [ro * phi, Lid(phi)]);
  const env = phisEnv.map((phi) => [ro * phi, Lenv(phi)]);
  let maxL = -Infinity;
  for (const c of [od, id, env]) for (const [, L] of c) maxL = Math.max(maxL, L);
  const Lref = maxL + 20;
  const toSheet = (c) => c.map(([x, L]) => [x, Lref - L]);
  const phisHole = samplePhi((phi) => { const h = holePoint(Ro, rHole, e, theta, phi); return [h.s, h.z]; });
  const outline = phisHole.map((phi) => { const h = holePoint(Ro, rHole, e, theta, phi); return [h.s, h.z]; });
  const ss = outline.map(([s]) => s), zs = outline.map(([, z]) => z);
  return {
    template: { width: TWO_PI * ro, Lref, od: toSheet(od), id: toSheet(id), env: toSheet(env) },
    hole: { outline, sMin: Math.min(...ss), sMax: Math.max(...ss), zMin: Math.min(...zs), zMax: Math.max(...zs) },
    radii: { Ro, Ri, ro, ri, Rseat, rHole },
    thetaRad: theta,
    e,
    params: p,
  };
}
