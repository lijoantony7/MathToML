import { afterEach, it, expect, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Feedback, FeedbackBox } from './feedback';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { StoryPage } from './course/course';
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});
it('only counts story opens and finishes while opted in', async () => {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const service = TestBed.inject(Feedback);
  const send = vi.spyOn(service, 'send').mockResolvedValue(true);
  const harness = await RouterTestingHarness.create();
  (await harness.navigateByUrl('/learn/story/ai', StoryPage)).finish();
  expect(send).not.toHaveBeenCalled();
  service.enabled.set(true);
  const story = await harness.navigateByUrl('/learn/story/data', StoryPage);
  story.finish();
  service.enabled.set(false);
  await harness.navigateByUrl('/learn/story/model', StoryPage);
  expect(send.mock.calls).toEqual([
    [{ kind: 'open', page: 'data' }],
    [{ kind: 'finish', page: 'data' }],
  ]);
});
it('sends only structured choices, handles a static fallback and allows retry', async () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response('<html>'))
    .mockResolvedValueOnce(Response.json({ saved: true }));
  vi.stubGlobal('fetch', fetcher);
  const component = TestBed.createComponent(FeedbackBox);
  component.detectChanges();
  const box = component.componentInstance;
  const form = component.nativeElement.querySelector('form');
  form.querySelector('input').click();
  await Promise.all([box.submit(form), box.submit(form)]);
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(box.status()).toBe('error');
  await box.submit(form);
  expect(box.status()).toBe('done');
  const args = fetcher.mock.calls[0][1];
  expect(args.credentials).toBe('omit');
  expect(args.referrerPolicy).toBe('no-referrer');
  expect(JSON.parse(args.body)).toEqual({
    kind: 'feedback',
    page: 'home',
    clarity: 'clear',
    obstacle: 'skip',
  });
});
it('lets a learner finish without opening feedback or sending counts', async () => {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const feedback = TestBed.inject(Feedback);
  const send = vi.spyOn(feedback, 'send').mockResolvedValue(true);
  const open = vi.spyOn(feedback.requestDialog, 'next');
  const harness = await RouterTestingHarness.create();
  const story = await harness.navigateByUrl('/learn/story/ai', StoryPage);
  expect(harness.routeNativeElement?.querySelector('.lesson-review')).toBeNull();
  story.step.set(2);
  harness.detectChanges();
  expect(harness.routeNativeElement?.querySelector('.lesson-review button')).toBeTruthy();
  story.finish();
  expect(story.progress.state().places['ai'].done).toBe(true);
  expect(open).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
});
it('offers public issues on GitHub Pages without posting or collecting counts', async () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const service = TestBed.inject(Feedback);
  Object.defineProperty(service, 'pages', { value: true });
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  const component = TestBed.createComponent(FeedbackBox);
  component.detectChanges();
  const root: HTMLElement = component.nativeElement;
  expect(root.querySelector('form, input')).toBeNull();
  expect(root.querySelector('dialog a')?.getAttribute('href')).toBe(
    'https://github.com/lijoantony7/MathToML/issues/new',
  );
  expect(await service.send({ kind: 'open', page: 'ai' })).toBe(false);
  expect(fetcher).not.toHaveBeenCalled();
});
