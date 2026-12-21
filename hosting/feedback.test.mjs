import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { feedback } from './feedback.mjs';
const sql = new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const db = {
  prepare: (query) => ({
    bind: (...params) => ({
      run: () => ({ success: sql.prepare(query).run(...params).changes === 1 }),
    }),
  }),
};
const origin = 'https://example.com';
const vote = { page: 'ai', kind: 'feedback', clarity: 'clear', obstacle: 'skip' };
function post(data, source = origin, target = db) {
  const body = JSON.stringify(data);
  return feedback(
    new Request(origin + '/api/feedback', {
      method: 'POST',
      headers: {
        origin: source,
        'content-type': 'application/json',
        'content-length': String(Buffer.byteLength(body)),
      },
      body,
    }),
    target,
  );
}
test('no read endpoint, cross-origin posts or arbitrary fields', async () => {
  assert.equal((await feedback(new Request(origin), db)).status, 405);
  assert.equal((await post(vote, 'https://other.example')).status, 403);
  for (const invalid of [
    { ...vote, email: 'example' },
    { ...vote, page: 'ai?name=x' },
    { ...vote, clarity: 'free text' },
    { ...vote, obstacle: [] },
    { kind: 'finish', page: 'home' },
  ])
    assert.equal((await post(invalid)).status, 400);
  assert.equal((await post({ ...vote, page: 'a'.repeat(400) })).status, 413);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM lesson_counts').get().n, 0);
});
test('reports failure if storage unavailable', async () =>
  assert.equal((await post(vote, origin, null)).status, 503));
test('daily aggregation and separate open and finish totals', async () => {
  for (const payload of [vote, vote, { kind: 'open', page: 'ai' }, { kind: 'finish', page: 'ai' }])
    assert.equal((await post(payload)).status, 200);
  assert.deepEqual(
    sql
      .prepare('SELECT * FROM lesson_counts ORDER BY kind')
      .all()
      .map((r) => [r.kind, r.total]),
    [
      ['feedback', 2],
      ['finish', 1],
      ['open', 1],
    ],
  );
});
