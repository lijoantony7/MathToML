import { fitRows, parseMultiple } from './multiple';
import { Data, prepare, fitPenalty, validationLoss } from './regularisation';

export const practice = parseMultiple(`km,stops,stickers,minutes
2,3,1,19
4,1,2,14
6,2,0,25
3,2,1,14
7,4,2,33
5,1,0,17
2,2,2,18
8,1,1,22
4,4,0,26
3,3,2,18
7,1,0,24
5,3,1,23
6,1,2,18
4,3,1,26
1,2,0,11
8,3,2,31
6,4,1,26
3,1,0,16
5,2,2,19
1,4,1,20`);
// Kept outside search(). Only the refitted winner is evaluated here.
const exam = [
  [1, 2, 1, 1, 13],
  [1, 7, 2, 2, 24],
  [1, 4, 2, 0, 18],
  [1, 5, 4, 1, 29],
  [1, 3, 4, 2, 23],
].map((row) => ({ values: row.slice(0, -1), y: row[4] }));
export const algorithms = ['Ridge', 'Lasso', 'Elastic Net'] as const;
export type Algorithm = (typeof algorithms)[number];
export const grid = [0, 0.01, 0.05, 0.1, 0.25, 0.5, 1, 2];

export function partition(n: number, k: number) {
  if (!Number.isInteger(k) || k < 2 || k > n)
    throw Error('Choose fewer folds or add more observations.');
  // Reproducible Fisher-Yates shuffle. Every candidate sees identical folds.
  const ids = Array.from({ length: n }, (_, i) => i);
  let seed = 42;
  for (let i = n - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return Array.from({ length: k }, (_, fold) => ({
    train: ids.filter((_, i) => i % k !== fold),
    check: ids.filter((_, i) => i % k === fold),
  }));
}

export function foldsFor(data: Data, k: number) {
  const names = [...data.terms.slice(1), data.target];
  return partition(data.rows.length, k).map(({ train, check }, i) => {
    try {
      const fit = prepare(
        fitRows(
          names,
          train.map((j) => data.rows[j]),
        ),
      );
      return { train, check, fit, held: check.map((j) => data.rows[j]) };
    } catch {
      throw Error(
        'Fold ' +
          (i + 1) +
          ' needs more independent training examples. Try more folds or add varied rows.',
      );
    }
  });
}
export function search(folds: ReturnType<typeof foldsFor>, method: Algorithm) {
  const ranked = grid.map((lambda) => {
    const losses = folds.map(({ fit, held }) => {
      const model = fitPenalty(fit, method, lambda, 0.5);
      if (!model.converged)
        throw Error('A fit did not converge. Try Ridge or check for strongly related inputs.');
      return validationLoss(fit, model.weights, held);
    });
    return { lambda, losses, mean: losses.reduce((s, v) => s + v, 0) / losses.length };
  });
  const best = ranked.reduce((a, b) => (b.mean < a.mean ? b : a));
  return { ranked, best, method };
}
export function finalExam(result: ReturnType<typeof search>) {
  const p = prepare(practice);
  const model = fitPenalty(p, result.method, result.best.lambda, 0.5);
  if (!model.converged) throw Error('Final fit did not converge.');
  return { model, mse: validationLoss(p, model.weights, exam) };
}
