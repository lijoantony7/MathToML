import { PolyDebugger } from './poly-debugger';
import { PythonRunner, lines, program } from './python';
import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lab } from './lab';
import { format } from '../engine/dataset';
@Component({
  imports: [RouterLink, PolyDebugger],
  providers: [PythonRunner],
  styles: [
    `
      .editor button {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font-size: clamp(13px, 1.2vw, 16px);
      }
      .check {
        margin-top: 16px;
        overflow: auto;
      }
      .check button {
        margin-right: 8px;
      }
      .check summary {
        cursor: pointer;
        color: #64e4cc;
        padding-block: 10px;
      }
      pre {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        color: #d5fa83;
      }
      .check table {
        font-size: 14px;
      }
      .check .row {
        justify-content: start;
      }
      .check .row > :first-child {
        margin-right: 0;
      }
      .editor .check button {
        width: auto;
        background: #d5fa83;
        color: #112e30;
        border-radius: 8px;
        font: 700 15px system-ui;
        padding: 11px 16px;
      }
      @media (max-width: 600px) {
        .check table {
          font-size: 12px;
        }
        .check td,
        .check th {
          white-space: normal;
          overflow-wrap: anywhere;
          padding-right: 4px;
        }
      }
      select {
        background: #22343e;
        color: white;
        padding: 9px;
        border: 1px solid #52696b;
        border-radius: 6px;
      }
    `,
  ],
  template: ` @let h = lab.active(); @let i = lab.line();
    @if (lab.multiple() || lab.poly.degree()) {
      <poly-debugger />
    } @else {
      <main class="dark studio">
        <div class="row">
          <h1>{{ lab.history().length ? 'Inspect' : 'Preview' }} step {{ h.after.step }}</h1>
          @if (lab.history().length > 1) {
            <select
              aria-label="Training step"
              #step
              [disabled]="python.busy()"
              (change)="lab.selected.set(+step.value)"
            >
              @for (record of lab.history(); track record.after.step) {
                <option [value]="$index" [selected]="lab.selected() === $index">
                  Step {{ record.after.step }}
                </option>
              }
            </select>
          }
          <button [disabled]="i === 0" (click)="lab.line.set(i - 1)">Previous line</button>
          <button [disabled]="i === 5" (click)="lab.line.set(i + 1)">Next line</button>
          <a class="btn" routerLink="/playground">Back to graph</a>
        </div>
        <section class="split debug">
          <article class="panel editor">
            <div class="row"><b>regression.py</b><small>PYTHON / TRACE</small></div>
            @for (code of lines; track code) {
              <button [attr.aria-pressed]="i === $index" (click)="lab.line.set($index)">
                {{ $index + 1 }} {{ code }}
              </button>
            }
            <div class="check">
              <div class="row">
                @if (python.busy()) {
                  <button (click)="python.stop()">Stop Python</button>
                } @else {
                  <button class="btn" (click)="python.run(h)">Run Python</button>
                }
                <small>Pyodide · Local worker</small>
              </div>
              <p role="status">
                {{ python.message() }}
                @if (python.result(); as result) {
                  @if (result.step === h) {
                    {{ matches() ? 'All five values match' : 'Results differ' }} · Step
                    {{ h.after.step }}
                  }
                }
              </p>
              @if (!python.result() && !python.busy()) {
                <p class="note">First run loads about 13 MB. Your data stays in this browser.</p>
              }
              <details>
                <summary>Full Python script</summary>
                <pre>{{ source() }}</pre>
              </details>
            </div>
          </article>
          <article class="panel" aria-live="polite">
            <small>LINE {{ i + 1 }} / RATE {{ fmt(h.rate) }}</small>
            <h2>{{ details()[i][0] }}</h2>
            <code>{{ details()[i][1] }}</code>
            <p>{{ details()[i][2] }}</p>
            <div class="check">
              @if (python.result(); as result) {
                @if (result.step === h) {
                  <table>
                    <thead>
                      <tr>
                        <th>Value</th>
                        <th>TypeScript</th>
                        <th>Python</th>
                        <th>Check</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (row of result.rows; track row.label) {
                        <tr>
                          <td>{{ row.label }}</td>
                          <td>{{ fmt(row.expected) }}</td>
                          <td>{{ fmt(row.actual) }}</td>
                          <td [class]="row.match ? 'teal' : 'gold'">
                            {{ row.match ? 'Match' : 'Diff ' + row.delta.toExponential(2) }}
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                  <p class="note">
                    Tolerance = 10⁻¹⁰ × max(1, |TypeScript value|). Checked before rounding.
                  </p>
                }
              }
            </div>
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
          The trace uses TypeScript. Run Python to verify the full step independently. Values are
          rounded for display.
          {{
            lab.history().length
              ? 'Select another step in the graph history.'
              : 'Previewing an update does not train the model.'
          }}
        </p>
      </main>
    }`,
})
export class DebuggerView {
  lab = inject(Lab);
  lines = lines;
  python = inject(PythonRunner);
  source = computed(() => program(this.lab.active()));
  matches = computed(() => this.python.result()?.rows.every((row) => row.match));
  fmt = format;
  rows = computed(() => {
    const h = this.lab.active();
    return [
      { name: 'x', values: h.data.map((p) => p.x) },
      { name: 'Actual', values: h.data.map((p) => p.y) },
      { name: 'Predicted', values: h.data.map((p) => h.before.w * p.x + h.before.b) },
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
    const { before: s, after: a, rate, data, e, products, dw, db } = this.lab.active(),
      f = this.fmt;
    const j = Math.min(3, data.length - 1),
      { x, y } = data[j];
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
        'Predict at x = ' + f(x),
        f(s.w) + ' × ' + f(x) + ' + (' + f(s.b) + ') = ' + f(x * s.w + s.b),
        'Use the starting weight and bias for all ' + data.length + ' points.',
      ],
      [
        'Find the signed error',
        f(x * s.w + s.b) + ' − (' + f(y) + ') = ' + f(e[j]),
        'At x = ' +
          f(x) +
          ' the actual value is ' +
          f(y) +
          '. A negative error means the prediction is too low.',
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
