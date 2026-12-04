// Parsing and validation of the raw form strings (plan/DECISIONS.md D-008). No DOM access.
// Messages are fixed text plus numbers; raw input is never echoed (A-023).
export const DEFAULTS = Object.freeze({ angle: '45', mainOd: '200', mainWall: '10', branchOd: '100', branchWall: '8', offset: '0', seating: 'set-on' });

const UNSIGNED = /^\s*(\d+([.,]\d*)?|[.,]\d+)\s*$/;
const SIGNED = /^\s*[+-]?(\d+([.,]\d*)?|[.,]\d+)\s*$/;
const MAX_LENGTH = 10000;
const MAX_SHEET = 20000;

export function parseNumber(text, { signed = false } = {}) {
  if (typeof text !== 'string' || !(signed ? SIGNED : UNSIGNED).test(text)) return null;
  const value = Number(text.trim().replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}

const fmt = (x) => String(Number(x.toFixed(2)));

const LABELS = { angle: 'Angle', mainOd: 'Main pipe outside diameter', mainWall: 'Main pipe wall thickness', branchOd: 'Branch pipe outside diameter', branchWall: 'Branch pipe wall thickness', offset: 'Offset' };

const NUMERIC_FIELDS = [
  ['angle', false],
  ['mainOd', false],
  ['mainWall', false],
  ['branchOd', false],
  ['branchWall', false],
  ['offset', true],
];

export function validate(raw) {
  const errors = [];
  const add = (field, code, message) => errors.push({ field, code, message });
  const v = {};
  for (const [field, signed] of NUMERIC_FIELDS) {
    v[field] = parseNumber(raw[field], { signed });
    if (v[field] === null) add(field, 'not-a-number', `${LABELS[field]}: enter a number, for example 12.5.`);
  }
  const seatingOk = raw.seating === 'set-on' || raw.seating === 'set-in';
  if (!seatingOk) add('seating', 'bad-choice', 'Choose set-on or set-in.');

  const ok = (...fields) => fields.every((f) => v[f] !== null);
  const angleOk = ok('angle') && v.angle > 0 && v.angle <= 90;
  if (ok('angle') && !angleOk) add('angle', 'angle-range', 'The angle must be greater than 0 and at most 90 degrees.');

  for (const field of ['mainOd', 'mainWall', 'branchOd', 'branchWall', 'offset']) {
    if (ok(field) && Math.abs(v[field]) > MAX_LENGTH) add(field, 'too-large', `${LABELS[field]} must not exceed ${MAX_LENGTH} mm.`);
  }
  for (const field of ['mainOd', 'mainWall', 'branchOd', 'branchWall']) {
    if (ok(field) && !(v[field] > 0)) add(field, 'positive', `${LABELS[field]} must be greater than 0.`);
  }
  if (ok('mainOd', 'mainWall') && !(v.mainWall < v.mainOd / 2)) {
    add('mainWall', 'wall-thick', 'The main pipe wall must be less than half its outside diameter.');
  }
  if (ok('branchOd', 'branchWall') && !(v.branchWall < v.branchOd / 2)) {
    add('branchWall', 'wall-thick', 'The branch pipe wall must be less than half its outside diameter.');
  }
  if (ok('mainOd', 'branchOd') && v.branchOd > v.mainOd) {
    add('branchOd', 'branch-larger', 'The branch outside diameter must not exceed the main outside diameter.');
  }

  if (seatingOk && ok('mainOd', 'mainWall', 'branchOd', 'branchWall', 'offset')) {
    const Ro = v.mainOd / 2;
    const Ri = Ro - v.mainWall;
    const ro = v.branchOd / 2;
    const ri = ro - v.branchWall;
    const main = { Ro: ['main outside radius', Ro], Ri: ['main bore', Ri] };
    const branch = { ro: ['branch outside radius', ro], ri: ['branch bore', ri] };
    const pairs = raw.seating === 'set-on'
      ? [[main.Ro, branch.ro], [main.Ro, branch.ri], [main.Ri, branch.ri]]
      : [[main.Ri, branch.ro], [main.Ri, branch.ri], [main.Ro, branch.ro]];
    const field = v.offset !== 0 ? 'offset' : 'branchOd';
    for (const [[mainName, R], [branchName, r]] of pairs) {
      if (Math.abs(v.offset) + r > R) {
        add(field, 'penetration', `The ${branchName} plus the offset (${fmt(r + Math.abs(v.offset))} mm) must not exceed the ${mainName} (${fmt(R)} mm).`);
      }
    }
  }

  if (angleOk && ok('mainOd', 'branchOd') && (v.mainOd + v.branchOd) / Math.sin((v.angle * Math.PI) / 180) > MAX_SHEET) {
    add('angle', 'too-long', 'At this angle the flat patterns would be longer than 20 m; increase the angle or reduce the diameters.');
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, params: { thetaDeg: v.angle, Dm: v.mainOd, tm: v.mainWall, Db: v.branchOd, tb: v.branchWall, e: v.offset, seating: raw.seating } };
}
