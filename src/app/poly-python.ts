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
export function multipleStages(mode: MultipleStep['basisInfo']['mode']) {
  const build =
    mode === 'Original'
      ? 'F = [[1] + row for row in X]'
      : [
          'cols = list(zip(*X))',
          ...(mode === 'Min–max'
            ? ['offset = [min(c) for c in cols]', 'scale = [max(c)-min(c) for c in cols]']
            : [
                'offset = [min(c)+sum(v-min(c) for v in c)/n for c in cols]',
                'def std(c,mu):',
                '    size = max(abs(v-mu) for v in c)',
                '    return size*(sum(((v-mu)/size)**2 for v in c)/n)**0.5',
                'scale = [std(c,mu) for c,mu in zip(cols,offset)]',
              ]),
          'F = [[1]+[(v-o)/s for v,o,s in zip(row,offset,scale)] for row in X]',
        ].join('\n');
  return [build, ...stages.slice(1)];
}
export function multipleProgram(m: MultipleStep) {
  return [
    'import json',
    'X = ' + JSON.stringify(m.original.map((r) => r.values.slice(1))),
    'y = ' + JSON.stringify(m.rows.map((r) => r.y)),
    'w = ' + JSON.stringify(m.weights),
    'n = len(X)',
    'dot = lambda a,b: sum(u*v for u,v in zip(a,b))',
    multipleStages(m.basisInfo.mode)[0],
    'rate = 0.5 / (sum(dot(r,r) for r in F) / n)',
    ...stages.slice(1),
    'result = json.dumps([loss,next_loss] + grad + updated + pred' +
      (m.basisInfo.mode === 'Original' ? '' : ' + offset + scale') +
      ')',
    'print(result)',
    'result',
  ].join('\n');
}
export function expectedMultiple(m: MultipleStep) {
  const extra = m.basisInfo.mode !== 'Original';
  const terms = m.weights.map((_, i) => (i ? 'w' + i : 'b'));
  return {
    labels: [
      'MSE',
      'Next MSE',
      ...terms.map((t) => 'Gradient ' + t),
      ...terms.map((t) => 'Next ' + t),
      ...m.rows.map((_, i) => 'Prediction ' + (i + 1)),
      ...(extra
        ? ['Offset ', 'Scale '].flatMap((prefix) => terms.slice(1).map((t) => prefix + t))
        : []),
    ],
    values: [
      m.loss,
      m.nextLoss,
      ...m.gradient,
      ...m.after,
      ...m.rows.map((r) => r.prediction),
      ...(extra ? [...m.basisInfo.offset.slice(1), ...m.basisInfo.divisor.slice(1)] : []),
    ],
  };
}
