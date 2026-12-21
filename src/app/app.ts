import { Component, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { points, initial, advance, mse } from '../engine/regression';
@Component({
  selector: 'app-root',
  imports: [DecimalPipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly state = signal(initial);
  readonly points = points;
  readonly loss = mse;
  next() {
    this.state.update(advance);
  }
  reset() {
    this.state.set(initial);
  }
}
