import { Component, Injectable, inject, signal, viewChild, ElementRef } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { stories } from './course/catalog';

@Injectable({ providedIn: 'root' })
export class Feedback {
  readonly pages = location.hostname.endsWith('.github.io');
  enabled = signal(false);
  readonly requestDialog = new Subject<void>();
  readonly savedLessons = signal<readonly string[]>([]);
  count(page: string, kind: 'open' | 'finish') {
    if (this.enabled()) void this.send({ page, kind });
  }
  async send(payload: Record<string, string>) {
    if (this.pages) return false;
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(9000),
      });
      return response.ok && (await response.json()).saved === true;
    } catch {
      return false;
    }
  }
}
@Component({
  selector: 'count-choice',
  template: `@if (!service.pages) {
    <label
      ><input
        type="checkbox"
        [checked]="service.enabled()"
        (change)="service.enabled.set(!service.enabled())"
      />
      Share lesson counts (optional)</label
    >
    <div>
      Count lessons I open and finish until I reload or close this page. My answers stay on my
      device.
    </div>
  }`,
  styles: `
    :host {
      display: block;
      font-size: 14px;
      margin: 1rem 0;
    }
    label {
      cursor: pointer;
      font-weight: 650;
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 44px;
    }
    input {
      width: 20px;
      height: 20px;
      accent-color: #007664;
    }
  `,
})
export class CountChoice {
  service = inject(Feedback);
}
@Component({
  selector: 'app-feedback',
  imports: [CountChoice],
  template: `<button class="example" aria-haspopup="dialog" (click)="open(box)">Feedback</button>
    <dialog #box aria-labelledby="feedback-title">
      <div class="row">
        <h2 id="feedback-title">Quick feedback</h2>
        <button class="plain" (click)="box.close()">Close</button>
      </div>
      @if (lessonTitle()) {
        <p class="lesson-name">{{ lessonTitle() }}</p>
      }
      @if (service.pages) {
        <p>
          Tell us what helped or where you got stuck. GitHub requires a sign-in and makes your issue
          and username public. Leave out personal details.
        </p>
        <a
          class="btn"
          href="https://github.com/lijoantony7/MathToML/issues/new"
          target="_blank"
          rel="noopener noreferrer"
          >Open GitHub Issues</a
        >
      } @else if (status() === 'done') {
        <p role="status">Thanks! Your feedback was saved.</p>
      } @else {
        <form #form (submit)="$event.preventDefault(); submit(form)">
          <fieldset [disabled]="status() === 'busy'">
            <legend>How easy was this {{ lessonTitle() ? 'lesson' : 'page' }} to follow?</legend>
            @for (item of choices; track item[0]) {
              <label
                ><input type="radio" name="clarity" [value]="item[0]" required />{{
                  item[1]
                }}</label
              >
            }
            <label for="obstacle">What was hardest? (optional)</label>
            <select id="obstacle" name="obstacle">
              <option value="skip">Skip this question</option>
              <option value="nothing">Nothing was difficult</option>
              <option value="words">Understanding the words</option>
              <option value="numbers">Following the maths</option>
              <option value="example">Understanding the example</option>
              <option value="controls">Using the buttons or sliders</option>
              <option value="navigation">Knowing where to go next</option>
            </select>
          </fieldset>
          <p>
            We count your choices for this page by day. No name, email or learner ID is saved with
            them.
          </p>
          @if (status() === 'error') {
            <p role="alert">
              We couldn’t confirm your feedback was saved. Check your connection and try again.
            </p>
          }
          <button class="primary" [disabled]="status() === 'busy'">
            {{ status() === 'busy' ? 'Sending…' : 'Send feedback' }}
          </button>
        </form>
      }
      <count-choice />
    </dialog>`,
  styles: `
    dialog {
      border: none;
      color: #112e30;
      border-radius: 20px;
      width: min(94vw, 440px);
      padding: 22px;
      max-height: 88dvh;
    }
    dialog::backdrop {
      background: #112e3080;
    }
    .row {
      justify-content: space-between;
    }
    h2 {
      margin: 0;
      font-size: 21px;
    }
    .lesson-name {
      font-size: 16px;
      font-weight: 650;
      color: #006958;
    }
    fieldset {
      border: none;
      margin: 1rem 0;
      padding: 0;
      min-width: 0;
    }
    legend,
    label[for] {
      font-weight: 650;
    }
    label {
      display: flex;
      align-items: center;
      min-height: 44px;
      gap: 8px;
      cursor: pointer;
    }
    input {
      width: 19px;
      height: 19px;
      accent-color: #007664;
    }
    select {
      max-width: 100%;
      width: 100%;
      padding: 10px;
      border-radius: 8px;
      font: inherit;
      background: white;
      color: inherit;
    }
    p {
      font-size: 14px;
    }
    count-choice {
      border-top: 1px solid #dae5df;
      margin-bottom: 0;
    }
  `,
})
export class FeedbackBox {
  service = inject(Feedback);
  router = inject(Router);
  lessonTitle = signal('');
  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('box');
  constructor() {
    this.service.requestDialog
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.open(this.dialog().nativeElement));
  }
  choices = [
    ['clear', 'Easy to follow'],
    ['partly', 'I understood some of it'],
    ['lost', 'I got lost'],
  ];
  status = signal('ready');
  page = 'home';
  open(box: HTMLDialogElement) {
    if (this.status() !== 'busy') {
      this.status.set('ready');
      box.querySelector('form')?.reset();
      const path = this.router.url.split(/[?#]/)[0];
      this.page =
        stories.find((s) => path === '/learn/story/' + s.id)?.id ??
        (['/home', '/learn', '/playground', '/debugger'].includes(path) ? path.slice(1) : 'lab');
    }
    this.lessonTitle.set(stories.find((story) => story.id === this.page)?.title ?? '');
    box.showModal();
  }
  async submit(form: HTMLFormElement) {
    if (this.status() === 'busy') return;
    const data = new FormData(form);
    this.status.set('busy');
    const saved = await this.service.send({
      kind: 'feedback',
      page: this.page,
      clarity: String(data.get('clarity')),
      obstacle: String(data.get('obstacle')),
    });
    if (saved && this.lessonTitle()) {
      this.service.savedLessons.update((ids) =>
        ids.includes(this.page) ? ids : [...ids, this.page],
      );
    }
    this.status.set(saved ? 'done' : 'error');
  }
}
