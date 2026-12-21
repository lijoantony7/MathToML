import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { feedback } from '../hosting/feedback.mjs';
const sql = new DatabaseSync(':memory:');
sql.exec(readFileSync('hosting/schema.sql', 'utf8'));
const db = {
  prepare: (q) => ({
    bind: (...p) => ({ run: () => ({ success: sql.prepare(q).run(...p).changes === 1 }) }),
  }),
};
const server = createServer(async (req, res) => {
  const path = req.url;
  if (path === '/api/feedback') {
    let body = '';
    for await (const chunk of req) body += chunk;
    const r = await feedback(
      new Request(origin + path, { method: req.method, headers: req.headers, body }),
      db,
    );
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(await r.text());
  }
  if (path === '/totals')
    return res.end(JSON.stringify(sql.prepare('SELECT * FROM lesson_counts').all()));
  if (!/^\/[a-zA-Z0-9_.-]*$/.test(path)) {
    res.writeHead(404);
    return res.end();
  }
  try {
    let data = readFileSync('dist/mathtoml/browser' + (path === '/' ? '/index.html' : path));
    res.setHeader(
      'Content-Type',
      path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html',
    );
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
let origin;
server.listen(0, '127.0.0.1', () => {
  origin = 'http://127.0.0.1:' + server.address().port;
  console.log(origin);
});
