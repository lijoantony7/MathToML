import { it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Holdout } from './holdout';
import {
  training,
  validation,
  testSet,
  score,
  candidates,
  validateModels,
  sizes,
} from '../engine/holdout';

it('keeps all three sets disjoint for every training size', () => {
  for (const size of sizes) {
    const all = [...training(size), ...validation, ...testSet];
    expect(new Set(all.map((r) => r.x)).size).toBe(size + 10);
  }
});
it('scores an unchanged model on fresh measurements', () => {
  const models = candidates(training(4));
  const predictions = models.map((m) => m.predict(1));
  validateModels(
    models,
    validation.map((r) => ({ ...r, y: 1000 })),
  );
  expect(models.map((m) => m.predict(1))).toEqual(predictions);
  expect(
    score(
      [
        { x: 1, y: 0 },
        { x: 2, y: 1 },
      ],
      (x) => 2 * x,
    ).mse,
  ).toBe(6.5);
});
it('illustrates both underfitting and overfitting for each training size', () => {
  for (const size of sizes) {
    const models = candidates(training(size));
    const check = validateModels(models, validation);
    expect(check.best).toBe(1);
    expect(models[0].loss).toBeGreaterThan(models[1].loss);
    expect(models[2].loss).toBeLessThan(models[1].loss);
    expect(check.results[2].mse).toBeGreaterThan(check.results[1].mse);
  }
  const models = candidates(training(4));
  expect(models[2].loss).toBeLessThan(1e-20);
  expect(score(testSet, models[1].predict).mse).toBeCloseTo(0.164625, 10);
});
it('reveals only validation first and freezes the selected model for the exam', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const f = TestBed.createComponent(Holdout);
  f.detectChanges();
  const root: HTMLElement = f.nativeElement;
  const click = (selector: string) => {
    root.querySelector<HTMLButtonElement>(selector)!.click();
    f.detectChanges();
  };
  const s = f.componentInstance;
  expect(s.points()).toHaveLength(4);
  expect(s.checks()).toBeNull();
  click('.results .btn');
  expect(s.points()).toHaveLength(9);
  expect(s.final()).toBeNull();
  click('.studio .row button:last-child');
  expect(s.checks()).toBeNull();
  expect(s.points()).toHaveLength(10);
  click('.results .btn');
  click('button.scores:nth-of-type(2)');
  click('.results .btn');
  expect(s.points()).toHaveLength(20);
  expect(s.final()?.mse).toBeCloseTo(0.08643108);
  click('button.scores');
  click('.studio .row button');
  expect(s.size()).toBe(10);
  expect(s.selected()).toBe(1);
  click('.results .btn');
  expect(s.final()).toBeNull();
  expect(s.points()).toHaveLength(4);
});
