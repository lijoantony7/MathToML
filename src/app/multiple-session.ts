import { signal, computed } from '@angular/core';
import { delivery, parseMultiple, multipleStep } from '../engine/multiple';
export class MultipleSession {
  readonly labels = ['b', 'w₁', 'w₂', 'w₃', 'w₄', 'w₅', 'w₆'];
  readonly data = signal(parseMultiple(delivery));
  readonly draft = signal(delivery);
  readonly error = signal('');
  readonly selected = signal(0);
  readonly terms = computed(() => this.data().terms);
  readonly edits = signal<number[][]>([]);
  readonly model = computed(() =>
    multipleStep(this.data(), this.edits().at(-1) ?? this.data().coeff),
  );
  load(text: string) {
    this.draft.set(text);
    try {
      this.data.set(parseMultiple(text));
      this.selected.set(0);
      this.reset();
      this.error.set('');
    } catch (e) {
      this.error.set((e as Error).message);
    }
  }
  reset() {
    this.edits.set([]);
  }
  save(weights: number[]) {
    this.edits.update((h) => [...h.slice(-99), weights]);
  }
  train() {
    this.save(this.model().after);
  }
  zero() {
    this.save(this.terms().map(() => 0));
  }
  undo() {
    this.edits.update((h) => h.slice(0, -1));
  }
  change(j: number, v: number) {
    if (Number.isFinite(v) && Math.abs(v) <= 1e30)
      this.save(this.model().weights.map((w, i) => (i === j ? v : w)));
  }
}
