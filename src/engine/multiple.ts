import { numeric, maxRows } from './dataset';
import { batchStep, leastSquares } from './matrix';

export const delivery = `km,stops,minutes
2,1,12
2,3,18
4,1,16
5,2,21
7,4,31
8,2,27`;

export function parseMultiple(text: string) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => l.split(',').map((s) => s.trim()));
  const names = lines.shift()!;
  if (
    names.length < 3 ||
    names.length > 7 ||
    new Set(names).size !== names.length ||
    names.some((n) => !/^\p{L}[\p{L}\d _-]{0,23}$/u.test(n))
  )
    throw Error(
      'Start with distinct column names for 2–6 inputs and one target, separated by commas. Start each name with a letter.',
    );
  if (lines.length < names.length || lines.length > maxRows)
    throw Error('Use ' + names.length + ' to 500 observations for these columns.');
  const rows = lines.map((line, i) => {
    const values = line.map(numeric);
    if (
      values.length !== names.length ||
      values.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e6)
    )
      throw Error(
        'Observation ' + (i + 1) + ' needs ' + names.length + ' numbers within ±1,000,000.',
      );
    const y = values.pop()!;
    return { values: [1, ...values], y };
  });
  return fitRows(names, rows);
}
export function fitRows(names: string[], rows: { values: number[]; y: number }[]) {
  if (rows.length < names.length) throw Error('Too few training rows for this many inputs.');
  const columns = names.map((_, j) => rows.map((r) => r.values[j]));
  const shifts = columns.map((c, j) => (j ? Math.min(...c) : 0));
  const scales = columns.map((c, j) => Math.max(...c) - shifts[j] || 1);
  const fit = leastSquares(
    columns.map((c, j) => c.map((v) => (v - shifts[j]) / scales[j])),
    rows.map((r) => r.y),
  );
  if (!fit)
    throw Error(
      'Cannot separate these weights. Vary each input independently and remove constant or redundant columns.',
    );
  const coeff = fit.map((v, j) => v / scales[j]);
  coeff[0] -= coeff.reduce((s, w, j) => s + w * shifts[j], 0);
  const magnitude = Math.max(1, ...rows.map((r) => Math.abs(r.y)));
  if (
    coeff.some(
      (v, j) =>
        !Number.isFinite(v) ||
        Math.abs(v) > 1e30 ||
        Math.abs(v) * Math.max(...columns[j].map(Math.abs)) > 1e6 * magnitude,
    )
  )
    throw Error('Centre or rescale these inputs for a reliable fit.');
  // Prefer an exact integer solution only when it reproduces every target exactly.
  const rounded = coeff.map(Math.round);
  const exact = rows.every((r) => r.values.reduce((sum, v, j) => sum + v * rounded[j], 0) === r.y);
  return {
    rows,
    coeff: exact ? rounded : coeff,
    terms: ['1', ...names.slice(0, -1)],
    target: names.at(-1)!,
  };
}
export function multipleStep(data: ReturnType<typeof parseMultiple>, weights: number[]) {
  const rows = data.rows.map((r) => {
    const prediction = r.values.reduce((s, v, j) => s + v * weights[j], 0);
    return { ...r, prediction, error: prediction - r.y };
  });
  return { multiple: true as const, ...batchStep(rows, weights) };
}
export type MultipleStep = ReturnType<typeof multipleStep> & {
  basisInfo: import('./scaling').Transform;
  original: ReturnType<typeof parseMultiple>['rows'];
};
