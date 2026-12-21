import { parseMultiple } from './multiple';
import { scaled, transform } from './scaling';

export type Data = ReturnType<typeof parseMultiple>;
export const deliveries = parseMultiple(`km,stops,stickers,minutes
2,1,0,11
2,1,2,13
2,3,0,17
2,3,2,19
6,1,0,19
6,1,2,21
6,3,0,25
6,3,2,27`);
// Keep the same distance and stop effects without the accidental sticker effect.
export const fresh = [3, 5].flatMap((km) =>
  [1, 2, 3].flatMap((stops) =>
    [0, 2].map((stickers) => ({
      values: [1, km, stops, stickers],
      y: 5 + 2 * km + 3 * stops,
    })),
  ),
);
export const methods = ['Ordinary', 'Ridge', 'Lasso', 'Elastic Net'] as const;
export type Method = (typeof methods)[number];

// Precompute column products once per dataset. All fits use the training scale.
export function prepare(data: Data) {
  const basis = transform(data, 'Z-score');
  const { rows, coeff } = scaled(data, basis);
  const n = rows.length;
  const gram = coeff.map((_, j) =>
    coeff.map((_, k) => rows.reduce((s, r) => s + r.values[j] * r.values[k], 0) / n),
  );
  const cross = coeff.map((_, j) => rows.reduce((s, r) => s + r.values[j] * r.y, 0) / n);
  return { basis, gram, cross, coeff, rows };
}
export type Prepared = ReturnType<typeof prepare>;
export function soft(value: number, threshold: number) {
  return Math.abs(value) <= threshold ? 0 : Math.sign(value) * (Math.abs(value) - threshold);
}
// Minimise MSE/2 + lambda*(mix*L1 + (1-mix)*L2²/2) by cyclic coordinate descent.
export function fitPenalty(p: Prepared, method: Method, strength: number, mix: number) {
  if (!Number.isFinite(strength) || strength < 0 || !Number.isFinite(mix) || mix < 0 || mix > 1)
    throw Error('Invalid penalty');
  const lambda = method === 'Ordinary' ? 0 : strength;
  const ratio = method === 'Lasso' ? 1 : method === 'Elastic Net' ? mix : 0;
  const { gram, cross, coeff } = p;
  const weights = lambda === 0 ? coeff.slice() : coeff.map(() => 0);
  let converged = lambda === 0;
  for (let iteration = 0; !converged && iteration < 3000; iteration++) {
    let delta = 0;
    for (let j = 0; j < weights.length; j++) {
      const residual =
        cross[j] - gram[j].reduce((s, g, k) => (j === k ? s : s + g * weights[k]), 0);
      const next =
        j === 0 ? residual : soft(residual, lambda * ratio) / (gram[j][j] + lambda * (1 - ratio));
      delta = Math.max(delta, Math.abs(next - weights[j]) / (1 + Math.abs(next)));
      weights[j] = next;
    }
    converged = delta < 1e-11;
  }
  const slopes = weights.slice(1);
  const l1 = slopes.reduce((s, w) => s + Math.abs(w), 0);
  const l2 = slopes.reduce((s, w) => s + w * w, 0);
  const penalty = lambda * (ratio * l1 + ((1 - ratio) * l2) / 2);
  const mse =
    p.rows.reduce(
      (sum, r) => sum + (r.values.reduce((s, v, j) => s + v * weights[j], 0) - r.y) ** 2,
      0,
    ) / p.rows.length;
  return { method, weights, mse, penalty, objective: mse / 2 + penalty, converged, ratio };
}
export function validationLoss(p: Prepared, weights: number[], rows: Data['rows']) {
  const { offset, divisor } = p.basis;
  return (
    rows.reduce(
      (sum, r) =>
        sum +
        (r.values.reduce((s, v, j) => s + weights[j] * ((v - offset[j]) / divisor[j]), 0) - r.y) **
          2,
      0,
    ) / rows.length
  );
}
