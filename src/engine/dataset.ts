export type Point = Readonly<{ x: number; y: number }>;
export type Dataset = readonly Point[];
export const points: Dataset = [0, 1, 2, 3, 4].map((x) => ({ x, y: 2 * x }));
export const presets = [
  { name: 'Double the input', data: points },
  { name: 'Downward trend', data: [-3, -2, -1, 0, 1, 2, 3].map((x) => ({ x, y: 1 - 2 * x })) },
  { name: 'Noisy measurements', data: [3, 4, 7, 6, 11, 11, 14, 13].map((y, x) => ({ x, y })) },
  { name: 'Quadratic curve', data: Array.from({ length: 11 }, (_, x) => ({ x, y: x * x + 2 })) },
];
export const maxRows = 500;
export function validate(data: Dataset) {
  if (data.length < 2 || data.length > maxRows) throw Error('Use 2 to 500 points.');
  data.forEach(({ x, y }, i) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.max(Math.abs(x), Math.abs(y)) > 1e6)
      throw Error('Row ' + (i + 1) + ' needs two finite numbers between −1,000,000 and 1,000,000.');
  });
  if (data.every((p) => p.x === data[0].x))
    throw Error('Use at least two different x values to fit a line.');
}
export function numeric(text: string) {
  const s = text.trim();
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s) ? Number(s) : NaN;
}
export function parseCSV(text: string): Dataset {
  const data: Point[] = [];
  let first = true;
  for (const [i, line] of text.split(/\r\n?|\n/).entries()) {
    if (!line.trim()) continue;
    const fields = line.split(',').map((s) =>
      s
        .trim()
        .replace(/^"([^"]*)"$/, '$1')
        .trim(),
    );
    if (fields.length !== 2)
      throw Error('Line ' + (i + 1) + ' needs exactly two comma-separated columns.');
    const [x, y] = fields.map(numeric);
    if (first && fields[0].toLowerCase() === 'x' && fields[1].toLowerCase() === 'y') {
      first = false;
      continue;
    }
    first = false;
    if (!Number.isFinite(x) || !Number.isFinite(y))
      throw Error('Line ' + (i + 1) + ' needs two numbers. The optional header is x,y.');
    data.push({ x, y });
    if (data.length > maxRows) throw Error('Use at most 500 points.');
  }
  validate(data);
  return data;
}
// For MSE the largest eigenvalue of XᵀX/n is bounded by its trace.
// Include the constant bias column so the rate stays stable after imports.
export function rateLimit(data: Dataset) {
  return Math.min(0.14, 0.98 / (1 + data.reduce((s, p) => s + p.x * p.x, 0) / data.length));
}
export function format(n: number) {
  return n !== 0 && (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e5)
    ? n.toExponential(3)
    : String(+n.toFixed(6));
}
