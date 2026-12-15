export const revalidate = 3600;

export async function GET(_request, { params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return Response.json({ error: 'Некорректный идентификатор аниме.' }, { status: 400 });
  }

  try {
    const response = await fetch('https://api.jikan.moe/v4/anime/' + id + '/full', {
      next: { revalidate: 3600 }
    });
    if (!response.ok) {
      return Response.json({ error: 'Не удалось загрузить информацию об аниме.' }, { status: response.status });
    }
    return Response.json(await response.json());
  } catch {
    return Response.json({ error: 'Сервис временно недоступен.' }, { status: 502 });
  }
}
