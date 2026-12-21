import { PolynomialStep, labels, fit, Degree } from '../engine/polynomial';
export const stages = [
  'F = [[t**k for k in range(len(w))] for t in z]',
  'pred = [dot(w, row) for row in F]',
  'err = [p-a for p,a in zip(pred,y)]',
  'loss = dot(err, err) / n',
  'grad = [2 * dot(err, col) / n for col in zip(*F)]',
  'updated = [a-rate*g for a,g in zip(w, grad)]',
  'next_loss = sum((dot(updated,r)-a)**2 for r,a in zip(F,y)) / n',
];
export function polyProgram(m: PolynomialStep) {
  return [
    'import json',
    'x = ' + JSON.stringify(m.data.map((p) => p.x)),
    'y = ' + JSON.stringify(m.data.map((p) => p.y)),
    'w = ' + JSON.stringify(m.weights),
    'n = len(x)',
    'dot = lambda a,b: sum(u*v for u,v in zip(a,b))',
    'lo, span = min(x), max(x)-min(x)',
    'u = [2*((t-lo)/span)-1 for t in x]',
    m.basis.scaled ? 'z = u' : 'z = x',
    stages[0],
    'rate = 0.5 / (sum(dot(r,r) for r in F) / n)',
    ...stages.slice(1),
    '# Fit the straight line independently',
    'um, ym = sum(u)/n, sum(y)/n',
    'slope = sum((t-um)*(a-ym) for t,a in zip(u,y))/sum((t-um)**2 for t in u)',
    'line_loss = sum((ym+slope*(t-um)-a)**2 for t,a in zip(u,y))/n',
    '# Project the targets onto the polynomial feature space independently',
    'basis, residual = [], list(y)',
    'for k in range(len(w)):',
    '    v = [t**k for t in u]',
    '    for _ in range(2):',
    '        for q in basis:',
    '            proj = dot(v,q)',
    '            v = [a-proj*b for a,b in zip(v,q)]',
    '    norm = dot(v,v)**0.5',
    '    q = [a/norm for a in v]',
    '    basis.append(q)',
    '    weight = dot(q,residual)',
    '    residual = [a-weight*b for a,b in zip(residual,q)]',
    'best_loss = dot(residual,residual)/n',
    'result = json.dumps([loss, next_loss, line_loss, best_loss] + grad + updated + pred)',
    'print(result)',
    'result',
  ].join('\n');
}
export function expectedPoly(m: PolynomialStep) {
  return {
    labels: [
      'MSE',
      'Next MSE',
      'Best line MSE',
      'Best degree MSE',
      ...m.weights.map((_, i) => 'Gradient ' + labels[i]),
      ...m.weights.map((_, i) => 'Next ' + labels[i]),
      ...m.rows.map((_, i) => 'Prediction ' + (i + 1)),
    ],
    values: [
      m.loss,
      m.nextLoss,
      fit(m.data, 1)!.loss,
      fit(m.data, (m.weights.length - 1) as Degree)!.loss,
      ...m.gradient,
      ...m.after,
      ...m.rows.map((r) => r.prediction),
    ],
  };
}

import { MultipleStep } from '../engine/multiple';
export const multipleStages = ['F = [[1] + row for row in X]', ...stages.slice(1)];
export function multipleProgram(m: MultipleStep) {
  return [
    'import json',
    'X = ' + JSON.stringify(m.rows.map((r) => r.values.slice(1))),
    'y = ' + JSON.stringify(m.rows.map((r) => r.y)),
    'w = ' + JSON.stringify(m.weights),
    'n = len(X)',
    'dot = lambda a,b: sum(u*v for u,v in zip(a,b))',
    multipleStages[0],
    'rate = 0.5 / (sum(dot(r,r) for r in F) / n)',
    ...multipleStages.slice(1),
    'result = json.dumps([loss,next_loss] + grad + updated + pred)',
    'print(result)',
    'result',
  ].join('\n');
}
export function expectedMultiple(m: MultipleStep) {
  const terms = m.weights.map((_, i) => (i ? 'w' + i : 'b'));
  return {
    labels: [
      'MSE',
      'Next MSE',
      ...terms.map((t) => 'Gradient ' + t),
      ...terms.map((t) => 'Next ' + t),
      ...m.rows.map((_, i) => 'Prediction ' + (i + 1)),
    ],
    values: [m.loss, m.nextLoss, ...m.gradient, ...m.after, ...m.rows.map((r) => r.prediction)],
  };
}
