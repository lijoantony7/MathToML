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
  return { predict, loss };
}
