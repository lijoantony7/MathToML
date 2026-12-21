export type Observation = Readonly<{ y: number; prediction: number }>;
export const measures = [
  {
    key: 'mae',
    label: 'MAE',
    name: 'Mean absolute error',
    unit: 'min',
    help: 'Ignore early or late signs and average the sizes of the misses. Each extra minute counts equally.',
  },
  {
    key: 'mse',
    label: 'MSE',
    name: 'Mean squared error',
    unit: 'min²',
    help: 'Square each miss and average the squares. A miss twice as large contributes four times as much.',
  },
  {
    key: 'rmse',
    label: 'RMSE',
    name: 'Root mean squared error',
    unit: 'min',
    help: 'Take the square root of MSE to get back to the original units. Large misses still carry extra weight.',
  },
  {
    key: 'r2',
    label: 'R²',
    name: 'Coefficient of determination',
    unit: '',
    help: 'Compare squared errors with always guessing the mean of the actual values in these rows. A perfect fit scores 1. Matching the mean baseline scores 0. A worse result is negative.',
  },
] as const;
export function metrics(rows: readonly Observation[]) {
  const n = rows.length;
  if (!n) throw Error('At least one observation is required.');
  const first = rows[0].y;
  const mean = first + rows.reduce((s, r) => s + (r.y - first), 0) / n;
  let absolute = 0,
    squared = 0,
    baseline = 0;
  for (const { y, prediction } of rows) {
    if (!Number.isFinite(y) || !Number.isFinite(prediction))
      throw Error('Use finite observations and predictions.');
    const e = prediction - y;
    absolute += Math.abs(e);
    squared += e * e;
    baseline += (y - mean) ** 2;
  }
  const mse = squared / n;
  return {
    mean,
    absolute,
    squared,
    baseline,
    mae: absolute / n,
    mse,
    rmse: Math.sqrt(mse),
    r2: baseline === 0 ? null : 1 - squared / baseline,
    n,
  };
}
export type Scores = ReturnType<typeof metrics>;
export function arithmetic(
  s: Scores,
  key: (typeof measures)[number]['key'],
  fmt: (x: number) => string,
) {
  switch (key) {
    case 'mae':
      return fmt(s.absolute) + ' ÷ ' + s.n;
    case 'mse':
      return fmt(s.squared) + ' ÷ ' + s.n;
    case 'rmse':
      return '√(' + fmt(s.mse) + ')';
    case 'r2':
      return s.r2 === null
        ? 'All actual values are equal. The baseline error is zero, so R² is undefined.'
        : '1 − ' + fmt(s.squared) + ' ÷ ' + fmt(s.baseline);
  }
}
