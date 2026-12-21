import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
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
    const f = TestBed.createComponent(App);
    f.detectChanges();
    const [step, reset] = f.nativeElement.querySelectorAll('button');
    step.click();
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('2.72');
    reset.click();
    f.detectChanges();
    expect(f.componentInstance.state()).toEqual(initial);
  });
});
