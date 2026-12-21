import { Component, input, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { points, State } from '../engine/regression';
@Component({
  selector: 'lab-graph',
  imports: [DecimalPipe],
  template: ` <svg
    viewBox="0 0 480 272"
    role="img"
    [attr.aria-label]="'Actual y equals 2x. Model weight ' + state().w + ', bias ' + state().b"
  >
    @for (p of points; track p.x) {
      <path
        [attr.d]="'M54 ' + (232 - p.x * 51) + 'h400 M' + (54 + p.x * 100) + ' 28v204'"
        stroke="#324850"
      />
      <text x="43" text-anchor="end" [attr.y]="237 - p.x * 51">
        {{ lo() + p.x * gap() | number: '1.0-2' }}
      </text>
      <text [attr.x]="54 + p.x * 100" y="256" text-anchor="middle">{{ p.x }}</text>
      @if (gaps()) {
        <line
          [attr.x1]="54 + p.x * 100"
          [attr.x2]="54 + p.x * 100"
          [attr.y1]="y(p.y)"
          [attr.y2]="y(state().b + p.x * state().w)"
          stroke="#ffc386"
          stroke-width="2"
          stroke-dasharray="4 3"
        />
      }
    }
    <line
      x1="54"
      [attr.y1]="y(state().b)"
      x2="454"
      [attr.y2]="y(state().b + 4 * state().w)"
      stroke="currentColor"
      stroke-width="3"
    />
    @for (p of points; track p.x) {
      <circle [attr.cx]="54 + p.x * 100" [attr.cy]="y(p.y)" r="5" fill="white">
        <title>
          x = {{ p.x }}, actual = {{ p.y }}, prediction =
          {{ state().b + p.x * state().w | number: '1.0-4' }}
        </title>
      </circle>
    }
    <text x="31" y="14">y</text>
    <text x="468" y="235">x</text>
  </svg>`,
})
export class Graph {
  readonly points = points;
  readonly state = input.required<State>();
  readonly gaps = input(true);
  readonly end = computed(() => this.state().b + 4 * this.state().w);
  readonly lo = computed(() => Math.floor(Math.min(0, this.state().b, this.end())));
  readonly gap = computed(() =>
    Math.ceil((Math.max(8, this.state().b, this.end()) - this.lo()) / 4),
  );
  y(v: number) {
    return 232 - (51 * (v - this.lo())) / this.gap();
  }
}
