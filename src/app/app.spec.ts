import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Playground } from './playground';
import { provideRouter } from '@angular/router';
import { Lab } from './lab';
import { advance, mse, initial } from '../engine/regression';
describe('Regression lab', () => {
  it('matches the design example', () => {
    const s = advance(initial);
    expect(mse(initial)).toBe(24);
    expect(s.w).toBeCloseTo(1.2);
    expect(s.b).toBeCloseTo(0.4);
    expect(mse(s)).toBeCloseTo(2.72);
  });
  it('converges', () => {
    let s = initial;
    for (let i = 0; i < 500; i++) s = advance(s);
    expect(mse(s)).toBeLessThan(1e-10);
  });
  it('steps and resets the graph', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const f = TestBed.createComponent(Playground);
    f.detectChanges();
    const step = f.nativeElement.querySelector('.studio > .row button');
    const reset = f.nativeElement.querySelector('.split button');
    step.click();
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('2.72');
    reset.click();
    f.detectChanges();
    expect(f.componentInstance.lab.state()).toEqual(initial);
  });
});
it('preserves the recorded rate when inspecting a previous step', () => {
  const lab = new Lab();
  lab.train();
  lab.edit('rate', 0.1);
  lab.train();
  lab.selected.set(0);
  expect(lab.active().rate).toBe(0.05);
  expect(lab.active().loss).toBeCloseTo(2.72);
  expect(lab.state().step).toBe(2);
});
it('resets the trace on manual changes and bounds retained history', () => {
  const lab = new Lab();
  for (let i = 0; i < 105; i++) lab.train();
  expect(lab.history().length).toBe(100);
  expect(lab.active().after.step).toBe(105);
  lab.edit('w', 2);
  expect(lab.history()).toEqual([]);
  expect(lab.state().step).toBe(0);
});
