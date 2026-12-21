import { it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Learn } from './lesson';
function lesson() {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const f = TestBed.createComponent(Learn);
  f.detectChanges();
  const root: HTMLElement = f.nativeElement;
  const click = (selector: string) => {
    root.querySelector<HTMLButtonElement>(selector)!.click();
    f.detectChanges();
  };
  return { root, click, f };
}
it('starts with arithmetic and maps the familiar letters before introducing training', () => {
  const { root, click } = lesson();
  expect(root.querySelector('h1')?.textContent).toContain('x changes');
  expect(root.querySelector('.formula')?.textContent).toContain('2x + 1');
  click('.controls .next');
  expect(root.textContent).toContain('mx + c');
  click('.controls .next');
  expect(root.textContent).toContain('wx + b');
  expect(root.textContent).toContain('m → w');
  expect(root.textContent).toContain('c → b');
});
it('allows skipping, revealing and hiding answers without affecting the experiment', () => {
  const { root, click, f } = lesson();
  const lab = f.componentInstance.lab;
  lab.train();
  lab.train();
  for (let i = 0; i < 8; i++) {
    const answer = root.querySelector<HTMLElement>('#answer')!;
    expect(answer.hidden).toBe(true);
    expect(root.querySelector('input,textarea')).toBeNull();
    click('aside button');
    expect(answer.hidden).toBe(false);
    expect(root.querySelector('aside button')?.getAttribute('aria-expanded')).toBe('true');
    click('aside button');
    expect(answer.hidden).toBe(true);
    if (i % 2 === 0) click('aside button');
    if (i < 7) click('.controls .next');
  }
  expect(root.textContent).toContain('2.72');
  expect(lab.history().length).toBe(2);
  click('.controls button');
  expect(root.querySelector('details')).toBeTruthy();
});
