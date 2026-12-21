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
  const dot = (a: number[], b: number[]) => a.reduce((sum, v, i) => sum + v * b[i], 0);
  const evaluate = (a: number[], x: number) => a.reduceRight((sum, v) => sum * x + v, 0);
  const basis: { values: number[]; coeff: number[] }[] = [];
  const result: number[] = Array(degree + 1).fill(0);
  const targets = data.map((p) => p.y);
  for (let k = 0; k <= degree; k++) {
    let values = xs.map((x) => scale(x) ** k);
    let coeff = result.map((_, i) => Number(i === k));
    for (let pass = 0; pass < 2; pass++) {
      for (const q of basis) {
        const projection = dot(values, q.values);
        values = values.map((v, i) => v - projection * q.values[i]);
        coeff = coeff.map((v, i) => v - projection * q.coeff[i]);
      }
    }
    const norm = Math.sqrt(dot(values, values));
    if (norm < 1e-10 * Math.sqrt(data.length)) return null;
    const q = { values: values.map((v) => v / norm), coeff: coeff.map((v) => v / norm) };
    basis.push(q);
    const weight = dot(q.values, targets);
    q.coeff.forEach((v, i) => (result[i] += weight * v));
  }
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
  const average = (fn: (row: (typeof rows)[number]) => number) =>
    rows.reduce((s, r) => s + fn(r), 0) / rows.length;
  const loss = average((r) => r.error * r.error);
  const gradient = weights.map((_, j) => 2 * average((r) => r.error * r.values[j]));
  // Bound the MSE step size using the trace of the feature Gram matrix.
  const rate = 0.5 / average((r) => dot(r.values, r.values));
  const after = weights.map((w, j) => w - rate * gradient[j]);
  const nextLoss = average((r) => (dot(after, r.values) - r.y) ** 2);
  return { data, basis, weights, predict, rows, loss, gradient, rate, after, nextLoss };
}
export type PolynomialStep = ReturnType<typeof polynomialStep>;
