import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lab } from './lab';
import { points } from '../engine/regression';
@Component({
  imports: [RouterLink],
  template: ` @let h = lab.active(); @let i = lab.line();
    <main class="dark studio">
      <div class="row">
        <h1>{{ lab.history().length ? 'Inspect' : 'Preview' }} step {{ h.after.step }}</h1>
        <button [disabled]="i === 0" (click)="lab.line.set(i - 1)">Previous line</button>
        <button [disabled]="i === 5" (click)="lab.line.set(i + 1)">Next line</button>
        <a class="btn" routerLink="/playground">Back to graph</a>
      </div>
      <section class="split debug">
        <article class="panel editor">
          <div class="row"><b>regression.py</b><small>NUMPY / TRACE</small></div>
          @for (code of lines; track code) {
            <button [attr.aria-pressed]="i === $index" (click)="lab.line.set($index)">
              {{ $index + 1 }} {{ code }}
            </button>
          }
        </article>
        <article class="panel" aria-live="polite">
          <small>LINE {{ i + 1 }} / RATE {{ fmt(h.rate) }}</small>
          <h2>{{ details()[i][0] }}</h2>
          <code>{{ details()[i][1] }}</code>
          <p>{{ details()[i][2] }}</p>
        </article>
        <article class="panel scroll">
          <small>GRADIENT INPUTS / BEFORE STEP {{ h.after.step }}</small>
          <table>
            <tbody>
              @for (r of rows(); track r.name) {
                <tr>
                  <th>{{ r.name }}</th>
                  @for (v of r.values; track $index) {
                    <td>{{ fmt(v) }}</td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </article>
        <article class="panel">
          <small>WATCH / FULL STEP {{ h.after.step }}</small>
          <table>
            <thead>
              <tr>
                <th>Variable</th>
                <th>Before</th>
                <th>After</th>
              </tr>
            </thead>
            <tbody>
              @for (r of watch(); track r.name) {
                <tr>
                  <th>{{ r.name }}</th>
                  <td>{{ fmt(r.from) }}</td>
                  <td class="teal">{{ fmt(r.to) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </article>
      </section>
      <p class="note">
        Illustrative Python trace from the TypeScript engine. Values are rounded for display.
        {{
          lab.history().length
            ? 'Select another step in the graph history.'
            : 'Previewing an update does not train the model.'
        }}
      </p>
    </main>`,
})
export class DebuggerView {
  lab = inject(Lab);
  lines = [
    'pred = w * x + b',
    'err = pred - y',
    'dw = 2 * np.mean(err * x)',
    'db = 2 * np.mean(err)',
    'w = w - rate * dw',
    'b = b - rate * db',
  ];
  fmt = (n: number) =>
    n !== 0 && Math.abs(n) < 0.0001 ? n.toExponential(2) : String(+n.toFixed(5));
  rows = computed(() => {
    const h = this.lab.active();
    return [
      { name: 'x', values: points.map((p) => p.x) },
      { name: 'Actual', values: points.map((p) => p.y) },
      { name: 'Error', values: h.e },
      { name: 'Error × x', values: h.products },
    ];
  });
  watch = computed(() => {
    const h = this.lab.active();
    return [
      { name: 'w', from: h.before.w, to: h.after.w },
      { name: 'b', from: h.before.b, to: h.after.b },
      { name: 'MSE', from: h.previousLoss, to: h.loss },
    ];
  });
  details = computed(() => {
    const { before: s, after: a, rate, e, products, dw, db } = this.lab.active(),
      f = this.fmt;
    const grad = (v: number[], g: number) =>
      '2 × (' + f(v.reduce((x, y) => x + y, 0)) + ' / ' + v.length + ') = ' + f(g);
    const update = (v: number, g: number, n: number) =>
      f(v) + ' − ' + f(rate) + ' × (' + f(g) + ') = ' + f(n);
    const explain = (g: number) =>
      g === 0
        ? 'The gradient is zero. This parameter stays unchanged.'
        : g < 0
          ? 'Subtracting a negative gradient increases this parameter.'
          : 'Subtracting a positive gradient decreases this parameter.';
    return [
      [
        'Predict at x = 3',
        f(s.w) + ' × 3 + (' + f(s.b) + ') = ' + f(3 * s.w + s.b),
        'Use the starting weight and bias for all five points.',
      ],
      [
        'Find the signed error',
        f(3 * s.w + s.b) + ' − 6 = ' + f(e[3]),
        'At x = 3 the actual value is 6. A negative error means the prediction is too low.',
      ],
      [
        'Weight gradient',
        grad(products, dw),
        'Multiply each error by its input, then double the average.',
      ],
      [
        'Bias gradient',
        grad(e, db),
        'Double the average error. Bias shifts every prediction equally.',
      ],
      ['Update the weight', update(s.w, dw, a.w), explain(dw) + ' Weight controls the slope.'],
      [
        'Update the bias',
        update(s.b, db, a.b),
        explain(db) + ' Both gradients use the starting predictions.',
      ],
    ];
  });
}
