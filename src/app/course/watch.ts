import { Component, computed, signal, input, linkedSignal, OnDestroy } from '@angular/core';
import { cinema, learningPath } from '../../engine/cinema';

@Component({ selector: 'watch-learning', templateUrl: './watch.html', styleUrl: './watch.scss' })
export class WatchLearning implements OnDestroy {
  readonly Math = Math;
  price = input.required<number>();
  fee = input.required<number>();
  demo = signal(false);
  start = computed(() => (this.demo() ? { w: 1, b: 2 } : { w: this.price(), b: this.fee() }));
  frames = computed(() => learningPath(this.start().w, this.start().b));
  position = linkedSignal(() => {
    this.frames();
    return 0;
  });
  frame = computed(() => this.frames()[this.position()]);
  last = computed(() => this.frames().length - 1);
  bills = cinema;
  running = signal(false);
  private timer?: ReturnType<typeof setTimeout>;
  money(n: number) {
    return (n <= -0.005 ? '−' : '') + '£' + Math.abs(n).toFixed(2);
  }
  score(n: number) {
    return n === 0 ? '0' : n < 0.0001 ? '<0.0001' : String(+n.toFixed(4));
  }
  seek(n: number) {
    this.pause();
    this.position.set(Math.max(0, Math.min(this.last(), n)));
  }
  pause() {
    clearTimeout(this.timer);
    this.running.set(false);
  }
  play() {
    if (this.running()) {
      this.pause();
      return;
    }
    if (!this.last()) return;
    if (this.position() === this.last()) this.seek(0);
    this.running.set(true);
    const tick = () => {
      const i = this.position();
      this.position.set(Math.min(this.last(), i + (i < 4 ? 1 : i < 20 ? 2 : 6)));
      if (this.position() === this.last()) this.pause();
      else this.timer = setTimeout(tick, i < 4 ? 1200 : 300);
    };
    tick();
  }
  reset() {
    this.pause();
    this.demo.set(false);
    this.position.set(0);
  }
  ngOnDestroy() {
    this.pause();
  }
}
