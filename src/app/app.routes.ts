import { Receipts } from './course/receipts';
import { Course, StoryPage } from './course/course';
import { stories } from './course/catalog';
import { TuningLesson } from './tuning-lesson';
import { RegularisationLesson } from './regularisation-lesson';
import { MetricsLesson } from './metrics-lesson';
import { Holdout } from './holdout';
import { ScalingLesson } from './scaling-lesson';
import { Routes } from '@angular/router';
import { Home, Learn } from './lesson';
import { Playground } from './playground';
import { DebuggerView } from './debugger';
export const routes: Routes = [
  { path: 'home', component: Home },
  { path: 'learn', component: Course },
  { path: 'learn/receipts', component: Receipts, title: 'Match the receipts · MathToML' },
  ...stories.map((story, index) => ({
    path: 'learn/story/' + story.id,
    component: StoryPage,
    data: { index },
    title: story.title + ' · MathToML',
  })),
  { path: 'learn/predictions', component: Learn },
  { path: 'learn/scaling', component: ScalingLesson },
  { path: 'learn/testing', component: Holdout },
  { path: 'learn/metrics', component: MetricsLesson },
  { path: 'learn/regularisation', component: RegularisationLesson },
  { path: 'learn/tuning', component: TuningLesson },
  { path: 'playground', component: Playground },
  { path: 'debugger', component: DebuggerView },
  { path: '**', redirectTo: 'home' },
];
