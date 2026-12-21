import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Graph } from './graph';
import { Lab } from './lab';
import { mse } from '../engine/regression';
@Component({
  imports: [Graph, RouterLink, DecimalPipe],
  template: ` @let s = lab.state();
    <main class="dark studio">
      <div class="row">
        <h1>Simple linear regression</h1>
        <button (click)="lab.train()">Train one step</button>
        <a
          class="btn"
          routerLink="/debugger"
          (click)="lab.selected.set(lab.history().length - 1); lab.line.set(4)"
          >{{ s.step ? 'Inspect step ' + s.step : 'Preview step 1' }} →</a
        >
      </div>
      <section class="split">
        <article class="panel">
          <div class="row">
            <small>MODEL FIT</small><span>● Actual</span><span class="teal">━ Prediction</span
            ><span class="gold">┊ Error</span>
          </div>
          <lab-graph [state]="s" />
          <p aria-live="polite">
            Step {{ s.step }} · MSE {{ loss(s) | number: '1.0-6' }} · Prediction at x = 3 is
            {{ s.w * 3 + s.b | number: '1.0-4' }}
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
              >{{ ctrl.name }} <output>{{ v | number: '1.0-4' }}</output>
              <input
                type="range"
                [min]="min(ctrl.low, v)"
                [max]="max(ctrl.high, v)"
                step="any"
                [value]="v"
                (input)="lab.edit(ctrl.key, +slider.value)"
                #slider
            /></label>
          }
          <p class="note">
            Moving weight or bias starts a new history. Rate changes apply to future steps.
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
                <td>{{ h.rate | number: '1.0-4' }}</td>
              </tr>
            }
            <tr>
              <td>Start</td>
              <td>{{ lab.start().w | number: '1.0-4' }}</td>
              <td>{{ lab.start().b | number: '1.0-4' }}</td>
              <td>{{ loss(lab.start()) | number: '1.0-5' }}</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>`,
})
export class Playground {
  lab = inject(Lab);
  loss = mse;
  min = Math.min;
  max = Math.max;
  abs = Math.abs;
  controls = [
    { key: 'w', name: 'Weight w', low: -3, high: 4 },
    { key: 'b', name: 'Bias b', low: -5, high: 5 },
    { key: 'rate', name: 'Learning rate', low: 0.001, high: 0.14 },
  ] as const;
}
