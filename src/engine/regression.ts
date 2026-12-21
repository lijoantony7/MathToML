export const points = [0, 1, 2, 3, 4].map((x) => ({ x, y: 2 * x }));
export const initial = { w: 0, b: 0, step: 0 };
type State = typeof initial;
export const errors = ({ w, b }: State) => points.map(({ x, y }) => w * x + b - y);
export const mse = (state: State) =>
  errors(state).reduce((sum, e) => sum + e * e, 0) / points.length;
export function advance(state: State) {
  const e = errors(state);
  const dw = (2 * e.reduce((s, v, i) => s + v * points[i].x, 0)) / e.length;
  const db = (2 * e.reduce((s, v) => s + v, 0)) / e.length;
  return { w: state.w - 0.05 * dw, b: state.b - 0.05 * db, step: state.step + 1 };
}
