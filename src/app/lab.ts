import { MultipleSession } from './multiple-session';
import { PolynomialSession } from './polynomial-session';
import { Dataset, points, presets, validate, rateLimit } from '../engine/dataset';
import { computed, Injectable, signal } from '@angular/core';
import { initial, trace, State } from '../engine/regression';
@Injectable({ providedIn: 'root' })
export class Lab {
  readonly multiple = signal(false);
  readonly multi = new MultipleSession();
  readonly dataset = signal<Dataset>(points);
  readonly poly = new PolynomialSession(this.dataset);
  readonly name = signal(presets[0].name);
  readonly limit = computed(() => rateLimit(this.dataset()));
  readonly sample = computed(() => this.dataset()[Math.min(3, this.dataset().length - 1)]);
  apply(data: Dataset, name: string) {
    validate(data);
    this.dataset.set(data.map(({ x, y }) => ({ x, y })));
    this.name.set(name);
    this.poly.reset();
    this.reset();
  }
  readonly start = signal(initial);
  readonly history = signal<ReturnType<typeof trace>[]>([]);
  readonly rate = signal(0.05);
  readonly state = computed(() => this.history().at(-1)?.after ?? this.start());
  readonly selected = signal(0);
  readonly line = signal(4);
  readonly active = computed(
    () => this.history()[this.selected()] ?? trace(this.state(), this.rate(), this.dataset()),
  );
  readonly answer = signal<number | null>(null);
  reset(start: State = initial) {
    this.start.set(start);
    this.history.set([]);
    this.selected.set(0);
    this.line.set(4);
    this.rate.set(Math.min(0.05, this.limit()));
  }
  edit(key: 'b' | 'w' | 'rate', value: number) {
    if (key === 'rate') {
      this.rate.set(Math.min(this.limit(), Math.max(value, this.limit() / 1000)));
      return;
    }
    const rate = this.rate();
    this.reset({ ...this.state(), [key]: value, step: 0 });
    this.rate.set(rate);
  }
  train() {
    const next = trace(this.state(), this.rate(), this.dataset());
    this.history.update((rows) => [...rows.slice(-99), next]);
    this.selected.set(this.history().length - 1);
    this.line.set(4);
  }
  example() {
    this.multiple.set(false);
    this.poly.choose(0);
    this.apply(points, presets[0].name);
    this.train();
  }
}
