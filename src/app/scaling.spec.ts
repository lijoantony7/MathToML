import { it, expect } from 'vitest';
import { MultipleSession } from './multiple-session';
import { units, modes } from '../engine/scaling';
import { expectedMultiple, multipleProgram } from './poly-python';

it('maps each feature independently and keeps the bias column and targets intact', () => {
  const s = new MultipleSession();
  s.load(units);
  s.choose('Min–max');
  expect(s.data().rows[3].values).toEqual([1, 0.5, 1 / 3]);
  expect(s.data().rows[3].y).toBe(21);
  expect(s.data().rows[0].values).toEqual([1, 0, 0]);
  s.choose('Z-score');
  for (const j of [1, 2]) {
    const x = s.data().rows.map((r) => r.values[j]);
    expect(x.reduce((a, b) => a + b, 0)).toBeCloseTo(0, 12);
    expect(x.reduce((a, b) => a + b * b, 0) / x.length).toBeCloseTo(1, 12);
  }
});
it('converts slopes and intercepts and preserves predictions and undo across switches', () => {
  const s = new MultipleSession();
  s.load(units);
  s.change(0, 9);
  s.change(1, -0.5);
  const original = s.model();
  s.choose('Min–max');
  expect(s.model().weights[1]).toBe(-3000);
  for (const mode of ['Z-score', 'Original', 'Min–max'] as const) {
    s.choose(mode);
    s.model().rows.forEach((r, i) =>
      expect(r.prediction).toBeCloseTo(original.rows[i].prediction, 8),
    );
  }
  s.undo();
  expect(s.model().rows[0].prediction).toBeCloseTo(16, 10);
  s.undo();
  expect(s.model().loss).toBeLessThan(1e-20);
});
it('compares independent zero starts with the same rule as manual training', () => {
  const s = new MultipleSession();
  s.load(units);
  const initial = s.model();
  const results = s.comparison();
  expect(s.model()).toBe(initial);
  expect(results[2].loss).toBeLessThan(results[0].loss);
  for (const [i, mode] of modes.entries()) {
    s.choose(mode);
    s.zero();
    expect(s.model().loss).toBe(results[i].start);
    for (let j = 0; j < 20; j++) s.train();
    expect(s.model().loss).toBeCloseTo(results[i].loss, 10);
  }
});
it('starts Python from raw measurements and checks the scaling statistics', () => {
  const s = new MultipleSession();
  s.load(units);
  s.choose('Z-score');
  expect(multipleProgram(s.model())).toContain('X = [[2000,1]');
  expect(expectedMultiple(s.model()).values).toHaveLength(18);
  const before = s.model();
  s.load('bad data');
  expect(s.model()).toBe(before);
  s.load(units);
  expect(s.mode()).toBe('Original');
});
