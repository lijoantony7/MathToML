import { it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { metrics } from '../engine/metrics';
import { MetricsLesson } from './metrics-lesson';
import { MetricPanel } from './metric-panel';

it('compares errors in the original units, squared units and against the mean', () => {
  const s = metrics([
    { y: 1, prediction: 2 },
    { y: 3, prediction: 0 },
  ]);
  expect(s.mae).toBe(2);
  expect(s.mse).toBe(5);
  expect(s.rmse).toBeCloseTo(Math.sqrt(5));
  expect(s.r2).toBe(-4);
});
it('gives perfect predictions 1 and the mean predictor 0 on varied targets', () => {
  const rows = [1, 2, 3].map((y) => ({ y, prediction: y }));
  expect(metrics(rows).r2).toBe(1);
  expect(metrics(rows.map((r) => ({ ...r, prediction: 2 }))).r2).toBe(0);
});
it('keeps errors available on constant data and rejects invalid inputs', () => {
  const s = metrics([
    { y: 4, prediction: 4 },
    { y: 4, prediction: 6 },
  ]);
  expect(s.r2).toBeNull();
  expect(s.mse).toBe(2);
  expect(() => metrics([])).toThrow();
  expect(() => metrics([{ y: NaN, prediction: 1 }])).toThrow();
});
it('reveals the tradeoff and handles equal scores and negative R²', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const f = TestBed.createComponent(MetricsLesson);
  f.detectChanges();
  expect(f.nativeElement.querySelector('.grid')).toBeNull();
  f.nativeElement.querySelector('.open').click();
  f.detectChanges();
  const s = f.componentInstance;
  expect(s.outcome()).toBe('Model B wins');
  expect(s.scores()[1].s.mae).toBe(2);
  s.selected.set(2);
  expect(s.outcome()).toBe('Model A wins');
  s.selected.set(0);
  s.delay.set(15);
  expect(s.outcome()).toBe('Both models tie');
  s.selected.set(3);
  s.delay.set(20);
  expect(s.scores()[1].s.r2).toBeCloseTo(-0.6);
  s.reset(f.nativeElement.querySelector('h1'));
  expect(s.revealed()).toBe(false);
  expect(s.delay()).toBe(10);
});
it('updates the metric explanations when the active predictions change', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const f = TestBed.createComponent(MetricPanel);
  f.componentRef.setInput('rows', [
    { y: 1, prediction: 0 },
    { y: 3, prediction: 2 },
  ]);
  f.detectChanges();
  f.nativeElement.querySelector('button').click();
  f.detectChanges();
  expect(f.nativeElement.textContent).toContain('Mean absolute error');
  f.componentRef.setInput('rows', [{ y: 5, prediction: 5 }]);
  f.detectChanges();
  expect(f.nativeElement.textContent).toContain('Undefined');
  expect(f.componentInstance.scores().mae).toBe(0);
});
