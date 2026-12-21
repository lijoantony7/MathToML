import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observation, measures, metrics, arithmetic } from '../engine/metrics';
import { format } from '../engine/dataset';

@Component({
  selector: 'metric-panel',
  imports: [RouterLink],
  styles: [
    `
      :host {
        display: block;
        margin: 16px 0;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(138px, 100%), 1fr));
        gap: 8px;
        margin-top: 12px;
      }
      button {
        text-align: left;
        padding: 12px;
        overflow-wrap: anywhere;
      }
      button[aria-pressed='true'] {
        box-shadow: inset 0 0 0 2px #64e4cc;
        background: #194945;
      }
      b {
        display: block;
        font: 600 18px monospace;
        margin-top: 4px;
      }
      code {
        font-size: 15px;
        overflow-wrap: anywhere;
      }
      a {
        font-size: 14px;
        text-decoration: underline;
      }
      p {
        margin: 9px 0;
      }
    `,
  ],
  template: `@let s = scores();
    <section class="panel">
      <div class="row">
        <small>{{ kind() }} METRICS · {{ s.n }} ROWS</small
        ><a class="teal" routerLink="/learn/metrics">How do I read these?</a>
      </div>
      <div class="grid" role="group" aria-label="Explain a metric">
        @for (m of measures; track m.key) {
          <button
            [attr.aria-pressed]="selected() === m.key"
            (click)="selected.set(selected() === m.key ? null : m.key)"
          >
            {{ m.label }}<b>{{ display(s[m.key]) }}</b>
          </button>
        }
      </div>
      @for (m of measures; track m.key) {
        @if (selected() === m.key) {
          <p>
            <strong>{{ m.name }}.</strong> {{ m.help }}
          </p>
          <code
            >{{ math(s, m.key, fmt) }}
            @if (s[m.key] !== null) {
              ≈ {{ display(s[m.key]) }}
            }
          </code>
        }
      }
      @if (s.r2 === null) {
        <p>R² is undefined because all actual values are equal.</p>
      }
    </section>`,
})
export class MetricPanel {
  rows = input.required<readonly Observation[]>();
  kind = input('TRAINING');
  scores = computed(() => metrics(this.rows()));
  measures = measures;
  selected = signal<(typeof measures)[number]['key'] | null>(null);
  fmt = format;
  math = arithmetic;
  display(v: number | null) {
    return v === null ? 'Undefined' : format(v);
  }
}
