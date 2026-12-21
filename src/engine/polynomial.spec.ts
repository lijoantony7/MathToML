import { it, expect } from 'vitest';
import { fit } from './polynomial';
import { presets, parseCSV } from './dataset';
const data = presets[3].data;
it('recovers the known line and quadratic for x² + 2', () => {
  const line = fit(data, 1)!;
  expect(line.loss).toBeCloseTo(78, 10);
  expect(line.predict(0)).toBeCloseTo(-13, 10);
  for (const d of [2, 3] as const) {
    const curve = fit(data, d)!;
    expect(curve.loss).toBeLessThan(1e-20);
    expect(curve.predict(2.5)).toBeCloseTo(8.25, 10);
  }
});
it('fits cubic data with a large offset and repeated inputs', () => {
  const data = [-2, -1, 0, 1, 2, 2].map((t) => ({ x: 999990 + t, y: t ** 3 - 2 * t }));
  expect(fit(data, 3)!.predict(999990.5)).toBeCloseTo(-0.875, 10);
});
it('requires enough independent points', () => {
  const few = parseCSV('1,1\n1,2\n2,4');
  expect(fit(few, 2)).toBeNull();
  expect(fit(few, 1)!.predict(1)).toBeCloseTo(1.5);
});
