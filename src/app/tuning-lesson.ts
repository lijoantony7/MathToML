import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuningLab } from './tuning-lab';
@Component({
  imports: [RouterLink, TuningLab],
  styles: [
    `
      main {
        max-width: 950px;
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
        margin: 20px 0;
      }
      .example {
        padding: 16px;
        font: 600 16px/1.7 monospace;
      }
      @media (max-width: 560px) {
        .dark {
          padding: 14px;
        }
      }
    `,
  ],
  template: `<main>
    <div class="row">
      <small>LESSON 06 / CROSS-VALIDATION</small
      ><a routerLink="/learn/regularisation">← Regularisation</a>
    </div>
    <h1>Was the mock exam just easy?</h1>
    <p>
      You try two revision methods. One gives you a better score on a single paper. Would it still
      win if the questions changed?
    </p>
    <article class="card">
      <small>THINK IT THROUGH</small>
      <details>
        <summary>How could we give both methods a fair chance?</summary>
        <p>
          Give both methods the same five papers, then compare their average scores. A single lucky
          result has less influence.
        </p>
      </details>
      <p>
        Imagine 20 delivery records divided into five groups of four. Train on four groups and check
        predictions on the fifth. Start again from scratch with a different group left out. After
        five rounds, every delivery has been a fresh question once.
      </p>
      <div class="example">20 ÷ 5 = 4 rows per group<br />20 − 4 = 16 rows for training</div>
      <p>
        Each group is called a <b>fold</b>. Rotating through the groups is
        <b>k-fold cross-validation</b>. Here k = 5.
      </p>
    </article>
    <h2>What are we choosing?</h2>
    <p>
      The model learns weights for kilometres, stops and stickers. We choose how strongly to
      discourage large weights before fitting. That setting, λ (lambda), is a <b>hyperparameter</b>.
    </p>
    <p>
      Try eight values of λ on the same folds. This is called <b>grid search</b>. A value of zero
      turns the penalty off.
    </p>
    <article class="dark card"><tuning-lab /></article>
    <article class="card">
      <small>LOOK CLOSER</small>
      <details>
        <summary>Why do the weights start over each round?</summary>
        <p>
          A previous round may have trained on this round’s validation rows. Reusing those weights
          would give the model a preview of the questions. We also calculate the mean and spread for
          scaling from each round’s training rows alone.
        </p>
      </details>
      <details>
        <summary>Why keep another five deliveries for a final test?</summary>
        <p>
          The validation scores helped choose λ. A separate test checks the chosen model on examples
          that played no part in that decision.
        </p>
      </details>
      <details>
        <summary>When should I avoid shuffled folds?</summary>
        <p>
          When predicting future events, train on earlier records and check later ones. If several
          rows belong to the same person or route, keep related rows together when you want to
          predict for new people or routes.
        </p>
      </details>
      <a routerLink="/playground">Try Playground →</a>
      <p>
        Choose Multiple inputs and open Tune a penalty to explore the active dataset without
        changing your model.
      </p>
    </article>
  </main>`,
})
export class TuningLesson {}
