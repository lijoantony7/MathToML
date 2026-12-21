import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lab } from './lab';
import { units } from '../engine/scaling';

@Component({
  imports: [RouterLink],
  styles: [
    `
      main {
        max-width: 1000px;
        margin: auto;
        padding-inline: 5%;
      }
      .card {
        margin: 16px 0;
      }
      h2 {
        margin-top: 6px;
      }
      p {
        font-size: 17px;
      }
      summary {
        cursor: pointer;
        font-weight: 650;
        padding: 10px 0;
        color: #006958;
      }
      .dark summary {
        color: #d5fa83;
      }
      .example {
        padding: 16px;
        font: 600 17px/1.7 monospace;
      }
      small {
        display: block;
      }
      .note {
        max-width: 600px;
      }
    `,
  ],
  template: `<main>
    <div class="row">
      <small>LESSON 02 / FEATURE SCALING</small><a routerLink="/learn/predictions">← Predictions</a>
    </div>
    <h1>Is 2,000 metres further than 2 km?</h1>
    <article class="card">
      <p>
        A driver takes 2 minutes per kilometre. That rate is the weight in our equation for travel
        time. Switch to metres and each metre takes 0.002 minutes. The journey stays the same.
      </p>
      <div class="example">2 min/km × 2 km = 4 min<br />0.002 min/m × 2,000 m = 4 min</div>
      <details>
        <summary>
          Think first · What happens to the weight when the distance number gets 1,000 times bigger?
        </summary>
        <p>
          Divide the weight by 1,000. A small weight can still describe a big effect. The units
          matter.
        </p>
      </details>
    </article>
    <p>
      Now imagine a model with two inputs, distance in metres and number of stops. A small change in
      the distance weight gets multiplied by thousands. The same change in the stops weight gets
      multiplied by only a few. To avoid overshooting on distance, we may have to take tiny steps on
      both weights. That slows down learning about stops.
    </p>
    <p>
      We can put the inputs on comparable scales. This is called <b>feature scaling</b>. Try it with
      three distances of 2,000, 5,000 and 8,000 metres.
    </p>
    <section class="split">
      <article class="card">
        <small>01 / MIN–MAX NORMALISATION</small>
        <h2>Where are we between the ends?</h2>
        <p>Subtract the smallest distance and divide by the full range.</p>
        <div class="example">(5,000 − 2,000) ÷ (8,000 − 2,000) = 0.5</div>
        <details>
          <summary>What would 8,000 become?</summary>
          <p>
            1. The smallest value becomes 0 and the largest becomes 1. A future distance of 11,000
            would give 1.5 using the same range.
          </p>
        </details>
      </article>
      <article class="card">
        <small>02 / Z-SCORE STANDARDISATION</small>
        <h2>How far from average?</h2>
        <p>
          Subtract the mean and divide by the standard deviation, a measure of spread. Here the mean
          is 5,000 and the spread is about 2,449 metres.
        </p>
        <div class="example">(5,000 − 5,000) ÷ 2,449 = 0</div>
        <details>
          <summary>Can a distance have a negative score?</summary>
          <p>
            Yes. 2,000 metres is below the mean, so its score is about −1.22. The distance itself is
            still positive.
          </p>
        </details>
        <details>
          <summary>Where does 2,449 come from?</summary>
          <p>
            Square the differences from the mean, average them, then take the square root. √((3,000²
            + 0² + 3,000²) ÷ 3) ≈ 2,449.
          </p>
        </details>
      </article>
    </section>
    <article class="card dark">
      <small>TRY IT YOURSELF</small>
      <h2>Which model learns faster?</h2>
      <p>
        Use six deliveries with distances in metres and separate stop counts. Open the comparison
        and change the number of training steps. Look for the lowest mean squared error (MSE).
      </p>
      <details>
        <summary>Does scaling always win?</summary>
        <p>
          No. It depends on the data, the learning rate and how many steps you take. Changing units
          alone gives the same best possible straight-line predictions when the weights and bias are
          converted too.
        </p>
      </details>
      <p class="note">
        Loading this example replaces the multiple-input dataset and its history. Your single-input
        experiments stay intact.
      </p>
      <a class="btn" routerLink="/playground" (click)="open()">Compare six deliveries →</a>
    </article>
    <a routerLink="/learn/testing">Next · Train and test →</a>
  </main>`,
})
export class ScalingLesson {
  lab = inject(Lab);
  open() {
    this.lab.multi.load(units);
    this.lab.multi.steps.set(20);
    this.lab.multi.expanded.set(true);
    this.lab.multiple.set(true);
  }
}
