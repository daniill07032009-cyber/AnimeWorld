import getMongoClient from '../../../lib/mongodb';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const client = await getMongoClient();
    await client.db(process.env.MONGODB_DB || 'animeworld').command({ ping: 1 });
    return Response.json({ status: 'ok', database: 'connected' });
  } catch {
    return Response.json({ status: 'error', database: 'disconnected' }, { status: 503 });
  }
}
