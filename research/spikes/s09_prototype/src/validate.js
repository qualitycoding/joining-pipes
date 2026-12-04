// Spike S09 prototype (throwaway; NOT the deliverable). Checks the frozen T-007 tests can pass (D-008).
export const DEFAULTS = Object.freeze({ angle: '45', mainOd: '200', mainWall: '10', branchOd: '100', branchWall: '8', offset: '0', seating: 'set-on' });
const UNSIGNED = /^\s*(\d+([.,]\d*)?|[.,]\d+)\s*$/;
const SIGNED = /^\s*[+-]?(\d+([.,]\d*)?|[.,]\d+)\s*$/;

export function parseNumber(text, { signed = false } = {}) {
  if (typeof text !== 'string' || !(signed ? SIGNED : UNSIGNED).test(text)) return null;
  const v = Number(text.trim().replace(',', '.'));
  return Number.isFinite(v) ? v : null;
}

const f = (x) => (Math.round(x * 100) / 100).toString();

export function validate(raw) {
  const errors = [];
  const add = (field, code, message) => errors.push({ field, code, message });
  const names = { angle: 'Angle', mainOd: 'Main pipe outside diameter', mainWall: 'Main pipe wall', branchOd: 'Branch outside diameter', branchWall: 'Branch wall', offset: 'Offset' };
  const v = {};
  for (const k of Object.keys(names)) {
    v[k] = parseNumber(raw[k], { signed: k === 'offset' });
    if (v[k] === null) add(k, 'not-a-number', `${names[k]}: enter a number such as 12.5.`);
  }
  if (raw.seating !== 'set-on' && raw.seating !== 'set-in') add('seating', 'bad-choice', 'Seating must be set-on or set-in.');
  if (v.angle !== null && !(v.angle > 0 && v.angle <= 90)) add('angle', 'angle-range', 'Angle must be more than 0 and at most 90 degrees.');
  for (const k of ['mainOd', 'mainWall', 'branchOd', 'branchWall', 'offset']) if (v[k] !== null && Math.abs(v[k]) > 10000) add(k, 'too-large', `${names[k]} must be at most 10000 mm.`);
  for (const k of ['mainOd', 'mainWall', 'branchOd', 'branchWall']) if (v[k] !== null && !(v[k] > 0)) add(k, 'positive', `${names[k]} must be more than 0.`);
  if (errors.length) return { ok: false, errors };
  if (!(v.mainWall < v.mainOd / 2)) add('mainWall', 'wall-thick', 'Main pipe wall must be less than half its outside diameter.');
  if (!(v.branchWall < v.branchOd / 2)) add('branchWall', 'wall-thick', 'Branch wall must be less than half its outside diameter.');
  if (!(v.branchOd <= v.mainOd)) add('branchOd', 'branch-larger', 'The branch must not be wider than the main pipe.');
  if (errors.length) return { ok: false, errors };
  const Ro = v.mainOd / 2, Ri = Ro - v.mainWall, ro = v.branchOd / 2, ri = ro - v.branchWall, e = v.offset;
  const pairs = raw.seating === 'set-in'
    ? [[Ri, ro, 'branch outside radius', 'main bore'], [Ri, ri, 'branch bore', 'main bore'], [Ro, ro, 'branch outside radius', 'main outside radius']]
    : [[Ro, ro, 'branch outside radius', 'main outside radius'], [Ro, ri, 'branch bore', 'main outside radius'], [Ri, ri, 'branch bore', 'main bore']];
  for (const [R, r, rn, Rn] of pairs) {
    if (Math.abs(e) + r > R) add(e !== 0 ? 'offset' : 'branchOd', 'penetration', `The ${rn} plus the offset (${f(r + Math.abs(e))} mm) must not exceed the ${Rn} (${f(R)} mm).`);
  }
  if (2 * (Ro + ro) / Math.sin((v.angle * Math.PI) / 180) > 20000) add('angle', 'too-long', 'At this angle the flat patterns would be longer than 20 m; increase the angle or reduce the diameters.');
  if (errors.length) return { ok: false, errors };
  return { ok: true, params: { thetaDeg: v.angle, Dm: v.mainOd, tm: v.mainWall, Db: v.branchOd, tb: v.branchWall, e, seating: raw.seating } };
}
