import { computed, Injectable, signal } from '@angular/core';
import { stories } from './catalog';
export const key = 'mathtoml.course.v1';
export type Place = { step: number; value: number; done: boolean };
type State = { last: string; places: Record<string, Place> };
const blank = (): State => ({ last: '', places: {} });
export function restore(text: string | null) {
  const state = blank();
  if (!text) return state;
  try {
    const data = JSON.parse(text);
    for (const { id, activity: a } of stories) {
      const p = data?.places?.[id];
      if (
        p &&
        [0, 1, 2].includes(p.step) &&
        Number.isInteger(p.value) &&
        p.value >= a.min &&
        p.value <= a.max
      ) {
        state.places[id] = { step: p.step, value: p.value, done: p.done === true };
        if (id === data.last) state.last = id;
      }
    }
  } catch {
    return blank();
  }
  return state;
}
@Injectable({ providedIn: 'root' })
export class Progress {
  state = signal(blank());
  temporary = signal(false);
  count = computed(() => Object.values(this.state().places).filter((p) => p.done).length);
  resume = computed(() => {
    const s = this.state();
    return (
      stories.find((t) => t.id === s.last && !s.places[t.id]?.done) ??
      stories.find((t) => !s.places[t.id]?.done)
    );
  });
  constructor() {
    try {
      this.state.set(restore(localStorage.getItem(key)));
    } catch {
      this.temporary.set(true);
    }
  }
  save(id: string, step: number, value: number, done = false) {
    const prev = this.state().places;
    const state = {
      last: id,
      places: { ...prev, [id]: { step, value, done: done || !!prev[id]?.done } },
    };
    this.state.set(state);
    try {
      localStorage.setItem(key, JSON.stringify(state));
      this.temporary.set(false);
    } catch {
      this.temporary.set(true);
    }
  }
  clear() {
    this.state.set(blank());
    try {
      localStorage.removeItem(key);
    } catch {
      this.temporary.set(true);
    }
  }
}
