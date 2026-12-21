import { computed, Injectable, signal } from '@angular/core';
import { initial, trace, State } from '../engine/regression';
@Injectable({ providedIn: 'root' })
export class Lab {
  readonly start = signal(initial);
  readonly history = signal<ReturnType<typeof trace>[]>([]);
  readonly rate = signal(0.05);
  readonly state = computed(() => this.history().at(-1)?.after ?? this.start());
  readonly selected = signal(0);
  readonly line = signal(4);
  readonly active = computed(
    () => this.history()[this.selected()] ?? trace(this.state(), this.rate()),
  );
  readonly answer = signal<number | null>(null);
  reset(start: State = initial) {
    this.start.set(start);
    this.history.set([]);
    this.selected.set(0);
    this.line.set(4);
    this.rate.set(0.05);
  }
  edit(key: 'b' | 'w' | 'rate', value: number) {
    if (key === 'rate') {
      this.rate.set(value);
      return;
    }
    const rate = this.rate();
    this.reset({ ...this.state(), [key]: value, step: 0 });
    this.rate.set(rate);
  }
  train() {
    const next = trace(this.state(), this.rate());
    this.history.update((rows) => [...rows.slice(-99), next]);
    this.selected.set(this.history().length - 1);
    this.line.set(4);
  }
  example() {
    this.reset();
    this.train();
  }
}
