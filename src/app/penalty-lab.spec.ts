import { it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PenaltyLab } from './penalty-lab';
import {
  prepare,
  deliveries,
  methods,
  fitPenalty,
  fresh,
  validationLoss,
  soft,
} from '../engine/regularisation';
import { delivery, parseMultiple } from '../engine/multiple';

const p = prepare(deliveries);
it('recovers the ordinary fit at zero and leaves the intercept unpenalised', () => {
  for (const method of methods) {
    expect(fitPenalty(p, method, 0, 0.5).weights).toEqual([19, 4, 3, 1]);
    expect(fitPenalty(p, method, 4, 0.5).weights[0]).toBeCloseTo(19);
  }
  expect(fitPenalty(p, 'Lasso', 4, 0.5).weights).toEqual([19, 0, 0, 0]);
});
it('uses the training scale on fresh deliveries', () => {
  const ridge = fitPenalty(p, 'Ridge', 1, 0.5);
  const lasso = fitPenalty(p, 'Lasso', 1, 0.5);
  expect(ridge.weights).toEqual([19, 2, 1.5, 0.5]);
  expect(lasso.weights).toEqual([19, 3, 2, 0]);
  expect(lasso.objective).toBeCloseTo(6.5);
  expect(validationLoss(p, lasso.weights, fresh)).toBeCloseTo(11 / 12);
  expect(validationLoss(p, ridge.weights, fresh)).toBeCloseTo(2.75);
});
it('matches both Elastic Net endpoints with correlated features', () => {
  const d = prepare(parseMultiple(delivery));
  for (const [i, name] of (['Ridge', 'Lasso'] as const).entries()) {
    const fit = fitPenalty(d, 'Elastic Net', 0.25, i);
    expect(fit.converged).toBe(true);
    expect(fit.weights).toEqual(fitPenalty(d, name, 0.25, 0.5).weights);
  }
  expect(soft(-3, 1)).toBe(-2);
  expect(soft(-1, 1)).toBe(0);
  expect(() => fitPenalty(d, 'Ridge', -1, 0.5)).toThrow();
});
it('keeps the lesson validation data separate from Playground datasets', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const f = TestBed.createComponent(PenaltyLab);
  f.detectChanges();
  expect(f.componentInstance.active().validation).toBeCloseTo(11 / 12);
  f.componentRef.setInput('source', parseMultiple(delivery));
  f.detectChanges();
  expect(f.componentInstance.active().validation).toBeNull();
  expect(f.componentInstance.active().weights.length).toBe(3);
});
