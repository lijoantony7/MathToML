import { trace } from './regression';

export const cinema = [
  { x: 1, y: 3 },
  { x: 4, y: 9 },
] as const;
export const rate = 0.05;

// Each frame describes the current guess and the update that would follow it.
export function learningPath(w: number, b: number) {
  const frames = [trace({ w, b, step: 0 }, rate, cinema)];
  while (frames.length < 401) {
    const last = frames[frames.length - 1];
    if (last.e.every((error) => Math.abs(error) < 0.005)) break;
    frames.push(trace(last.after, rate, cinema));
  }
  return frames;
}
