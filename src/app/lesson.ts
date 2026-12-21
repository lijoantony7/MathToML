import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Graph } from './graph';
import { Lab } from './lab';
import { advance, initial } from '../engine/regression';
@Component({
  imports: [RouterLink, Graph],
  template: ` <main>
    <section class="hero dark split">
      <article>
        <small>INTERACTIVE MACHINE LEARNING</small>
        <h1>See how a line learns.</h1>
        <p>Follow one training step from five data points to the maths and Python behind it.</p>
        <a class="btn" routerLink="/learn">Start lesson →</a>
      </article>
      <lab-graph [state]="example" [gaps]="false" />
    </section>
    <h2>Choose your starting point</h2>
    <section class="tiles">
      @for (item of items; track item[0]) {
        <a class="card" [routerLink]="'/' + item[0].toLowerCase()"
          ><small>0{{ $index + 1 }} ↗</small>
          <h2>{{ item[0] }}</h2>
          {{ item[1] }}</a
        >
      }
    </section>
  </main>`,
})
export class Home {
  example = advance(initial);
  items = [
    ['Learn', 'Understand weights and bias.'],
    ['Playground', 'Explore the regression line.'],
    ['Debugger', 'Trace a single Python update.'],
  ];
}
@Component({
  imports: [RouterLink],
  template: ` <main>
    <small>LESSON 01 / PREDICTIONS</small>
    <h1>What is a weight?</h1>
    <section class="split">
      <article class="card">
        <h2>The weight controls the slope</h2>
        <p>
          When x increases by 1, the prediction changes by the weight w. The bias b tells us where
          the line crosses the y-axis.
        </p>
        <section class="example">
          <b>Prediction = w × x + b</b>
          <p>At x = 3, we get 1.2 × 3 + 0.4 = 4.</p>
        </section>
        <p>
          The actual value is 6. Our error is 4 − 6 = −2. A negative error means the line is below
          the point.
        </p>
      </article>
      <article class="card dark">
        <small>CHECK YOUR UNDERSTANDING</small>
        <h2>What happens at x = 4?</h2>
        <p>Keep w = 1.2 and b = 0.4.</p>
        @for (a of [4, 5.2, 8]; track a) {
          <button
            class="choice"
            [attr.aria-pressed]="lab.answer() === a"
            (click)="lab.answer.set(a)"
          >
            {{ a }}
          </button>
        }
        <p aria-live="polite">
          @if (lab.answer() !== null) {
            {{
              lab.answer() === 5.2
                ? 'Correct. 1.2 × 4 + 0.4 = 5.2.'
                : lab.answer() === 8
                  ? '8 is the actual value. Try the model formula.'
                  : 'Try multiplying the weight by 4, then add the bias.'
            }}
          }
        </p>
        <a class="btn" routerLink="/playground" (click)="lab.example()">Load lesson example →</a>
        <p class="note">Replaces the current experiment. Use the navigation to keep your work.</p>
      </article>
    </section>
    <article class="card">
      <small>MULTIPLE LINEAR REGRESSION</small>
      <h2>What does one more stop cost?</h2>
      <p>
        In a sample delivery model, minutes = 5 + 2 × km + 3 × stops. At 2 km, one stop takes 12
        minutes. Three stops take 18. Holding distance fixed lets us see the extra 3 minutes per
        stop.
      </p>
      <a routerLink="/playground" (click)="lab.multiple.set(true)">Explore multiple inputs →</a>
    </article>
  </main>`,
})
export class Learn {
  lab = inject(Lab);
}
