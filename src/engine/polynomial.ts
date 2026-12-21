import { leastSquares, batchStep } from './matrix';
import { Dataset } from './dataset';

export type Degree = 1 | 2 | 3;

// Least squares in an orthogonal basis. Scaling and a second orthogonalisation
// pass keep large offsets from dominating the low-degree polynomial columns.
export function fit(data: Dataset, degree: Degree) {
  const xs = data.map((p) => p.x);
  const lo = Math.min(...xs),
    span = Math.max(...xs) - lo;
  if (new Set(xs).size <= degree) return null;
  const scale = (x: number) => 2 * ((x - lo) / span) - 1;

  const evaluate = (a: number[], x: number) => a.reduceRight((sum, v) => sum * x + v, 0);
  const result = leastSquares(
    Array.from({ length: degree + 1 }, (_, k) => xs.map((x) => scale(x) ** k)),
    data.map((p) => p.y),
  );
  if (!result) return null;
  const predict = (x: number) => evaluate(result, scale(x));
  const loss = data.reduce((sum, p) => sum + (predict(p.x) - p.y) ** 2, 0) / data.length;
  return { predict, loss, scaled: result, lo, span };
}

export const powers = ['1', 'x', 'x²', 'x³'];
export const labels = ['b', 'w₁', 'w₂', 'w₃'];
export function features(x: number, degree: Degree) {
  return [1, x, x * x, x * x * x].slice(0, degree + 1);
}
export type Basis = { offset: number; span: number; scaled: boolean; coeff: number[] };
export function variable(x: number, basis: Basis) {
  return basis.scaled ? 2 * ((x - basis.offset) / basis.span) - 1 : x;
}
function dot(a: number[], b: number[]) {
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}

// Expand the fitted polynomial in x for the learner. Keep the conditioned
// basis when cancellation would destroy accuracy on offset datasets.
export function coefficients(data: Dataset, degree: Degree) {
  const fitted = fit(data, degree);
  if (!fitted) return null;
  const { lo, span, scaled } = fitted;
  const slope = 2 / span,
    shift = -1 - lo * slope;
  let raw = [scaled[degree]];
  for (let k = degree - 1; k >= 0; k--) {
    const next = Array(raw.length + 1).fill(0);
    next[0] = scaled[k];
    raw.forEach((v, i) => {
      next[i] += v * shift;
      next[i + 1] += v * slope;
    });
    raw = next;
  }
  const magnitude = Math.max(...data.map((p) => Math.abs(p.y))) || 1;
  const xmax = Math.max(...data.map((p) => Math.abs(p.x))) || 1;
  raw = raw.map((v, i) => (Math.abs(v) * xmax ** i < magnitude * 1e-14 ? 0 : v));
  const safe =
    raw.every(
      (v, i) =>
        Number.isFinite(v) && Math.abs(v) <= 1e30 && Math.abs(v) * xmax ** i <= 1e5 * magnitude,
    ) &&
    data.every(
      (p) => Math.abs(dot(raw, features(p.x, degree)) - fitted.predict(p.x)) <= 1e-10 * magnitude,
    );
  return { offset: lo, span, scaled: !safe, coeff: safe ? raw : scaled };
}
export function polynomialStep(data: Dataset, basis: Basis, weights: number[]) {
  const degree = (weights.length - 1) as Degree;
  const vector = (x: number) => features(variable(x, basis), degree);
  const predict = (x: number) => dot(weights, vector(x));
  const rows = data.map(({ x, y }) => {
    const values = vector(x),
      prediction = dot(weights, values);
    return { x, y, values, prediction, error: prediction - y };
  });
  return { data, basis, predict, ...batchStep(rows, weights) };
}
export type PolynomialStep = ReturnType<typeof polynomialStep>;
