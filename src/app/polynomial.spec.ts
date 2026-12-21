import { it, expect } from 'vitest';
import { Lab } from './lab';
import { presets, parseCSV } from '../engine/dataset';
import { features, coefficients, polynomialStep } from '../engine/polynomial';
import { compare } from './python';
import { expectedPoly, polyProgram } from './poly-python';

const data = presets[3].data;
function lesson() {
  const lab = new Lab();
  lab.apply(data, 'Quadratic');
  lab.poly.choose(2);
  return lab;
}
it('expands input features including the constant and preserves target order', () => {
  expect(features(-2, 3)).toEqual([1, -2, 4, -8]);
  const m = lesson().poly.model()!;
  expect(m.rows[5].values).toEqual([1, 5, 25]);
  expect(m.rows[5].y).toBe(27);
  expect(m.weights[0]).toBeCloseTo(2);
  expect(m.weights[1]).toBe(0);
  expect(m.weights[2]).toBeCloseTo(1);
});
it('keeps a fixed linear baseline when coefficients change', () => {
  const p = lesson().poly;
  p.change(2, 0.5);
  expect(p.model()!.predict(4)).toBeCloseTo(10);
  expect(p.baseline()!.loss).toBeCloseTo(78);
  p.reset();
  expect(p.model()!.loss).toBeLessThan(1e-20);
});
it('checks every cubic gradient against centered differences', () => {
  const b = coefficients(data, 3)!;
  const w = [2, 1, 0.3, -0.01];
  const m = polynomialStep(data, b, w);
  for (let i = 0; i < w.length; i++) {
    const loss = (delta: number) =>
      polynomialStep(
        data,
        b,
        w.map((v, j) => (i === j ? v + delta : v)),
      ).loss;
    expect((loss(1e-5) - loss(-1e-5)) / 2e-5).toBeCloseTo(m.gradient[i], 4);
  }
  expect(m.nextLoss).toBeLessThan(m.loss);
});
it('applies and reverses a simultaneous step independently of linear training', () => {
  const lab = lesson();
  lab.train();
  const previous = lab.active();
  const p = lab.poly;
  p.zero();
  const m = p.model()!;
  p.train();
  expect(p.model()!.weights).toEqual(m.after);
  expect(p.model()!.loss).toBeCloseTo(m.nextLoss);
  p.undo();
  expect(p.model()!.weights).toEqual([0, 0, 0]);
  p.choose(0);
  expect(lab.active()).toBe(previous);
});
it('invalidates edits and selections on dataset replacement', () => {
  const lab = lesson();
  lab.poly.selected.set(10);
  lab.poly.change(2, 5);
  lab.apply(parseCSV('0,1\n1,3'), 'short');
  expect(lab.poly.model()).toBeNull();
  expect(lab.poly.selected()).toBe(0);
  lab.poly.choose(1);
  expect(lab.poly.model()!.weights[1]).toBeCloseTo(2);
  lab.example();
  expect(lab.poly.degree()).toBe(0);
});
it('keeps shifted cubics stable with the same scaled features in Python', () => {
  const shifted = [-2, -1, 0, 1, 2].map((t) => ({ x: 999990 + t, y: t ** 3 - 2 * t }));
  const b = coefficients(shifted, 3)!;
  expect(b.scaled).toBe(true);
  const m = polynomialStep(shifted, b, b.coeff);
  expect(m.loss).toBeLessThan(1e-20);
  expect(polyProgram(m)).toContain('z = u');
});
it('compares predictions as well as every gradient and proposed value', () => {
  const m = lesson().poly.model()!;
  const v = expectedPoly(m).values;
  expect(v.length).toBe(21);
  expect(compare(m, v).every((r) => r.match)).toBe(true);
  v[20] += 1;
  expect(compare(m, v)[20].match).toBe(false);
});
