import { describe, it, expect } from 'vitest';
import { Lab } from '../app/lab';
import { program } from '../app/python';
import { parseCSV, points, presets } from './dataset';
import { mse, initial } from './regression';
describe('Dataset manager', () => {
  it('accepts optional headers, BOM, quoted numbers, repeated inputs and blank lines', () => {
    expect(parseCSV('\uFEFFX,Y\r\n"-1.2",2e1\r\n\n2,0\n2,3')).toEqual([
      { x: -1.2, y: 20 },
      { x: 2, y: 0 },
      { x: 2, y: 3 },
    ]);
  });
  it.each([
    '',
    '1,3',
    '1,3\n1,4',
    'x,y\n1,2\n3,',
    '0,1\n2,NaN',
    'x,y,z\n1,2,3',
    '0,1\n4,1e500',
    '2,1\n3,=4',
    '2,0\n3,1000001',
  ])('rejects invalid input %s', (txt) => expect(() => parseCSV(txt)).toThrow());
  it('allows 500 rows but rejects 501', () => {
    const csv = Array.from({ length: 500 }, (_, i) => i + ',1').join('\n');
    expect(parseCSV(csv)).toHaveLength(500);
    expect(() => parseCSV(csv + '\n500,3')).toThrow();
  });
  it('does not discard a trained experiment on validation failure', () => {
    const lab = new Lab();
    lab.train();
    const saved = lab.active();
    expect(() => lab.apply([], 'bad')).toThrow();
    expect(lab.active()).toBe(saved);
  });
  it('uses the same two points in the trace and Python, then restores the lesson', () => {
    const lab = new Lab();
    lab.train();
    lab.apply(parseCSV('-2,-3\n4,9'), 'Custom');
    expect(lab.history()).toHaveLength(0);
    lab.train();
    const h = lab.active();
    expect(h.dw).toBe(-42);
    expect(h.db).toBe(-6);
    expect(h.loss).toBeCloseTo(0.45);
    expect(program(h)).toContain('x = [-2,4]');
    lab.reset();
    expect(lab.dataset()).toHaveLength(2);
    lab.example();
    expect(lab.dataset()).toEqual(points);
    expect(lab.active().loss).toBeCloseTo(2.72);
  });
  it('bounds the learning rate for large inputs and presets', () => {
    const lab = new Lab();
    for (const data of [...presets.map((p) => p.data), parseCSV('1e6,20\n-1e6,-19')]) {
      lab.apply(data, 'sample');
      lab.edit('rate', 1);
      lab.train();
      expect(lab.active().loss).toBeLessThanOrEqual(mse(initial, data));
    }
  });
});
