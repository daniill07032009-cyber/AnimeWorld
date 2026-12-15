export const revalidate = 1800;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const orderBy = searchParams.get('order_by') || 'popularity';
  const allowedSorts = new Set(['popularity', 'score', 'start_date', 'title']);
  const safeOrder = allowedSorts.has(orderBy) ? orderBy : 'popularity';
  const params = new URLSearchParams({
    limit: '24',
    sfw: 'true',
    order_by: safeOrder,
    sort: safeOrder === 'popularity' ? 'asc' : 'desc'
  });

  for (const key of ['q', 'page', 'type', 'status', 'genres']) {
    const value = searchParams.get(key);
    if (value) params.set(key, value);
  }

  try {
    const response = await fetch('https://api.jikan.moe/v4/anime?' + params.toString(), {
      next: { revalidate: 1800 }
    });
    if (!response.ok) {
      return Response.json({ error: 'Каталог временно недоступен. Попробуйте позже.' }, { status: response.status });
    }
    const result = await response.json();
    return Response.json({ data: result.data ?? [], pagination: result.pagination ?? {} });
  } catch {
    return Response.json({ error: 'Не удалось связаться с каталогом аниме.' }, { status: 502 });
  }
}
