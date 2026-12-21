import { MultipleStep } from '../engine/multiple';
import { expectedMultiple, multipleProgram } from './poly-python';
import { PolynomialStep } from '../engine/polynomial';
import { polyProgram, expectedPoly } from './poly-python';
import { Injectable, OnDestroy, signal } from '@angular/core';
import { trace } from '../engine/regression';
type Trace = ReturnType<typeof trace>;
export const lines = [
  'pred = [w*t + b for t in x]',
  'err = [p-a for p,a in zip(pred,y)]',
  'dw = 2 * sum(e*t for e,t in zip(err,x)) / n',
  'db = 2 * sum(err) / n',
  'w = w - rate * dw',
  'b = b - rate * db',
];
export function program(h: Trace) {
  return [
    'import json',
    'x = ' + JSON.stringify(h.data.map((p) => p.x)),
    'y = ' + JSON.stringify(h.data.map((p) => p.y)),
    'n = len(x)',
    'w, b, rate = ' + [h.before.w, h.before.b, h.rate].join(', '),
    ...lines,
    'mse = sum((w*t + b - a)**2 for t,a in zip(x,y)) / n',
    'result = json.dumps([dw, db, w, b, mse])',
    'print(result)',
    'result',
  ].join('\n');
}
export function compare(h: Trace | PolynomialStep | MultipleStep, values: number[]) {
  const { labels, values: references } =
    'multiple' in h
      ? expectedMultiple(h)
      : 'weights' in h
        ? expectedPoly(h)
        : {
            labels: ['Weight gradient', 'Bias gradient', 'Weight', 'Bias', 'MSE'],
            values: [h.dw, h.db, h.after.w, h.after.b, h.loss],
          };
  if (
    !Array.isArray(values) ||
    values.length !== references.length ||
    !values.every(Number.isFinite)
  )
    throw Error('Invalid Python output');
  return references.map((expected, i) => {
    const actual = values[i],
      delta = Math.abs(actual - expected);
    return {
      label: labels[i],
      actual,
      expected,
      delta,
      match: delta <= 1e-10 * Math.max(1, Math.abs(expected)),
    };
  });
}
@Injectable()
export class PythonRunner implements OnDestroy {
  private worker?: Worker;
  private timer?: ReturnType<typeof setTimeout>;
  readonly busy = signal(false);
  readonly message = signal('');
  readonly result = signal<{
    step: Trace | PolynomialStep | MultipleStep;
    rows: ReturnType<typeof compare>;
  } | null>(null);
  run(h: Trace | PolynomialStep | MultipleStep) {
    if (this.busy()) return;
    this.result.set(null);
    this.busy.set(true);
    this.message.set(this.worker ? 'Running Python…' : 'Loading Python in this browser…');
    const fail = () => this.stop('Python could not run. Check the runtime files and retry.');
    try {
      const worker = (this.worker ??= new Worker(
        new URL('regression-worker.mjs', document.baseURI),
        { type: 'module' },
      ));
      worker.onerror = () => {
        if (this.worker === worker) fail();
      };
      worker.onmessageerror = fail;
      worker.onmessage = ({ data }) => {
        if (this.worker !== worker) return;
        try {
          const rows = compare(h, data.values);
          clearTimeout(this.timer);
          this.result.set({ step: h, rows });
          this.busy.set(false);
          this.message.set('');
        } catch {
          fail();
        }
      };
      this.timer = setTimeout(
        () => this.stop('Python timed out. Retry when the connection is ready.'),
        60000,
      );
      worker.postMessage(
        'multiple' in h ? multipleProgram(h) : 'weights' in h ? polyProgram(h) : program(h),
      );
    } catch {
      fail();
    }
  }
  stop(reason = 'Execution stopped.') {
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = undefined;
    this.busy.set(false);
    this.message.set(reason);
  }
  ngOnDestroy() {
    this.stop();
  }
}
