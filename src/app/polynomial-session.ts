import { computed, signal, Signal } from '@angular/core';
import { Dataset } from '../engine/dataset';
import {
  Degree,
  fit,
  coefficients,
  polynomialStep,
  variable,
  labels,
  powers,
} from '../engine/polynomial';
export class PolynomialSession {
  constructor(private data: Signal<Dataset>) {}
  readonly degree = signal<Degree | 0>(0);
  readonly selected = signal(0);
  readonly showLine = signal(true);
  readonly edits = signal<number[][]>([]);
  readonly labels = labels;
  readonly names = ['', 'Linear', 'Quadratic', 'Cubic'];
  readonly baseline = computed(() => fit(this.data(), 1));
  readonly basis = computed(() => {
    const d = this.degree();
    return d ? coefficients(this.data(), d) : null;
  });
  readonly model = computed(() => {
    const b = this.basis();
    if (!b) return null;
    return polynomialStep(this.data(), b, this.edits().at(-1) ?? b.coeff);
  });
  readonly terms = computed(() =>
    powers.slice(0, this.degree() + 1).map((t) => (this.basis()?.scaled ? t.replace('x', 'z') : t)),
  );
  readonly ranges = computed(() => {
    const b = this.basis();
    if (!b) return [];
    const maxX = Math.max(...this.data().map((p) => Math.abs(variable(p.x, b)))) || 1;
    const maxY = Math.max(...this.data().map((p) => Math.abs(p.y))) || 1;
    return b.coeff.map((w, i) =>
      Math.min(1e30, Math.max(Math.abs(w) * 2, (2 * maxY) / Math.max(1e-24, maxX ** i))),
    );
  });
  choose(d: Degree | 0) {
    if (d === this.degree()) return;
    this.degree.set(d);
    this.reset();
  }
  reset() {
    this.edits.set([]);
    this.selected.set(0);
  }
  change(i: number, v: number) {
    const m = this.model();
    if (!m || !Number.isFinite(v) || Math.abs(v) > 1e60) return;
    const next = m.weights.slice();
    next[i] = v;
    this.edits.set([next]);
  }
  zero() {
    const m = this.model();
    if (m) this.edits.set([m.weights.map(() => 0)]);
  }
  train() {
    const m = this.model();
    if (m) this.edits.update((h) => [...h.slice(-99), m.after]);
  }
  undo() {
    this.edits.update((h) => h.slice(0, -1));
  }
}
