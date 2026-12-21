import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lab } from './lab';
import { PythonRunner } from './python';
import { stages, multipleStages, multipleProgram, polyProgram } from './poly-python';
import { format } from '../engine/dataset';
@Component({
  selector: 'poly-debugger',
  imports: [RouterLink],
  providers: [PythonRunner],
  templateUrl: './poly-debugger.html',
  styles: [
    `
      .editor button {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font-size: 14px;
        padding: 10px;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 14px;
      }
      .panel {
        overflow-wrap: anywhere;
      }
      select {
        max-width: 100%;
        background: #304753;
        color: white;
        border-radius: 6px;
        padding: 9px;
        border: 0;
        font-size: 15px;
      }
      pre {
        white-space: pre-wrap;
        color: #d5fa83;
      }
      summary {
        cursor: pointer;
        color: #64e4cc;
        padding: 10px 0;
      }
    `,
  ],
})
export class PolyDebugger {
  lab = inject(Lab);
  multi = this.lab.multiple();
  poly = this.multi ? this.lab.multi : this.lab.poly;
  python = inject(PythonRunner);
  fmt = format;
  stages = this.multi ? multipleStages(this.lab.multi.mode()) : stages;
  line = signal(0);
  term = signal(1);
  titles = [
    'Build the features',
    'Predict the target',
    'Find the error',
    'Mean squared error',
    'Calculate a gradient',
    'Update coefficients',
    'Check the new loss',
  ];
  source = computed(() => {
    const m = this.poly.model();
    return m ? ('multiple' in m ? multipleProgram(m) : polyProgram(m)) : '';
  });
  sum = computed(
    () => this.poly.model()?.rows.reduce((s, r) => s + r.error * r.values[this.term()], 0) ?? 0,
  );
  count = computed(() => this.python.result()?.rows.filter((r) => r.match).length);
}
