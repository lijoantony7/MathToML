import { Component, computed, signal, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Data } from '../engine/regularisation';
import { practice, foldsFor, search, finalExam, algorithms, Algorithm } from '../engine/tuning';
import { format } from '../engine/dataset';
@Component({
  selector: 'tuning-lab',
  imports: [RouterLink],
  templateUrl: './tuning-lab.html',
  styleUrl: './tuning-lab.scss',
})
export class TuningLab {
  source = input<Data>();
  data = computed(() => this.source() ?? practice);
  methods = algorithms;
  number = (i: number) => i + 1;
  counts = [2, 4, 5];
  k = signal(5);
  method = signal<Algorithm>('Ridge');
  round = signal(0);
  revealed = linkedSignal({ source: this.data, computation: () => false as boolean });
  locked = signal(false);
  run = computed(() => {
    try {
      const folds = foldsFor(this.data(), this.k());
      const result = search(folds, this.method());
      return {
        folds,
        result,
        winners: folds.map((_, i) =>
          result.ranked.reduce((a, b) => (b.losses[i] < a.losses[i] ? b : a)),
        ),
      };
    } catch (e) {
      return { error: (e as Error).message };
    }
  });
  final = computed(() => {
    const result = this.run().result;
    return result && this.locked() && !this.source() ? finalExam(result) : null;
  });
  fmt = (x: number) => (x === 0 ? '0' : x < 1e-4 || x >= 1e5 ? format(x) : x.toFixed(4));
  change(method: Algorithm, k: number) {
    if (this.locked()) return;
    this.method.set(method);
    this.k.set(k);
    this.revealed.set(false);
    this.round.set(0);
  }
}
