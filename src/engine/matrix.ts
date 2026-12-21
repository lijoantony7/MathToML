function dot(a: number[], b: number[]) {
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}

// Two-pass modified Gram-Schmidt. Track each orthonormal vector in
// the original column basis so we can return the fitted coefficients.
export function leastSquares(columns: number[][], targets: number[]) {
  const basis: { values: number[]; coeff: number[] }[] = [];
  const result: number[] = Array(columns.length).fill(0);

  for (let k = 0; k < columns.length; k++) {
    let values = columns[k];
    let coeff = result.map((_, i) => Number(i === k));
    for (let pass = 0; pass < 2; pass++) {
      for (const q of basis) {
        const projection = dot(values, q.values);
        values = values.map((v, i) => v - projection * q.values[i]);
        coeff = coeff.map((v, i) => v - projection * q.coeff[i]);
      }
    }
    const norm = Math.sqrt(dot(values, values));
    if (norm < 1e-10 * Math.sqrt(targets.length)) return null;
    const q = { values: values.map((v) => v / norm), coeff: coeff.map((v) => v / norm) };
    basis.push(q);
    const weight = dot(q.values, targets);
    q.coeff.forEach((v, i) => (result[i] += weight * v));
  }

  return result;
}
export function batchStep<T extends { error: number; values: number[]; y: number }>(
  rows: T[],
  weights: number[],
) {
  const average = (fn: (row: (typeof rows)[number]) => number) =>
    rows.reduce((s, r) => s + fn(r), 0) / rows.length;
  const loss = average((r) => r.error * r.error);
  const gradient = weights.map((_, j) => 2 * average((r) => r.error * r.values[j]));
  // Bound the MSE step size using the trace of the feature Gram matrix.
  const rate = 0.5 / average((r) => dot(r.values, r.values));
  const after = weights.map((w, j) => w - rate * gradient[j]);
  const nextLoss = average((r) => (dot(after, r.values) - r.y) ** 2);
  return { weights, rows, loss, gradient, rate, after, nextLoss };
}
