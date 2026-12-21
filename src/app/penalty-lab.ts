import { Component, computed, signal, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Data,
  deliveries,
  methods,
  prepare,
  fitPenalty,
  validationLoss,
  fresh,
  Method,
} from '../engine/regularisation';
import { format } from '../engine/dataset';

@Component({
  selector: 'penalty-lab',
  imports: [RouterLink],
  templateUrl: './penalty-lab.html',
  styleUrl: './penalty-lab.scss',
})
export class PenaltyLab {
  source = input<Data>();
  data = computed(() => this.source() ?? deliveries);
  prepared = computed(() => prepare(this.data()));
  strength = signal(1);
  mix = signal(0.5);
  selected = signal<Method>('Lasso');
  fits = computed(() =>
    methods.map((method) => {
      const p = this.prepared(),
        fit = fitPenalty(p, method, this.strength(), this.mix());
      return { ...fit, validation: this.source() ? null : validationLoss(p, fit.weights, fresh) };
    }),
  );
  active = computed(() => this.fits().find((f) => f.method === this.selected())!);
  max = computed(() =>
    Math.max(1e-30, ...this.fits().flatMap((f) => f.weights.slice(1).map(Math.abs))),
  );
  limit = computed(() => Math.max(1, ...this.prepared().cross.slice(1).map(Math.abs)));
  abs = Math.abs;
  fmt = (v: number) =>
    Math.abs(v) < 1e-4 && v !== 0
      ? format(v)
      : Math.abs(v) >= 10000
        ? format(v)
        : String(+v.toFixed(4));
  reset() {
    this.strength.set(1);
    this.mix.set(0.5);
    this.selected.set('Lasso');
  }
}
