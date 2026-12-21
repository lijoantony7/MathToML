import { points, Dataset } from './dataset';
export const initial = { w: 0, b: 0, step: 0 };
export type State = typeof initial;
export const errors = ({ w, b }: State, data: Dataset = points) =>
  data.map(({ x, y }) => w * x + b - y);
export const mse = (state: State, data: Dataset = points) =>
  errors(state, data).reduce((sum, e) => sum + e * e, 0) / data.length;
export function trace(state: State, rate = 0.05, data: Dataset = points) {
  const e = errors(state, data);
  const products = e.map((v, i) => v * data[i].x);
  const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
  const dw = (2 * sum(products)) / e.length,
    db = (2 * sum(e)) / e.length;
  const after = { w: state.w - rate * dw, b: state.b - rate * db, step: state.step + 1 };
  return {
    data,
    before: state,
    after,
    rate,
    e,
    products,
    dw,
    db,
    loss: mse(after, data),
    previousLoss: mse(state, data),
  };
}
export const advance = (state: State, rate = 0.05) => trace(state, rate).after;
