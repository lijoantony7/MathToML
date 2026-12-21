import { Dataset } from './dataset';
import { Degree, fit } from './polynomial';

// Fixed disjoint observations keep the validation and test tasks identical
// while learners add examples to the training set.
function observations(xs: number[], noise: number[]): Dataset {
  return xs.map((x, i) => ({ x, y: (x * x) / 4 + 2 + noise[i] }));
}
const pool = observations(
  [-6, -2, 2, 6, -5, 1, 4, -4, -1, 5],
  [1, -2, 2, -1, -0.6, 0.3, -0.4, 0.3, 0.1, 0.5],
);
export const validation = observations([-4.5, -3, 0, 3, 4.5], [0.2, -0.3, 0.1, 0.2, -0.2]);
export const testSet = observations([-5.5, -2.5, -0.5, 1.5, 5.5], [-0.2, 0.2, -0.3, 0.1, 0.4]);
export const sizes = [4, 7, 10] as const;
export type Size = (typeof sizes)[number];
export function training(size: Size) {
  return pool.slice(0, size);
}
export function score(data: Dataset, predict: (x: number) => number) {
  const rows = data.map(({ x, y }) => {
    const prediction = predict(x);
    return { x, y, prediction, squared: (prediction - y) ** 2 };
  });
  return { rows, mse: rows.reduce((sum, r) => sum + r.squared, 0) / rows.length };
}
export function candidates(data: Dataset) {
  return ([1, 2, 3] as Degree[]).map((degree) => {
    const model = fit(data, degree);
    if (!model) throw Error('The training set needs four distinct inputs.');
    return { degree, predict: model.predict, loss: model.loss };
  });
}
export function validateModels(models: ReturnType<typeof candidates>, data: Dataset) {
  const results = models.map((m) => score(data, m.predict));
  const best = results.reduce((best, r, i) => (r.mse < results[best].mse ? i : best), 0);
  return { results, best };
}
