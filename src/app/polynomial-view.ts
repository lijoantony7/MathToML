import { MetricPanel } from './metric-panel';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Graph } from './graph';
import { Lab } from './lab';
import { format } from '../engine/dataset';

@Component({
  selector: 'polynomial-view',
  imports: [MetricPanel, Graph, RouterLink],
  styles: [
    `
      .base {
        color: #c9adff;
      }
      .stats {
        display: flex;
        gap: 24px;
        align-items: start;
        flex-wrap: wrap;
        border-top: 1px solid #324850;
        padding-top: 12px;
      }
      .stats strong {
        display: block;
        font: 600 22px monospace;
      }
      .stats small {
        font-size: 12px;
      }
      label {
        margin: 12px 0;
      }
      .adjust {
        display: grid;
        grid-template-columns: auto 1fr;
        align-items: center;
        gap: 12px;
      }
      .adjust input {
        background: #10191f;
        border: 1px solid #58747d;
        color: #64e4cc;
        padding: 6px 8px;
        height: 36px;
        min-width: 0;
        border-radius: 6px;
        font: 15px monospace;
        text-align: right;
      }
      .toggle {
        display: flex;
        gap: 9px;
        align-items: center;
        font-size: 14px;
      }
      .toggle input {
        width: 18px;
        height: 18px;
        margin: 0;
      }
      .selected {
        background: #30463c;
        color: #d5fa83;
      }
      .scroll {
        max-height: 335px;
      }
      td,
      th {
        padding-left: 8px;
      }
      thead {
        position: sticky;
        top: 0;
        background: #22343e;
      }
      .actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .actions button {
        padding: 9px 12px;
      }
      .table-button {
        padding: 6px 10px;
      }
      .formula {
        font: 16px/1.6 monospace;
        color: #64e4cc;
        overflow-wrap: anywhere;
      }
      h2 {
        margin: 4px 0;
      }
    `,
  ],
  template: `
    @if (poly.model(); as m) {
      <section class="split">
        <article class="panel">
          <div class="row">
            <small>{{ poly.edits().length ? 'ADJUSTED' : 'LEAST SQUARES' }}</small><span
              >● Actual</span
            ><span class="teal">━ {{ poly.names[poly.degree()] }}</span>
            @if (poly.showLine() && poly.degree() > 1) {
              <span class="base">┄ Best line</span>
            }
          </div>
          <lab-graph
            [state]="lab.state()"
            [data]="lab.dataset()"
            [curve]="m.predict"
            [baseline]="poly.showLine() && poly.degree() > 1 ? poly.baseline()?.predict : undefined"
          />
          <div class="stats" aria-live="polite">
            <div>
              <small>Current MSE</small><strong class="teal metric">{{ metric(m.loss) }}</strong>
            </div>
            @if (poly.baseline(); as line) {
              <div>
                <small>Best line MSE</small><strong class="base">{{ metric(line.loss) }}</strong>
              </div>
              <div>
                <small>Training error</small><strong>{{ comparison(m.loss, line.loss) }}</strong>
              </div>
            }
          </div>
          @if (poly.degree() > 1) {
            <label class="toggle"
              ><input
                type="checkbox"
                [checked]="poly.showLine()"
                (change)="poly.showLine.set(!poly.showLine())"
              />Overlay the best straight line</label
            >
          }
          <p class="note">
            Both errors use the same {{ m.data.length }} training points. A smaller training error
            alone cannot tell us how well a model predicts new data.
          </p>
        </article>
        <article class="panel">
          <div class="row">
            <small>COEFFICIENTS</small><a class="btn" routerLink="/debugger">Inspect maths →</a>
          </div>
          <p class="formula">
            ŷ =
            @for (w of m.weights; track $index; let j = $index) {
              {{ j ? (w < 0 ? ' − ' : ' + ') : w < 0 ? '−' : '' }}{{ fmt(abs(w))
              }}{{ j ? poly.terms()[j] : '' }}
            }
          </p>
          @if (m.basis.scaled) {
            <p class="note">
              For numerical stability, z = 2(x − ({{ m.basis.offset }})) / {{ m.basis.span }} − 1.
            </p>
          }
          @for (w of m.weights; track $index; let j = $index) {
            <div class="adjust">
              <b>{{ poly.labels[j] }} · {{ j ? poly.terms()[j] : 'bias' }}</b>
              <input
                type="number"
                step="any"
                min="-1e60"
                max="1e60"
                [attr.aria-label]="'Value ' + poly.labels[j]"
                [value]="w"
                #num
                (change)="
                  poly.change(j, num.valueAsNumber); num.value = poly.model()!.weights[j].toString()
                "
              />
            </div>
            <input
              type="range"
              step="any"
              [min]="-max(poly.ranges()[j], abs(w))"
              [max]="max(poly.ranges()[j], abs(w))"
              [value]="w"
              [attr.aria-label]="'Adjust ' + poly.labels[j]"
              #slider
              (input)="poly.change(j, slider.valueAsNumber)"
            />
          }
          <div class="actions">
            <button (click)="poly.reset()">Best fit</button
            ><button (click)="poly.zero()">Zero weights</button
            ><button (click)="poly.train()">Train one step</button>
          </div>
          <p class="note">
            Try zero weights, then train one step. Switching degree restores the fitted
            coefficients.
          </p>
        </article>
      </section>
      <metric-panel [rows]="m.rows" />
      <section class="panel">
        <div class="row">
          <h2>Feature transformation</h2>
          <small>{{ m.rows.length }} × 1 → {{ m.rows.length }} × {{ poly.degree() }}</small>
        </div>
        <p class="note">
          Each row keeps the original target y. The bias multiplies 1 and is separate from the
          feature count. Select a row to inspect its prediction.
        </p>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th>Row</th>
                @if (m.basis.scaled) {
                  <th>x</th>
                }
                @for (t of poly.terms().slice(1); track t) {
                  <th>{{ t }}</th>
                }
                <th>Actual y</th>
                <th>Predicted ŷ</th>
                <th>Error</th>
              </tr>
            </thead>
            <tbody>
              @for (r of m.rows; track $index; let k = $index) {
                <tr [class.selected]="poly.selected() === k">
                  <td>
                    <button
                      class="table-button"
                      [attr.aria-pressed]="poly.selected() === k"
                      (click)="poly.selected.set(k)"
                    >
                      {{ k + 1 }}
                    </button>
                  </td>
                  @if (m.basis.scaled) {
                    <td>{{ fmt(r.x) }}</td>
                  }
                  @for (v of r.values.slice(1); track $index) {
                    <td [title]="v">{{ fmt(v) }}</td>
                  }
                  <td>{{ fmt(r.y) }}</td>
                  <td>{{ fmt(r.prediction) }}</td>
                  <td>{{ fmt(r.error) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        @let row = m.rows[poly.selected()];
        <p class="formula">
          Row {{ poly.selected() + 1 }} · ŷ =
          @for (v of row.values; track $index; let j = $index) {
            {{ j ? ' + ' : '' }}({{ fmt(m.weights[j]) }} × {{ fmt(v) }})
          }
          = {{ fmt(row.prediction) }}
        </p>
      </section>
    } @else {
      <article class="panel" role="alert">
        Choose a lower degree or provide at least {{ poly.degree() + 1 }} distinct, well-separated x
        values.
      </article>
    }
  `,
})
export class PolynomialView {
  lab = inject(Lab);
  poly = this.lab.poly;
  fmt = format;
  abs = Math.abs;
  max = Math.max;
  metric = (v: number) => (v > 0 && v < 1e-12 ? '≈ 0' : format(v));
  comparison(a: number, b: number) {
    if (Math.abs(a - b) <= 1e-12 * Math.max(1, a, b)) return 'Tied';
    if (b === 0) return 'Higher';
    const pct = (100 * Math.abs(a - b)) / b;
    return (
      (pct < 0.01 ? '<0.01' : format(+pct.toPrecision(4))) + '% ' + (a < b ? 'lower' : 'higher')
    );
  }
}
