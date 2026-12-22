import { TestBed } from '@angular/core/testing';
import { it, expect, vi } from 'vitest';
import { learningPath } from '../../engine/cinema';
import { WatchLearning } from './watch';
it('improves both receipts together from every allowed starting pair', () => {
  for (let price = 1; price <= 4; price++)
    for (let fee = 0; fee <= 4; fee++) {
      const path = learningPath(price, fee);
      expect(path.every((f) => f.loss <= f.previousLoss)).toBe(true);
      expect(path.at(-1)!.e.every((e) => Math.abs(e) < 0.005)).toBe(true);
      expect(path.length === 1).toBe(price === 2 && fee === 1);
    }
});
it('shows why the small receipt can get worse as total loss falls', () => {
  const [first, second] = learningPath(1, 2);
  expect(first.previousLoss).toBe(4.5);
  expect(second.e[0]).toBeCloseTo(0.75);
  expect(second.e[1]).toBeCloseTo(-0.45);
  expect(second.previousLoss).toBeCloseTo(0.3825);
});
it('pauses, seeks, reaches the end, replays and clears timers', () => {
  vi.useFakeTimers();
  try {
    const fixture = TestBed.createComponent(WatchLearning);
    fixture.componentRef.setInput('price', 2);
    fixture.componentRef.setInput('fee', 1);
    fixture.detectChanges();
    const w = fixture.componentInstance;
    expect(w.last()).toBe(0);
    w.demo.set(true);
    w.play();
    expect(w.position()).toBe(1);
    w.pause();
    vi.advanceTimersByTime(3000);
    expect(w.position()).toBe(1);
    w.seek(4);
    w.play();
    vi.advanceTimersByTime(60000);
    expect(w.position()).toBe(w.last());
    expect(w.running()).toBe(false);
    w.play();
    expect(w.position()).toBe(1);
    w.reset();
    expect(w.last()).toBe(0);
    w.demo.set(true);
    w.play();
    fixture.destroy();
    vi.advanceTimersByTime(4000);
    expect(w.position()).toBe(1);
  } finally {
    vi.useRealTimers();
  }
});
