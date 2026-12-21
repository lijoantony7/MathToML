import { it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuningLab } from './tuning-lab';
import { practice, partition, foldsFor, search, finalExam } from '../engine/tuning';

it('uses every row in validation once, including uneven group sizes', () => {
  const folds = partition(17, 5);
  const ids = folds.flatMap((f) => f.check);
  expect(ids.length).toBe(17);
  expect(new Set(ids).size).toBe(17);
  for (const f of folds) {
    expect(f.train.some((id) => f.check.includes(id))).toBe(false);
    expect(f.train.length + f.check.length).toBe(17);
  }
  expect(partition(17, 5)).toEqual(folds);
  expect(() => partition(3, 5)).toThrow();
});
it('isolates both scaling and fitted coefficients from held-out measurements', () => {
  const a = foldsFor(practice, 5)[0];
  const rows = practice.rows.map((r, i) =>
    a.check.includes(i) ? { values: [1, 20000, 30000, 40000], y: 99999 } : r,
  );
  const b = foldsFor({ ...practice, rows }, 5)[0];
  expect(a.fit).toEqual(b.fit);
  expect(a.held).not.toEqual(b.held);
});
it('chooses the lowest mean across rounds, then refits the winner on all practice rows', () => {
  const result = search(foldsFor(practice, 5), 'Ridge');
  expect(result.ranked).toHaveLength(8);
  expect(result.best.lambda).toBe(0.05);
  expect(result.best.mean).toBeCloseTo(8.006585483, 8);
  expect(result.ranked.find((r) => r.lambda === 1)!.losses[0]).toBeLessThan(result.best.losses[0]);
  expect(finalExam(result).mse).toBeCloseTo(1.229397734, 8);
});
it('never uses lesson test data for a Playground dataset', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const f = TestBed.createComponent(TuningLab);
  f.componentRef.setInput('source', practice);
  f.detectChanges();
  const s = f.componentInstance;
  s.revealed.set(true);
  f.detectChanges();
  expect(f.nativeElement.textContent).toContain('Keep independent test data');
  expect(f.nativeElement.textContent).not.toContain('Refit and reveal');
  s.locked.set(true);
  expect(s.final()).toBeNull();
});
it('handles small datasets and locks the model once results are revealed', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const s = TestBed.createComponent(TuningLab).componentInstance;
  s.change('Lasso', 4);
  s.locked.set(true);
  s.change('Ridge', 2);
  expect(s.method()).toBe('Lasso');
  expect(s.k()).toBe(4);
  expect(() => foldsFor({ ...practice, rows: practice.rows.slice(0, 5) }, 2)).toThrow(
    /training examples/,
  );
});
