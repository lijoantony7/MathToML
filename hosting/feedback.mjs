const lessons =
  'ai experience data pattern prediction mistakes training model graph first-fit tickets distance exam delays stickers rounds'.split(
    ' ',
  );
const pages = [...lessons, 'home', 'learn', 'playground', 'debugger', 'lab'];
export async function feedback(request, db) {
  const fail = (status) => new Response(null, { status });
  if (request.method !== 'POST') return fail(405);
  if (request.headers.get('origin') !== new URL(request.url).origin) return fail(403);
  if (request.headers.get('content-type') !== 'application/json') return fail(415);
  const length = Number(request.headers.get('content-length'));
  if (length < 1 || length > 256 || !Number.isInteger(length)) return fail(413);
  const data = await request.json().catch(() => null);
  if (!data || !pages.includes(data.page)) return fail(400);
  const { page, kind, clarity = '', obstacle = '' } = data;
  if (kind === 'feedback') {
    if (
      Object.keys(data).length !== 4 ||
      !['clear', 'partly', 'lost'].includes(clarity) ||
      !['skip', 'nothing', 'words', 'numbers', 'example', 'controls', 'navigation'].includes(
        obstacle,
      )
    )
      return fail(400);
  } else if (
    !lessons.includes(page) ||
    !['open', 'finish'].includes(kind) ||
    Object.keys(data).length !== 2
  )
    return fail(400);
  try {
    const result = await db
      .prepare(
        'INSERT INTO lesson_counts (day,page,kind,clarity,obstacle,total) VALUES (?,?,?,?,?,1) ON CONFLICT(day,page,kind,clarity,obstacle) DO UPDATE SET total=total+1',
      )
      .bind(new Date().toISOString().slice(0, 10), page, kind, clarity, obstacle)
      .run();
    if (!result.success) return fail(503);
    return Response.json({ saved: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return fail(503);
  }
}
