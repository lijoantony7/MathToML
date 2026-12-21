import { TuningLab } from './tuning-lab';
import { PenaltyLab } from './penalty-lab';
import { MetricPanel } from './metric-panel';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { format } from '../engine/dataset';
import { units } from '../engine/scaling';
import { delivery } from '../engine/multiple';
import { Lab } from './lab';
@Component({
  selector: 'multiple-view',
  imports: [TuningLab, PenaltyLab, MetricPanel, RouterLink],
  templateUrl: './multiple-view.html',
  styles: [
    `
      .scaling {
        margin-top: 16px;
      }
      .scaling button[aria-pressed='true'] {
        background: #d5fa83;
        color: #112e30;
      }
      .scaling summary {
        padding: 8px 0;
      }
      .scaling a {
        text-decoration: underline;
      }
      .scaling label {
        margin: 10px 0;
      }
      .scaling progress {
        accent-color: #64e4cc;
        width: 100%;
        height: 14px;
      }
      .compare {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
        gap: 14px;
      }
      .compare div {
        padding: 14px;
        background: #10191f;
        border-radius: 8px;
      }
      .compare b {
        display: block;
        font: 600 19px monospace;
        margin: 6px 0;
      }
      svg {
        display: block;
        width: 100%;
        max-height: 310px;
        margin: 12px auto;
      }
      text {
        fill: #cfdee5;
        font: 13px monospace;
      }
      label {
        margin: 16px 0;
      }
      input[type='number'] {
        width: 110px;
        background: #0e1b23;
        border: 1px solid #46616f;
        border-radius: 5px;
        color: #64e4cc;
        padding: 5px;
        height: 32px;
      }
      textarea {
        display: block;
        width: 100%;
        background: #101c24;
        color: white;
        padding: 12px;
        margin: 12px 0;
      }
      summary {
        cursor: pointer;
        color: #64e4cc;
      }
      .active {
        background: #254249;
        color: white;
      }
      code {
        overflow-wrap: anywhere;
        color: #d5fa83;
      }
      .panel {
        overflow-wrap: anywhere;
      }
    `,
  ],
})
export class MultipleView {
  showTuning = signal(false);
  showPenalties = signal(false);
  s = inject(Lab).multi;
  fmt = format;
  delivery = delivery;
  units = units;
  sample = `books,pens,bags,total
1,2,1,14
2,1,0,9
0,3,1,11
2,2,1,18
1,1,2,21`;
  scale = computed(() => {
    const a = this.s.model().rows.flatMap((r) => [r.y, r.prediction]);
    const lo = Math.min(...a),
      hi = Math.max(...a);
    return { lo, hi, pos: (v: number) => (hi === lo ? 115 : 230 * ((v - lo) / (hi - lo))) };
  });
  bound(j: number) {
    return Math.max(5, Math.abs(this.s.data().coeff[j]) * 2, Math.abs(this.s.model().weights[j]));
  }
}
