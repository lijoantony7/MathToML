import { Feedback, CountChoice } from '../feedback';
import { Progress } from './progress';
import { WordHelp } from './glossary';
import {
  Component,
  inject,
  signal,
  effect,
  untracked,
  afterNextRender,
  Injector,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { stories } from './catalog';

@Component({
  imports: [RouterLink, CountChoice],
  styleUrl: './course.scss',
  templateUrl: './index.html',
})
export class Course {
  stories = stories;
  progress = inject(Progress);
  confirm = signal(false);
}
@Component({
  imports: [RouterLink, WordHelp],
  styleUrl: './course.scss',
  templateUrl: './story.html',
})
export class StoryPage {
  index = inject(ActivatedRoute).snapshot.data['index'] as number;
  story = stories[this.index];
  next = stories[this.index + 1];
  progress = inject(Progress);
  place = this.progress.state().places[this.story.id];
  depth = signal(0);
  labels = ['Guess', 'Try it', 'Use it'];
  step = signal(this.place?.done ? 0 : (this.place?.step ?? 0));
  shown = signal(false);
  value = signal(this.place?.value ?? this.story.activity.start);
  feedback = inject(Feedback);
  constructor() {
    this.feedback.count(this.story.id, 'open');
    effect(() => {
      const step = this.step(),
        value = this.value();
      untracked(() => this.progress.save(this.story.id, step, value));
    });
  }
  finish() {
    this.feedback.count(this.story.id, 'finish');
    this.progress.save(this.story.id, this.step(), this.value(), true);
  }
  reveal(el: HTMLElement) {
    this.shown.update((v) => !v);
    if (this.shown())
      afterNextRender(() => el.scrollIntoView?.({ block: 'nearest' }), { injector: this.injector });
  }
  injector = inject(Injector);
  go(i: number, heading: HTMLElement) {
    this.depth.set(0);
    this.step.set(i);
    this.shown.set(false);
    afterNextRender(
      () => {
        heading.focus({ preventScroll: true });
        heading.scrollIntoView?.({ block: 'start' });
      },
      { injector: this.injector },
    );
  }
}
