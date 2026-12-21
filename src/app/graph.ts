import { Component, input, computed } from '@angular/core';
import { Dataset, points } from '../engine/dataset';
import { State } from '../engine/regression';
function axis(values: number[]) {
  let lo = Math.min(...values),
    hi = Math.max(...values);
  if (hi - lo < 1e-10) {
    lo -= 1;
    hi += 1;
  }
  return { lo, hi, span: hi - lo };
}
@Component({
  selector: 'lab-graph',
  template: `<svg
    viewBox="0 0 500 272"
    role="img"
    [attr.aria-label]="data().length + ' points. Model weight ' + state().w + ', bias ' + state().b"
  >
    @for (i of ticks; track i) {
      <path
        [attr.d]="'M78 ' + (232 - i * 51) + 'h380 M' + (78 + i * 95) + ' 28v204'"
        stroke="#324850"
      />
      <text x="71" text-anchor="end" [attr.y]="237 - i * 51">{{ label(vertical(), i) }}</text>
      <text [attr.x]="78 + i * 95" y="256" text-anchor="middle">{{ label(horizontal(), i) }}</text>
    }
    @if (gaps()) {
      @for (p of data(); track $index) {
        <line
          [attr.x1]="x(p.x)"
          [attr.x2]="x(p.x)"
          [attr.y1]="y(p.y)"
          [attr.y2]="y(predict(p.x))"
          stroke="#ffc386"
          stroke-width="2"
          stroke-dasharray="4 3"
        />
      }
    }
    <line
      x1="78"
      [attr.y1]="y(predict(horizontal().lo))"
      x2="458"
      [attr.y2]="y(predict(horizontal().hi))"
      stroke="currentColor"
      stroke-width="3"
    />
    @for (p of data(); track $index) {
      <circle
        [attr.cx]="x(p.x)"
        [attr.cy]="y(p.y)"
        [attr.r]="data().length > 80 ? 3 : 5"
        fill="white"
      >
        <title>x = {{ p.x }}, actual = {{ p.y }}, prediction = {{ predict(p.x) }}</title>
      </circle>
    }
    <text x="55" y="14">y</text>
    <text x="473" y="235">x</text>
  </svg>`,
})
export class Graph {
  readonly ticks = [0, 1, 2, 3, 4];
  readonly data = input<Dataset>(points);
  readonly state = input.required<State>();
  readonly gaps = input(true);
  readonly horizontal = computed(() => axis(this.data().map((p) => p.x)));
  readonly vertical = computed(() =>
    axis([
      ...this.data().map((p) => p.y),
      this.predict(this.horizontal().lo),
      this.predict(this.horizontal().hi),
    ]),
  );
  predict(x: number) {
    return this.state().w * x + this.state().b;
  }
  label(a: ReturnType<typeof axis>, i: number) {
    const v = a.lo + (a.span * i) / 4;
    return Math.abs(v) < a.span * 1e-12 ? '0' : String(+v.toPrecision(4));
  }
  x(v: number) {
    const a = this.horizontal();
    return 78 + (380 * (v - a.lo)) / a.span;
  }
  y(v: number) {
    const a = this.vertical();
    return 232 - (204 * (v - a.lo)) / a.span;
  }
}
