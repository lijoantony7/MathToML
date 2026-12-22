import { WatchLearning } from './watch';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink, WatchLearning],
  templateUrl: './receipts.html',
  styleUrl: './receipts.scss',
})
export class Receipts {
  increase = (n: number) => n + 1;
  decrease = (n: number) => n - 1;
  price = signal(1);
  fee = signal(2);
  controls = [
    { label: 'Each ticket', value: this.price, min: 1, max: 4 },
    { label: 'One booking fee', value: this.fee, min: 0, max: 4 },
  ];
  receipts = computed(() =>
    [
      { count: 1, paid: 3 },
      { count: 4, paid: 9 },
    ].map(({ count, paid }) => {
      const guess = count * this.price() + this.fee();
      const error = guess - paid;
      return {
        count,
        paid,
        guess,
        error,
        gap:
          error === 0
            ? 'Exact match'
            : '£' + Math.abs(error) + (error > 0 ? ' too high' : ' too low'),
      };
    }),
  );
  matched = computed(() => this.receipts().every((r) => r.error === 0));
  hint = signal(false);
  maths = signal(false);

  reset() {
    this.price.set(1);
    this.fee.set(2);
    this.hint.set(false);
    this.maths.set(false);
  }
}
