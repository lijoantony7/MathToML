import { Component, inject, signal, computed, afterNextRender, Injector } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Graph } from './graph';
import { Lab } from './lab';
import { initial, trace } from '../engine/regression';
@Component({
  imports: [RouterLink],
  styles: [
    `
      .mini {
        padding: 24px;
        background: #f6faf7;
        color: #112e30;
        border-radius: 16px;
        --accent: #006958;
      }
      .mini h2 {
        margin: 10px 0 20px;
      }
      .mini p {
        font-size: 16px;
        margin: 14px 0 0;
      }
      .times {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
        margin-bottom: 20px;
      }
      .times span {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 60px;
        font: 600 23px monospace;
        background: #dcefe7;
        border-radius: 10px;
      }
      .times span:last-child {
        background: #d5fa83;
      }
    `,
  ],
  template: ` <main>
    <section class="hero dark split">
      <article>
        <small>INTERACTIVE MACHINE LEARNING</small>
        <h1>How does a computer learn?</h1>
        <p>
          Start with a bus ride, a shopping bill and a few guesses. No coding experience needed.
        </p>
        <a class="btn" routerLink="/learn">Explore lessons →</a>
      </article>
      <article class="mini">
        <small>TRY A QUICK GUESS</small>
        <h2>When might the next bus arrive?</h2>
        <div class="times">
          <span>8:10</span><span>8:20</span><span>8:30</span
          ><span>{{ open() ? '8:40' : '?' }}</span>
        </div>
        <button [attr.aria-expanded]="open()" aria-controls="bus-guess" (click)="open.set(!open())">
          {{ open() ? 'Hide answer' : 'Reveal answer' }}
        </button>
        <div id="bus-guess" aria-live="polite">
          @if (open()) {
            <p>
              8:40 is a good guess. The buses came ten minutes apart. Traffic could change that. You
              just used a pattern to make a prediction.
            </p>
          }
        </div>
      </article>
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
  open = signal(false);
  items = [
    ['Learn', 'Make a guess and check it with an example.'],
    ['Playground', 'Change a model and watch its predictions.'],
    ['Debugger', 'See how the calculations work in Python.'],
  ];
}
const pages = [
  {
    name: 'Equation',
    title: 'What happens when x changes?',
    intro:
      'Imagine tickets cost £2 each, plus a £1 booking fee for the whole order. Call the number of tickets x and the total in pounds y.',
    question: 'If you buy 3 tickets, do you pay £7 or £9?',
    answer:
      '£7. Three tickets cost £6. Add the £1 fee once for the whole order. Multiplying the fee by 3 would give £9.',
  },
  {
    name: 'Line',
    title: 'What do the two numbers do?',
    intro:
      'Each extra ticket adds £2. On a graph, moving one step right takes you two steps up. This change is the slope, usually called m.',
    question: 'What if the booking fee goes up from £1 to £3?',
    answer:
      'Every order costs £2 more. The whole line moves up by 2, but each extra ticket still costs £2. The slope stays the same.',
  },
  {
    name: 'ML names',
    title: 'How does m become a weight?',
    intro:
      'We can use the same line to estimate a price. In machine learning, we call the rule a model. The letters change, but the arithmetic stays the same.',
    question: 'Why put a little hat on y?',
    answer:
      'We use y for the price we actually observed and ŷ (“y-hat”) for the model’s estimate. Writing them differently lets us compare them, even when both happen to be £7.',
  },
  {
    name: 'Data',
    title: 'What if nobody tells us the rule?',
    intro:
      'A second seller gives us five totals. We know the number of tickets and the total paid for each order. These pairs of numbers are our training data.',
    question: 'Can you spot the price per ticket and the fixed fee?',
    answer:
      'The totals rise by £2 each time and the value at x = 0 is £0. The rule y = 2x fits every pair, so w = 2 and b = 0. Real prices can be less predictable.',
  },
  {
    name: 'Error',
    title: 'How far off is a guess?',
    intro:
      'Start with both numbers at zero. This line predicts £0 for every order. We subtract the actual total from the prediction to measure the error.',
    question: 'Why keep the minus sign?',
    answer:
      'It tells us the direction. An error of −£6 means the guess is £6 too low. An error of +£6 would mean it is £6 too high.',
  },
  {
    name: 'Loss',
    title: 'How do we score the whole line?',
    intro:
      'A guess £2 too high and another £2 too low would cancel out. Square each error first, then find the average. This score is the mean squared error (MSE).',
    question: 'Why does a big miss matter so much?',
    answer:
      'A £2 miss adds 4 to the sum. A £4 miss adds 16. Doubling the miss gives it four times the influence on this score. A perfect line scores zero.',
  },
  {
    name: 'Update',
    title: 'Which way should the line move?',
    intro:
      'Imagine nudging one number while keeping the other fixed. How quickly does the score change? The two rates of change together form the gradient.',
    question: 'Why subtract a negative number?',
    answer:
      'A negative slope of the score means increasing that number a little lowers the score. Subtracting a negative moves us in that direction. A very large step can overshoot.',
  },
  {
    name: 'Prediction',
    title: 'Did the new line improve?',
    intro:
      'The computer has now adjusted both numbers once. Repeating this process is called training. The dots show actual totals and the line shows predictions.',
    question: 'For 4 tickets, does the model predict £8 yet?',
    answer:
      'It predicts 1.2 × 4 + 0.4 = £5.20. The actual total is £8, so the prediction is £2.80 too low. Another step can bring the line closer.',
  },
];
@Component({
  imports: [RouterLink, Graph],
  templateUrl: './lesson.html',
  styleUrl: './lesson.scss',
})
export class Learn {
  lab = inject(Lab);
  pages = pages;
  index = signal(0);
  current = computed(() => pages[this.index()]);
  shown = signal(false);
  step = trace(initial);
  start = initial;
  private injector = inject(Injector);
  toggle(answer: HTMLElement) {
    this.shown.update((open) => !open);
    if (this.shown())
      afterNextRender(() => answer.scrollIntoView?.({ block: 'nearest' }), {
        injector: this.injector,
      });
  }
  go(i: number, heading: HTMLElement) {
    this.index.set(i);
    this.shown.set(false);
    heading.focus({ preventScroll: true });
    heading.scrollIntoView?.({ block: 'start' });
  }
}
