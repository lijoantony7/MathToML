import { multipleStep, parseMultiple } from './multiple';

export const units = `metres,stops,minutes
2000,1,12
2000,3,18
4000,1,16
5000,2,21
7000,4,31
8000,2,27`;
export const modes = ['Original', 'Min–max', 'Z-score'] as const;
export type Mode = (typeof modes)[number];
type Data = ReturnType<typeof parseMultiple>;
export type Transform = { mode: Mode; offset: number[]; divisor: number[] };
export function transform(data: Data, mode: Mode): Transform {
  const offset = data.terms.map(() => 0),
    divisor = data.terms.map(() => 1);
  if (mode !== 'Original')
    for (let j = 1; j < data.terms.length; j++) {
      const x = data.rows.map((r) => r.values[j]);
      const lo = Math.min(...x),
        span = Math.max(...x) - lo;
      if (mode === 'Min–max') {
        offset[j] = lo;
        divisor[j] = span;
      } else {
        // Sum differences from the minimum to avoid losing small variations.
        const mean = lo + x.reduce((s, v) => s + (v - lo), 0) / x.length;
        offset[j] = mean;
        const size = Math.max(...x.map((v) => Math.abs(v - mean)));
        divisor[j] =
          size * Math.sqrt(x.reduce((s, v) => s + ((v - mean) / size) ** 2, 0) / x.length);
      }
      if (!(divisor[j] > 0)) throw Error('Cannot scale a constant column.');
    }
  return { mode, offset, divisor };
}
// Substitute x = offset + divisor * z into the old equation.
export function convert(weights: number[], from: Transform, to: Transform) {
  const result = weights.slice();
  for (let j = 1; j < weights.length; j++) {
    result[0] += weights[j] * ((to.offset[j] - from.offset[j]) / from.divisor[j]);
    result[j] = weights[j] * (to.divisor[j] / from.divisor[j]);
  }
  return result;
}
export function scaled(data: Data, t: Transform) {
  const rows = data.rows.map((r) => ({
    ...r,
    values: r.values.map((v, j) => (v - t.offset[j]) / t.divisor[j]),
  }));
  const terms = data.terms.map((name, j) =>
    !j || t.mode === 'Original' ? name : (t.mode === 'Min–max' ? 'minmax' : 'z') + '(' + name + ')',
  );
  return { ...data, rows, terms, coeff: convert(data.coeff, transform(data, 'Original'), t) };
}
export function trainingCurves(data: Data, steps: number) {
  return modes.map((mode) => {
    const d = scaled(data, transform(data, mode));
    let m = multipleStep(
      d,
      d.coeff.map(() => 0),
    );
    const losses = [m.loss];
    for (let i = 0; i < steps; i++) {
      losses.push(m.nextLoss);
      if (i + 1 < steps) m = multipleStep(d, m.after);
    }
    return { mode, start: losses[0], losses, rate: m.rate };
  });
}
