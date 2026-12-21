import { it, expect } from 'vitest';
import { MultipleSession } from './multiple-session';
import { parseMultiple } from '../engine/multiple';
import { compare } from './python';
it('recovers the intercept, minutes per km and minutes per stop', () => {
  const s = new MultipleSession();
  s.model().weights.forEach((w, j) => expect(w).toBeCloseTo([5, 2, 3][j], 10));
  expect(s.model().loss).toBeLessThan(1e-20);
  s.change(2, 4);
  expect(s.model().rows[1].prediction).toBeCloseTo(21);
  s.undo();
  expect(s.model().rows[1].prediction).toBeCloseTo(18);
});
it('updates all weights simultaneously and preserves the original step for undo', () => {
  const s = new MultipleSession();
  s.zero();
  const m = s.model();
  expect(m.gradient[0]).toBeCloseTo(-125 / 3);
  expect(m.gradient[1]).toBeCloseTo((-2 * (24 + 36 + 64 + 105 + 217 + 216)) / 6);
  s.train();
  expect(s.model().weights).toEqual(m.after);
  expect(s.model().loss).toBeLessThan(m.loss);
  expect(s.model().loss).toBeCloseTo(m.nextLoss);
  s.undo();
  expect(s.model().weights).toEqual([0, 0, 0]);
  expect(() => compare(m, [1])).toThrow();
});
it('rejects redundant features and malformed rows without replacing the last experiment', () => {
  const s = new MultipleSession();
  const old = s.model();
  s.load('a,b,y\n1,2,0\n2,4,1\n3,6,2');
  expect(s.error()).toContain('independently');
  expect(s.model()).toBe(old);
  for (const row of ['1,,2', '1,2,NaN', '1,2,3,4'])
    expect(() => parseMultiple('a,b,y\n1,0,2\n0,1,2\n' + row)).toThrow();
});
it('fits six features with a negative coefficient', () => {
  const s = new MultipleSession();
  s.load(
    'a,b,c,d,e,f,y\n0,0,0,0,0,0,1\n1,0,0,0,0,0,0\n0,1,0,0,0,0,3\n0,0,1,0,0,0,4\n0,0,0,1,0,0,5\n0,0,0,0,1,0,6\n0,0,0,0,0,1,7',
  );
  expect(s.error()).toBe('');
  expect(s.model().weights.map(Math.round)).toEqual([1, -1, 2, 3, 4, 5, 6]);
});
