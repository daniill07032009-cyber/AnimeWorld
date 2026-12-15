import getMongoClient from '../../../lib/mongodb';

export const runtime = 'nodejs';

function validUserId(value) {
  return typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value);
}

export async function GET(request) {
  const userId = new URL(request.url).searchParams.get('userId');
  if (!validUserId(userId)) {
    return Response.json({ error: 'Invalid userId' }, { status: 400 });
  }
  try {
    const client = await getMongoClient();
    const db = client.db(process.env.MONGODB_DB || 'animeworld');
    const list = await db.collection('watchlists').findOne({ userId }, { projection: { _id: 0, animeIds: 1 } });
    return Response.json({ animeIds: list?.animeIds || [] });
  } catch {
    return Response.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function PUT(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const { userId, animeIds } = body || {};
  if (!validUserId(userId) || !Array.isArray(animeIds) || animeIds.length > 500 ||
      !animeIds.every(id => Number.isInteger(id) && id > 0)) {
    return Response.json({ error: 'Invalid watchlist data' }, { status: 400 });
  }
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || 'animeworld');
    await db.collection('watchlists').updateOne(
      { userId },
      { $set: { animeIds: [...new Set(animeIds)], updatedAt: new Date() } },
      { upsert: true }
    );
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Could not save watchlist' }, { status: 503 });
  }
}
