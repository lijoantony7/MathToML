import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expect, it } from 'vitest';
import { Receipts } from './receipts';
it('distinguishes a single matching receipt from a rule that matches both', () => {
  const game = new Receipts();
  expect(game.receipts().map((r) => r.gap)).toEqual(['Exact match', '£3 too low']);
  const solutions = [];
  for (let price = 1; price <= 4; price++)
    for (let fee = 0; fee <= 4; fee++) {
      game.price.set(price);
      game.fee.set(fee);
      expect(game.receipts().map((r) => r.error)).toEqual([price + fee - 3, 4 * price + fee - 9]);
      if (game.matched()) solutions.push([price, fee]);
    }
  expect(solutions).toEqual([[2, 1]]);
});
it('keeps the formula optional, updates the signed error and resets the activity', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Receipts);
  const root: HTMLElement = fixture.nativeElement;
  const press = (selector: string) => {
    root.querySelector<HTMLButtonElement>(selector)!.click();
    fixture.detectChanges();
  };
  fixture.detectChanges();
  expect(root.textContent).not.toContain('weight');
  expect(root.querySelector<HTMLButtonElement>('.adjust button')!.disabled).toBe(true);
  press('.math');
  expect(root.textContent).toContain('−£3');
  press('.adjust button:last-child');
  expect(root.textContent).toContain('£1 too high');
  press('[aria-label="Decrease one booking fee"]');
  expect(root.querySelector('.success')).toBeTruthy();
  expect(root.querySelectorAll('.match')).toHaveLength(2);
  press('.help button');
  expect(root.querySelector('#explain')?.textContent).toContain('three extra tickets');
  press('.reset');
  expect(root.querySelector('.success')).toBeNull();
  expect(root.textContent).not.toContain('weight');
  expect(root.querySelector('#explain')?.textContent?.trim()).toBe('');
});
