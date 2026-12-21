import { FeedbackBox } from './feedback';
import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
@Component({
  selector: 'app-root',
  imports: [FeedbackBox, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  readonly screens = ['Home', 'Learn', 'Playground', 'Debugger'];
}
