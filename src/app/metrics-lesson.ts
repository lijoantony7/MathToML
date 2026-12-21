import { Component, computed, signal, afterNextRender, Injector, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { arithmetic, measures, metrics } from '../engine/metrics';
const actual = [10, 15, 20, 25, 30];
@Component({
  imports: [RouterLink],
  templateUrl: './metrics-lesson.html',
  styleUrl: './metrics-lesson.scss',
})
export class MetricsLesson {
  private injector = inject(Injector);
  revealed = signal(false);
  delay = signal(10);
  selected = signal(0);
  measures = measures;
  measure = computed(() => measures[this.selected()]);

  fmt = (n: number) => String(+n.toFixed(3));
  rows = computed(() =>
    actual.map((y, i) => ({ y, a: y + (i % 2 ? -3 : 3), b: i === 4 ? y - this.delay() : y })),
  );
  scores = computed(() =>
    ['a', 'b'].map((name, i) => {
      const rows = this.rows().map((r) => ({ y: r.y, prediction: i ? r.b : r.a }));
      const s = metrics(rows);
      const errors = rows.map((r) => Math.abs(r.prediction - r.y));
      const key = this.measure().key;
      const expansion =
        key === 'mae' || key === 'mse'
          ? '(' + errors.map((e) => (key === 'mae' ? String(e) : e + '²')).join(' + ') + ') ÷ 5 = '
          : '';
      return { name: name.toUpperCase(), s, work: expansion + arithmetic(s, key, this.fmt) };
    }),
  );
  outcome = computed(() => {
    const key = this.measure().key;
    const [a, b] = this.scores().map((v) => v.s[key]!);
    if (Math.abs(a - b) < 1e-12) return 'Both models tie';
    return ((key === 'r2' ? a > b : a < b) ? 'Model A' : 'Model B') + ' wins';
  });
  reveal(el: HTMLElement) {
    this.revealed.set(true);
    afterNextRender(() => el.scrollIntoView?.({ block: 'start' }), { injector: this.injector });
  }
  reset(el: HTMLElement) {
    this.delay.set(10);
    this.selected.set(0);
    this.revealed.set(false);
    afterNextRender(() => el.scrollIntoView?.({ block: 'start' }), { injector: this.injector });
  }
}
