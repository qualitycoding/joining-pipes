// Pure geometry for two intersecting round pipes (plan/DECISIONS.md: D-002 to D-005, "Formulas").
// No DOM access and no imports. Lengths in mm; angles in radians inside this module.

const TWO_PI = 2 * Math.PI;
const UNIFORM_STEPS = 1440;
const MAX_DEPTH = 12;
const REF_MARGIN = 20;

// L(phi): distance along the branch axis, from the work plane, to the cut at azimuth phi (C-001).
export function coping(R, r, e, theta, phi) {
  const y = e + r * Math.sin(phi);
  const radicand = R * R - y * y;
  if (radicand < 0) return NaN;
  return (Math.sqrt(radicand) - r * Math.cos(phi) * Math.cos(theta)) / Math.sin(theta);
}

// Maximum of L over the wall r in [rIn, rOut] (D-003). L is concave in r (C-004), so the maximum
// is at the stationary radius r* or at an end of the wall.
export function envelope(R, rIn, rOut, e, theta, phi) {
  const sinP = Math.sin(phi);
  const cosP = Math.cos(phi);
  let best = { L: coping(R, rIn, e, theta, phi), rStar: rIn };
  const consider = (r) => {
    const L = coping(R, r, e, theta, phi);
    if (L > best.L || Number.isNaN(best.L)) best = { L, rStar: r };
  };
  consider(rOut);
  if (sinP !== 0) {
    const cosT = Math.cos(theta);
    const root = Math.sqrt(sinP * sinP + cosP * cosP * cosT * cosT);
    const rStar = (-Math.sign(sinP) * R * cosP * cosT / root - e) / sinP;
    if (Number.isFinite(rStar) && rStar >= rIn && rStar <= rOut) consider(rStar);
  }
  return best;
}

// Point on the intersection curve, in the main pipe's frame (C-002).
export function curve3d(R, r, e, theta, phi) {
  const y = e + r * Math.sin(phi);
  const x = Math.sqrt(R * R - y * y);
  const z = (x * Math.cos(theta) - r * Math.cos(phi)) / Math.sin(theta);
  return [x, y, z];
}

// The same point with the main pipe's surface unrolled: s along the circumference, z along the axis (C-003).
export function holePoint(R, r, e, theta, phi) {
  const [, y, z] = curve3d(R, r, e, theta, phi);
  return { s: R * Math.asin(y / R), z };
}

// Axial extent of the hole at circumferential position s, or null outside the hole (C-003).
export function holeInterval(R, r, e, theta, s) {
  const a = s / R;
  if (Math.abs(a) > Math.PI / 2) return null;
  const y = R * Math.sin(a);
  const q = r * r - (y - e) * (y - e);
  if (q < -1e-12 * r * r) return null;
  const half = Math.sqrt(Math.max(0, q));
  const mid = R * Math.cos(a) * Math.cos(theta);
  const sinT = Math.sin(theta);
  return { zLow: (mid - half) / sinT, zHigh: (mid + half) / sinT };
}

function chordDistance(pa, pb, pm) {
  const dx = pb[0] - pa[0];
  const dy = pb[1] - pa[1];
  const len = Math.hypot(dx, dy);
  if (len === 0) return Math.hypot(pm[0] - pa[0], pm[1] - pa[1]);
  return Math.abs(dx * (pa[1] - pm[1]) - (pa[0] - pm[0]) * dy) / len;
}

// Azimuths for drawing a closed curve: 1440 uniform steps with the exact quadrant azimuths, closed at 2*PI,
// then midpoint subdivision until the curve is within `tolerance` mm of its chords (D-002).
export function samplePhi(f, tolerance = 0.05) {
  const base = [];
  for (let k = 0; k < UNIFORM_STEPS; k++) base.push((k * TWO_PI) / UNIFORM_STEPS);
  const quarter = UNIFORM_STEPS / 4;
  base[0] = 0;
  base[quarter] = Math.PI / 2;
  base[2 * quarter] = Math.PI;
  base[3 * quarter] = (3 * Math.PI) / 2;
  base.push(TWO_PI);

  const out = [];
  const points = base.map((phi) => f(phi));
  const subdivide = (a, pa, b, pb, depth) => {
    if (depth >= MAX_DEPTH) return;
    const m = (a + b) / 2;
    if (!(m > a && m < b)) return;
    const pm = f(m);
    if (!pa.every(Number.isFinite) || !pb.every(Number.isFinite) || !pm.every(Number.isFinite)) return;
    if (chordDistance(pa, pb, pm) <= tolerance) return;
    subdivide(a, pa, m, pm, depth + 1);
    out.push(m);
    subdivide(m, pm, b, pb, depth + 1);
  };
  for (let k = 0; k < base.length - 1; k++) {
    out.push(base[k]);
    subdivide(base[k], points[k], base[k + 1], points[k + 1], 0);
  }
  out.push(base[base.length - 1]);
  return out;
}

export function computeAll(params) {
  const { thetaDeg, Dm, tm, Db, tb, e, seating } = params;
  const thetaRad = (thetaDeg * Math.PI) / 180;
  const Ro = Dm / 2;
  const Ri = Ro - tm;
  const ro = Db / 2;
  const ri = ro - tb;
  const setIn = seating === 'set-in';
  const Rseat = setIn ? Ri : Ro;
  const rHole = setIn ? ro : ri;
  const radii = { Ro, Ri, ro, ri, Rseat, rHole };

  // Sample with y = -L: a constant offset leaves chord distances unchanged, and Lref is not yet known.
  const lengthOf = {
    od: (phi) => coping(Rseat, ro, e, thetaRad, phi),
    id: (phi) => coping(Rseat, ri, e, thetaRad, phi),
    env: (phi) => envelope(Rseat, ri, ro, e, thetaRad, phi).L,
  };
  const sampled = {};
  let maxL = -Infinity;
  for (const [name, L] of Object.entries(lengthOf)) {
    const phis = samplePhi((phi) => [ro * phi, -L(phi)]);
    sampled[name] = phis.map((phi) => [ro * phi, L(phi)]);
    for (const [, l] of sampled[name]) if (l > maxL) maxL = l;
  }
  const Lref = maxL + REF_MARGIN;
  const template = { width: TWO_PI * ro, Lref };
  for (const name of Object.keys(sampled)) template[name] = sampled[name].map(([x, l]) => [x, Lref - l]);

  const holePhis = samplePhi((phi) => {
    const h = holePoint(Ro, rHole, e, thetaRad, phi);
    return [h.s, h.z];
  });
  const outline = holePhis.map((phi) => {
    const h = holePoint(Ro, rHole, e, thetaRad, phi);
    return [h.s, h.z];
  });
  let zMin = Infinity;
  let zMax = -Infinity;
  for (const [, z] of outline) {
    if (z < zMin) zMin = z;
    if (z > zMax) zMax = z;
  }
  const hole = {
    outline,
    sMin: Ro * Math.asin((e - rHole) / Ro),
    sMax: Ro * Math.asin((e + rHole) / Ro),
    zMin,
    zMax,
  };

  return { template, hole, radii, thetaRad, e, params };
}
