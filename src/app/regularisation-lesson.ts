import { Component, signal, inject, Injector, afterNextRender } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PenaltyLab } from './penalty-lab';
import { deliveries } from '../engine/regularisation';
@Component({
  imports: [RouterLink, PenaltyLab],
  styles: [
    `
      main {
        max-width: 1080px;
        margin: auto;
        padding-inline: 5%;
      }
      h1 {
        font-size: clamp(31px, 4vw, 46px);
      }
      a,
      summary {
        color: #006958;
        font-weight: 650;
        cursor: pointer;
        padding: 12px 0;
      }
      p {
        font-size: 17px;
      }
      .card {
        margin: 18px 0;
      }
      .tiles {
        gap: 10px;
        margin: 20px 0;
      }
      .tiles article {
        background: white;
        border: 1px solid #dbe5df;
        border-radius: 12px;
        padding: 16px;
      }
      .tiles b {
        display: block;
        margin-bottom: 8px;
      }
      .dark {
        scroll-margin-top: 16px;
      }
      .example {
        font: 600 16px/1.7 monospace;
        padding: 16px;
      }
      th {
        color: #006958;
      }
      td,
      th {
        border-color: #dbe5df;
      }
      .open {
        background: #007664;
      }
    `,
  ],
  template: `<main>
    <div class="row">
      <small>LESSON 05 / REGULARISATION</small><a routerLink="/learn/metrics">← Model scores</a>
    </div>
    <h1>Do stickers slow down a delivery?</h1>
    <p>
      Two drivers each travel 2 km and make one stop. A parcel with no stickers arrives in 11
      minutes. A parcel with two stickers arrives in 13.
    </p>
    <article class="card">
      <small>THINK IT THROUGH</small>
      <h2>Should we add a minute for every sticker?</h2>
      <p>
        Our eight practice deliveries all show the same pattern. Make a guess before checking what
        happens on new trips.
      </p>
      <details>
        <summary>See the eight practice deliveries</summary>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th>km</th>
                <th>Stops</th>
                <th>Stickers</th>
                <th>Minutes</th>
              </tr>
            </thead>
            <tbody>
              @for (r of data.rows; track $index) {
                <tr>
                  <td>{{ r.values[1] }}</td>
                  <td>{{ r.values[2] }}</td>
                  <td>{{ r.values[3] }}</td>
                  <td>{{ r.y }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </details>
      @if (!shown()) {
        <button class="open" (click)="reveal(answer)">Reveal what happened →</button>
      }
    </article>
    <div #answer>
      @if (shown()) {
        <section class="card">
          <small>12 NEW DELIVERIES</small>
          <h2>Same trip, same time</h2>
          <p>
            On two new trips of 3 km with one stop, both parcels arrived in 14 minutes. The sticker
            pattern was a coincidence. We built this example using the rule below and added a
            one-minute variation to the practice times.
          </p>
          <div class="example">Minutes = 5 + 2 × km + 3 × stops</div>
          <p>
            Ordinary regression gives each sticker a weight of 1 and fits the practice rows
            perfectly. To discourage a model from relying too heavily on any input, we add a cost
            for large weights. This is <b>regularisation</b>. The number λ (lambda) controls that
            cost.
          </p>
        </section>
        <section class="tiles">
          <article>
            <b>Ridge · L2</b>Squares the weights. It usually makes them smaller while keeping all
            the inputs.
          </article>
          <article>
            <b>Lasso · L1</b>Uses the absolute sizes of the weights. It can push a weight all the
            way to zero.
          </article>
          <article>
            <b>Elastic Net</b>Combines both penalties. Move the mix slider to decide how much each
            one counts.
          </article>
        </section>
        <p>
          Start with Lasso. Watch the sticker weight as you move λ from 0 to 1. Then push it to 4.
          Which useful inputs disappear too?
        </p>
        <article class="dark card"><penalty-lab /></article>
        <article class="card">
          <details>
            <summary>Why did the sticker weight start at 1?</summary>
            <p>
              Changing from zero to two stickers adds two minutes in the practice data. That’s one
              minute per sticker. Here the training average is one sticker, and the standard
              deviation is one sticker too.
            </p>
          </details>
          <details>
            <summary>How does Lasso reach exactly zero?</summary>
            <p>
              Here the inputs are balanced so they vary independently. For the sticker weight,
              subtract λ from its original size of 1 and stop at zero. With λ = 1 the result is
              zero. Ridge divides 1 by (1 + λ) instead, giving 0.5. Correlated inputs can change
              these calculations.
            </p>
          </details>
          <details>
            <summary>Is a stronger penalty always better?</summary>
            <p>
              No. At λ = 4 Lasso removes distance and stops as well. The model then predicts 19
              minutes for every delivery. That is underfitting. Use validation error to choose a
              penalty, then check it on a separate test set.
            </p>
          </details>
          <details>
            <summary>Why is the bias left alone?</summary>
            <p>
              The bias is the predicted time at average inputs. Penalising it would pull our
              estimate towards zero minutes, even if every trip takes much longer.
            </p>
          </details>
          <a routerLink="/playground">Explore your own data in Playground →</a>
          <p>
            Choose Multiple inputs, then Compare regularisation. Your existing model stays
            unchanged.
          </p>
        </article>
      }
    </div>
    <a routerLink="/learn/tuning">Next · Cross-validation →</a>
  </main>`,
})
export class RegularisationLesson {
  data = deliveries;
  shown = signal(false);
  private injector = inject(Injector);
  reveal(el: HTMLElement) {
    this.shown.set(true);
    afterNextRender(() => el.scrollIntoView?.({ block: 'start' }), { injector: this.injector });
  }
}
