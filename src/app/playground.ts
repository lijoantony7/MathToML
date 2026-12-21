import { Degree, fit } from '../engine/polynomial';
import { DatasetManager } from './dataset-manager';
import { format } from '../engine/dataset';
import { Component, inject, computed, signal } from '@angular/core';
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
  imports: [DatasetManager, Graph, RouterLink, DecimalPipe],
  template: ` @let s = lab.state();
    <main class="dark studio">
      <div class="row">
        <h1>{{ degree() ? 'Polynomial regression' : 'Simple linear regression' }}</h1>
        @if (!degree()) {
          <button (click)="lab.train()">Train one step</button>
          <a
            class="btn"
            routerLink="/debugger"
            (click)="lab.selected.set(lab.history().length - 1); lab.line.set(4)"
            >{{ s.step ? 'Inspect step ' + s.step : 'Preview step 1' }} →</a
          >
        }
      </div>
      <dataset-manager />
      <div class="row switch" role="group" aria-label="Regression mode">
        <small>MODEL</small>
        <button [attr.aria-pressed]="degree() === 0" (click)="degree.set(0)">Train line</button>
        @for (d of degrees; track d) {
          <button [attr.aria-pressed]="degree() === d" (click)="degree.set(d)">
            Degree {{ d }}
          </button>
        }
      </div>
      @if (degree()) {
        <section class="split">
          @if (preview(); as model) {
            <article class="panel">
              <div class="row">
                <small>LEAST SQUARES</small><span>● Actual</span
                ><span class="teal">━ Fitted model</span><span class="gold">┊ Error</span>
              </div>
              <lab-graph [data]="lab.dataset()" [state]="s" [curve]="model.predict" />
            </article>
          } @else {
            <article class="panel" role="alert">
              Choose a lower degree or provide at least {{ degree() + 1 }} distinct, well-separated
              x values.
            </article>
          }
          <article class="panel" aria-live="polite">
            <small>DEGREE {{ degree() }} / FIT PREVIEW</small>
            <h2>{{ names[degree()] }}</h2>
            @if (preview(); as model) {
              <p>Training MSE</p>
              <div class="metric">
                {{ model.loss > 0 && model.loss < 1e-12 ? '≈ 0' : fmt(model.loss) }}
              </div>
              <p>{{ hints[degree()] }}</p>
            }
            <p class="note">
              Try Manage data → Quadratic curve. Changing degree fits the same points instantly.
              Return to Train line to resume your saved steps.
            </p>
          </article>
        </section>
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
  readonly degrees = [1, 2, 3] as const;
  readonly degree = signal<0 | Degree>(0);
  readonly names = ['', 'Linear', 'Quadratic', 'Cubic'];
  readonly hints = [
    '',
    'The model fits a straight line.',
    'Adding x² allows one bend.',
    'Adding x³ allows the curve to change direction twice.',
  ];
  readonly preview = computed(() => {
    const d = this.degree();
    return d ? fit(this.lab.dataset(), d) : null;
  });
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
