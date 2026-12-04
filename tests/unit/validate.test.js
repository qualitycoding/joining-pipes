// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-007: parsing and validation rules of plan/DECISIONS.md D-008 (claim C-008, A-011, A-023).
import { describe, test, expect } from 'vitest';
import { DEFAULTS, parseNumber, validate } from '../../src/validate.js';

const raw = (o = {}) => ({ ...DEFAULTS, ...o });
const codes = (res) => res.errors.map((x) => x.code);

describe('T-007a parseNumber syntax', () => {
  test.each([
    ['45', 45], [' 45 ', 45], ['1.5', 1.5], ['1,5', 1.5], ['.5', 0.5], [',5', 0.5], ['10.', 10], ['007', 7],
  ])('accepts %j', (text, value) => {
    expect(parseNumber(text)).toBe(value);
  });
  test.each([
    '', ' ', 'abc', '1e3', '1E3', 'Infinity', '-Infinity', 'NaN', '1.2.3', '1,000.5', '1 000', '0x10',
    '--1', '+5', '-5', '<img src=x onerror=alert(1)>', '5mm', '½', '٣',
  ])('rejects %j (unsigned)', (text) => {
    expect(parseNumber(text)).toBeNull();
  });
  test.each([['-5', -5], ['+2,5', 2.5], [' -0.25 ', -0.25], ['0', 0]])('signed accepts %j', (text, value) => {
    expect(parseNumber(text, { signed: true })).toBe(value);
  });
  test.each(['--5', '+-1', '-', '+', '- 5'])('signed rejects %j', (text) => {
    expect(parseNumber(text, { signed: true })).toBeNull();
  });
});

describe('T-007b validate', () => {
  test('defaults are valid and parsed', () => {
    const res = validate(raw());
    expect(res.ok).toBe(true);
    expect(res.params).toEqual({ thetaDeg: 45, Dm: 200, tm: 10, Db: 100, tb: 8, e: 0, seating: 'set-on' });
  });
  test('decimal comma in a field', () => {
    const res = validate(raw({ angle: '22,5' }));
    expect(res.ok).toBe(true);
    expect(res.params.thetaDeg).toBe(22.5);
  });
  test.each([
    [{ angle: '0' }, 'angle-range', 'angle'],
    [{ angle: '90.0001' }, 'angle-range', 'angle'],
    [{ angle: '-10' }, 'not-a-number', 'angle'],
    [{ mainOd: '20000' }, 'too-large', 'mainOd'],
    [{ offset: '10001' }, 'too-large', 'offset'],
    [{ branchOd: '0' }, 'positive', 'branchOd'],
    [{ branchWall: '0' }, 'positive', 'branchWall'],
    [{ mainWall: '100' }, 'wall-thick', 'mainWall'],
    [{ branchWall: '50' }, 'wall-thick', 'branchWall'],
    [{ branchOd: '250' }, 'branch-larger', 'branchOd'],
    [{ offset: '60' }, 'penetration', 'offset'],
    [{ seating: 'set-in', branchOd: '200', branchWall: '10' }, 'penetration', 'branchOd'],
    [{ seating: 'sideways' }, 'bad-choice', 'seating'],
    [{ angle: '0.0001' }, 'too-long', 'angle'],
    [{ angle: '0,5', mainOd: '2000', mainWall: '20', branchOd: '1000', branchWall: '10' }, 'too-long', 'angle'],
  ])('%j gives %s on %s', (o, code, field) => {
    const res = validate(raw(o));
    expect(res.ok).toBe(false);
    expect(res.errors.some((x) => x.code === code && x.field === field), JSON.stringify(res.errors)).toBe(true);
  });
  test('a small angle within the sheet-length limit is valid', () => {
    expect(validate(raw({ angle: '1' })).ok).toBe(true);
  });
  test('angle of exactly 90 deg is valid', () => {
    expect(validate(raw({ angle: '90' })).ok).toBe(true);
  });
  test('equal diameters set-on with the branch wall thinner than the main wall names the bores', () => {
    const res = validate(raw({ branchOd: '200', branchWall: '8', mainWall: '10' }));
    expect(res.ok).toBe(false);
    const pen = res.errors.find((x) => x.code === 'penetration');
    expect(pen.message).toContain('92');
    expect(pen.message).toContain('90');
  });
  test('equal diameters with equal walls are valid (tangency allowed)', () => {
    expect(validate(raw({ branchOd: '200', branchWall: '10', mainWall: '10' })).ok).toBe(true);
  });
  test('several bad fields are all reported', () => {
    const res = validate(raw({ angle: 'x', mainOd: 'y' }));
    expect(res.ok).toBe(false);
    expect(res.errors.map((x) => x.field).sort()).toEqual(expect.arrayContaining(['angle', 'mainOd']));
  });
  test('messages never echo the raw input', () => {
    const hostile = '<script>alert(1)</script>';
    const res = validate(raw({ angle: hostile, offset: hostile }));
    expect(res.ok).toBe(false);
    for (const err of res.errors) {
      expect(err.message).not.toContain('<');
      expect(err.message).not.toContain('script');
    }
    expect(codes(res)).toContain('not-a-number');
  });
});
