import { expect, it, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { stories } from './catalog';
import { definitions } from './glossary';
import { StoryPage } from './course';
import { key, restore, Progress } from './progress';
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.removeItem(key);
});
it('has ten starting stories and six practice routes with working optional labs', () => {
  expect(stories.filter((s) => !s.lab)).toHaveLength(10);
  expect(stories.filter((s) => s.lab)).toHaveLength(6);
  expect(new Set(stories.map((s) => s.id)).size).toBe(16);
  for (const s of stories) {
    expect(routes.some((r) => r.path === 'learn/story/' + s.id)).toBe(true);
    if (s.lab) expect(routes.some((r) => '/' + r.path === s.lab)).toBe(true);
    for (const term of s.terms) expect(definitions[term]).toBeTruthy();
  }
});
it.each(stories)('provides matching activity resources across the range for $id', (s) => {
  const a = s.activity;
  expect(a.start).toBeGreaterThanOrEqual(a.min);
  expect(a.start).toBeLessThanOrEqual(a.max);
  for (let n = a.min; n <= a.max; n++) {
    for (const value of [a.result(n), a.explanation(n), s.math(n), s.python(n)]) {
      expect(value.length).toBeGreaterThan(0);
      expect(value).not.toMatch(/NaN|undefined|Infinity/);
    }
  }
});
it('preserves ticket count across depth changes and allows skipping guesses', async () => {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const harness = await RouterTestingHarness.create();
  const page = await harness.navigateByUrl('/learn/story/tickets', StoryPage);
  const root = harness.routeNativeElement!;
  const click = (selector: string) => {
    root.querySelector<HTMLButtonElement>(selector)!.click();
    harness.detectChanges();
  };
  expect(root.textContent).not.toContain(page.story.answer);
  click('.primary');
  click('.counter button:last-child');
  expect(root.textContent).toContain('£9');
  click('.depth button:nth-child(2)');
  expect(root.textContent).toContain('£2 × 4');
  click('.depth button:last-child');
  expect(root.textContent).toContain('tickets = 4');
  click('.depth button:first-child');
  expect(root.querySelector('pre')).toBeNull();
  expect(page.value()).toBe(4);
  expect(restore(localStorage.getItem(key)).places['tickets'].value).toBe(4);
});
it('restores only recognised steps and values and rejects damaged storage', () => {
  expect(restore('not json').places).toEqual({});
  const state = restore(
    JSON.stringify({
      last: 'ai',
      places: {
        ai: { step: 1, value: 2, done: false },
        graph: { step: 1, value: 99 },
        unknown: { step: 0, value: 1 },
      },
    }),
  );
  expect(Object.keys(state.places)).toEqual(['ai']);
  expect(state.last).toBe('ai');
});
it('saves progress once, resumes an unfinished lesson and clears only its own data', () => {
  const progress = new Progress();
  progress.save('ai', 2, 4, true);
  progress.save('ai', 0, 3);
  progress.save('tickets', 1, 5);
  const reload = new Progress();
  expect(reload.count()).toBe(1);
  expect(reload.resume()?.id).toBe('tickets');
  reload.clear();
  expect(new Progress().count()).toBe(0);
  expect(localStorage.getItem(key)).toBeNull();
});
it('continues in memory when saving fails', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('Storage disabled');
  });
  const p = new Progress();
  p.save('ai', 2, 3, true);
  expect(p.temporary()).toBe(true);
  expect(p.count()).toBe(1);
});
