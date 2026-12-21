import { describe, it, expect, vi, afterEach } from 'vitest';
import { initial, trace } from '../engine/regression';
import { compare, program, PythonRunner } from './python';
const first = trace(initial);
const good = [-24, -8, 1.2, 0.4, 2.72];
describe('Python verification', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('uses the recorded inputs rather than the current controls', () => {
    const step = trace({ w: 1.2, b: 0.4, step: 1 }, 0.14);
    expect(program(step)).toContain('w, b, rate = 1.2, 0.4, 0.14');
    expect(compare(step, [-8, -2.4, 2.32, 0.736, 2.098176]).every((r) => r.match)).toBe(true);
  });
  it('reports differences before display rounding', () => {
    const values = good.slice();
    values[4] += 1e-7;
    expect(compare(first, values).map((r) => r.match)).toEqual([true, true, true, true, false]);
    expect(() => compare(first, [...good.slice(0, 4), NaN])).toThrow();
    expect(() => compare(first, [])).toThrow();
  });
  it('discards late replies after stopping and accepts a fresh run', () => {
    const workers: Stub[] = [];
    class Stub {
      onmessage!: (event: unknown) => void;
      constructor() {
        workers.push(this);
      }
      terminate = vi.fn();
      postMessage = vi.fn();
    }
    vi.stubGlobal('Worker', Stub);
    const runner = new PythonRunner();
    runner.run(first);
    runner.stop();
    runner.run(first);
    workers[0].onmessage({ data: { values: good } });
    expect(runner.result()).toBeNull();
    expect(workers[0].terminate).toHaveBeenCalled();
    workers[1].onmessage({ data: { values: good } });
    expect(runner.result()?.rows.every((r) => r.match)).toBe(true);
    runner.ngOnDestroy();
  });
});
