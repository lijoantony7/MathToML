import { MetricPanel } from './metric-panel';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Graph } from './graph';
import { initial } from '../engine/regression';
import {
  candidates,
  score,
  sizes,
  Size,
  training,
  validateModels,
  validation,
  testSet,
} from '../engine/holdout';

@Component({
  imports: [MetricPanel, Graph, RouterLink],
  templateUrl: './holdout.html',
  styleUrl: './holdout.scss',
})
export class Holdout {
  sizes = sizes;
  initial = initial;
  names = ['Straight line', 'Quadratic', 'Cubic'];
  size = signal<Size>(4);
  selected = signal(2);
  stage = signal<'train' | 'validate' | 'test'>('train');
  train = computed(() => training(this.size()));
  models = computed(() => candidates(this.train()));
  current = computed(() => this.models()[this.selected()]);
  checks = computed(() =>
    this.stage() === 'train' ? null : validateModels(this.models(), validation),
  );
  final = computed(() => (this.stage() === 'test' ? score(testSet, this.current().predict) : null));
  points = computed(() => [
    ...this.train(),
    ...(this.checks() ? validation : []),
    ...(this.final() ? testSet : []),
  ]);
  rows = computed(
    () =>
      this.final() ??
      this.checks()?.results[this.selected()] ??
      score(this.train(), this.current().predict),
  );
  fmt(n: number) {
    return n < 1e-20 ? '≈ 0' : n.toFixed(3);
  }
  resize(size: Size) {
    if (this.stage() === 'test' || size === this.size()) return;
    this.size.set(size);
    this.stage.set('train');
  }
  reset() {
    this.size.set(4);
    this.selected.set(2);
    this.stage.set('train');
  }
}
