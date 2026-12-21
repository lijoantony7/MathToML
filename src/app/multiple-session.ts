import { signal, computed } from '@angular/core';
import { delivery, parseMultiple, multipleStep } from '../engine/multiple';
import { Mode, modes, scaled, transform, convert, trainingCurves } from '../engine/scaling';
export class MultipleSession {
  readonly modes = modes;
  readonly mode = signal<Mode>('Original');
  readonly basis = computed(() => transform(this.raw(), this.mode()));
  readonly data = computed(() => scaled(this.raw(), this.basis()));
  readonly expanded = signal(false);
  readonly steps = signal(20);
  // Reuse each trajectory while the learner scrubs through the steps.
  private curves = computed(() => trainingCurves(this.raw(), 100));
  readonly comparison = computed(() =>
    this.curves().map((c) => ({ ...c, loss: c.losses[this.steps()] })),
  );
  choose(mode: Mode) {
    if (mode === this.mode()) return;
    const next = transform(this.raw(), mode);
    const edits = this.edits().map((w) => convert(w, this.basis(), next));
    if (edits.some((row) => row.some((w) => !Number.isFinite(w) || Math.abs(w) > 1e60))) {
      this.warning.set('Weights outside the supported range. Choose Best fit before switching.');
      return;
    }
    this.warning.set('');
    this.mode.set(mode);
    this.edits.set(edits);
  }
  readonly warning = signal('');

  readonly labels = ['b', 'w₁', 'w₂', 'w₃', 'w₄', 'w₅', 'w₆'];
  readonly raw = signal(parseMultiple(delivery));
  readonly draft = signal(delivery);
  readonly error = signal('');
  readonly selected = signal(0);
  readonly terms = computed(() => this.data().terms);
  readonly edits = signal<number[][]>([]);
  readonly model = computed(() => ({
    ...multipleStep(this.data(), this.edits().at(-1) ?? this.data().coeff),
    basisInfo: this.basis(),
    original: this.raw().rows,
  }));
  load(text: string) {
    this.draft.set(text);
    try {
      this.raw.set(parseMultiple(text));
      this.mode.set('Original');
      this.warning.set('');
      this.selected.set(0);
      this.reset();
      this.error.set('');
    } catch (e) {
      this.error.set((e as Error).message);
    }
  }
  reset() {
    this.warning.set('');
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
