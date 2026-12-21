import { MetricPanel } from './metric-panel';
import { MultipleView } from './multiple-view';
import { PolynomialView } from './polynomial-view';
import { DatasetManager } from './dataset-manager';
import { format } from '../engine/dataset';
import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Graph } from './graph';
import { Lab } from './lab';
import { mse } from '../engine/regression';
@Component({
  styles: [
    `
      .switch {
        margin: 16px 0;
        gap: 6px;
      }
      .switch button[aria-pressed='true'] {
        color: #10292a;
        background: #d5fa83;
      }
      .switch button {
        padding: 10px 12px;
      }
      .switch small {
        color: #bfced6;
      }
      .metric {
        font: 600 28px monospace;
        color: #64e4cc;
      }
    `,
  ],
  imports: [
    MetricPanel,
    MultipleView,
    PolynomialView,
    DatasetManager,
    Graph,
    RouterLink,
    DecimalPipe,
  ],
  template: ` @let s = lab.state();
    <main class="dark studio">
      <div class="row">
        <h1>
          {{
            lab.multiple()
              ? 'Multiple linear regression'
              : degree()
                ? 'Polynomial regression'
                : 'Simple linear regression'
          }}
        </h1>
        @if (!lab.multiple() && !degree()) {
          <button (click)="lab.train()">Train one step</button>
          <a
            class="btn"
            routerLink="/debugger"
            (click)="lab.selected.set(lab.history().length - 1); lab.line.set(4)"
            >{{ s.step ? 'Inspect step ' + s.step : 'Preview step 1' }} →</a
          >
        }
      </div>
      @if (!lab.multiple()) {
        <dataset-manager />
      }
      <div class="row switch" role="group" aria-label="Regression mode">
        <small>MODEL</small>
        <button
          [attr.aria-pressed]="!lab.multiple() && degree() === 0"
          (click)="lab.multiple.set(false); lab.poly.choose(0)"
        >
          Train line
        </button>
        @for (d of degrees; track d) {
          <button
            [attr.aria-pressed]="!lab.multiple() && degree() === d"
            (click)="lab.multiple.set(false); lab.poly.choose(d)"
          >
            Degree {{ d }}
          </button>
        }
        <button [attr.aria-pressed]="lab.multiple()" (click)="lab.multiple.set(true)">
          Multiple inputs
        </button>
        <a class="teal" routerLink="/learn/testing">Train and test →</a>
      </div>
      @if (lab.multiple()) {
        <multiple-view />
      } @else if (degree()) {
        <polynomial-view />
      } @else {
        <section class="split">
          <article class="panel">
            <div class="row">
              <small>MODEL FIT</small><span>● Actual</span><span class="teal">━ Prediction</span
              ><span class="gold">┊ Error</span>
            </div>
            <lab-graph [data]="lab.dataset()" [state]="s" />
            <p aria-live="polite">
              Step {{ s.step }} · MSE {{ fmt(loss(s, lab.dataset())) }} · Prediction at x =
              {{ fmt(lab.sample().x) }} is
              {{ fmt(s.w * lab.sample().x + s.b) }}
            </p>
          </article>
          <article class="panel">
            <small>PARAMETERS</small>
            <h2 class="teal">
              ŷ = {{ s.w | number: '1.0-4' }}x {{ s.b < 0 ? '−' : '+' }}
              {{ abs(s.b) | number: '1.0-4' }}
            </h2>
            @for (ctrl of controls; track ctrl.key) {
              @let v = ctrl.key === 'rate' ? lab.rate() : s[ctrl.key];
              <label
                >{{ ctrl.name }} <output>{{ fmt(v) }}</output>
                <input
                  type="range"
                  [min]="ctrl.key === 'rate' ? lab.limit() / 1000 : min(ctrl.low, v)"
                  [max]="ctrl.key === 'rate' ? lab.limit() : max(ctrl.high, v)"
                  step="any"
                  [value]="v"
                  (input)="lab.edit(ctrl.key, +slider.value)"
                  #slider
              /></label>
            }
            <p class="note">
              Moving weight or bias starts a new history. The rate limit adjusts to your data. Rate
              changes apply to future steps.
            </p>
            <button (click)="lab.reset()">Reset experiment</button>
          </article>
        </section>
        <metric-panel [rows]="observations()" />
        <section class="panel history">
          <small>TRAINING HISTORY / LAST 100 UPDATES</small>
          <table>
            <thead>
              <tr>
                <th>Step</th>
                <th>Weight</th>
                <th>Bias</th>
                <th>MSE</th>
                <th>Rate</th>
              </tr>
            </thead>
            <tbody>
              @for (h of lab.history().slice().reverse(); track h.after.step) {
                <tr>
                  <td>
                    <a
                      routerLink="/debugger"
                      (click)="lab.selected.set(lab.history().length - 1 - $index); lab.line.set(4)"
                      >{{ h.after.step }} ↗</a
                    >
                  </td>
                  <td>{{ h.after.w | number: '1.0-4' }}</td>
                  <td>{{ h.after.b | number: '1.0-4' }}</td>
                  <td>{{ h.loss | number: '1.0-5' }}</td>
                  <td>{{ fmt(h.rate) }}</td>
                </tr>
              }
              <tr>
                <td>Start</td>
                <td>{{ lab.start().w | number: '1.0-4' }}</td>
                <td>{{ lab.start().b | number: '1.0-4' }}</td>
                <td>{{ loss(lab.start(), lab.dataset()) | number: '1.0-5' }}</td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        </section>
      }
    </main>`,
})
export class Playground {
  lab = inject(Lab);
  observations = computed(() => {
    const { w, b } = this.lab.state();
    return this.lab.dataset().map(({ x, y }) => ({ y, prediction: w * x + b }));
  });
  readonly degrees = [1, 2, 3] as const;
  readonly degree = this.lab.poly.degree;
  loss = mse;
  fmt = format;
  min = Math.min;
  max = Math.max;
  abs = Math.abs;
  controls = [
    { key: 'w', name: 'Weight w', low: -3, high: 4 },
    { key: 'b', name: 'Bias b', low: -5, high: 5 },
    { key: 'rate', name: 'Learning rate', low: 0.001, high: 0.14 },
  ] as const;
}
