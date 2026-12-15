'use client';

import { useCallback, useEffect, useState } from 'react';

const copy = {
  ru: {
    catalog:'Каталог', collections:'Подборки', saved:'Мой список', heroTag:'ТВОЯ СЛЕДУЮЩАЯ ИСТОРИЯ НАЧИНАЕТСЯ ЗДЕСЬ',
    heroTitle:'Найди свой\nмир аниме', heroText:'Исследуй тысячи историй — от культовой классики до новых открытий.',
    explore:'Открыть каталог', popular:'Популярное сейчас', search:'Название аниме...', genres:'Жанры', type:'Формат',
    sort:'Сортировка', allGenres:'Все жанры', allTypes:'Все форматы', tv:'ТВ', movie:'Фильм', ova:'OVA',
    special:'Спецвыпуск', popularity:'По популярности', score:'По рейтингу', newest:'Сначала новые',
    loading:'Загружаем каталог…', empty:'Ничего не найдено. Попробуй изменить запрос.', more:'Загрузить ещё',
    year:'Год', episodes:'эпизодов', synopsis:'Описание', where:'Где посмотреть', watchNote:'Доступность зависит от региона и подписки. Ссылки открывают официальные сервисы.',
    add:'В мой список', remove:'Убрать из списка', noSaved:'Список пока пуст. Добавь сюда понравившиеся аниме.',
    footer:'Каталог и информация предоставляются через открытый API Jikan. AnimeWorld не хранит и не размещает видео.',
    reset:'Сбросить', close:'Закрыть', listEmpty:'В списке пока нет произведений.'
  },
  en: {
    catalog:'Discover', collections:'Collections', saved:'My list', heroTag:'YOUR NEXT STORY STARTS HERE',
    heroTitle:'Find your\nanime world', heroText:'Explore thousands of stories — from timeless classics to new discoveries.',
    explore:'Explore catalog', popular:'Popular right now', search:'Search anime...', genres:'Genres', type:'Format',
    sort:'Sort by', allGenres:'All genres', allTypes:'All formats', tv:'TV', movie:'Movie', ova:'OVA',
    special:'Special', popularity:'Popularity', score:'Top rated', newest:'Newest first',
    loading:'Loading catalog…', empty:'No results. Try changing your search.', more:'Load more',
    year:'Year', episodes:'episodes', synopsis:'Synopsis', where:'Where to watch', watchNote:'Availability depends on your region and subscription. Links open official services.',
    add:'Add to list', remove:'Remove from list', noSaved:'Your list is empty. Add anime you like.',
    footer:'Catalog metadata is provided by the Jikan API. AnimeWorld does not host or distribute video.',
    reset:'Reset', close:'Close', listEmpty:'No titles saved yet.'
  },
  ja: {
    catalog:'作品一覧', collections:'コレクション', saved:'マイリスト', heroTag:'次のお気に入りの物語はここから',
    heroTitle:'あなたの\nアニメ世界へ', heroText:'名作から新しい発見まで、たくさんの物語を探そう。',
    explore:'作品を探す', popular:'今人気の作品', search:'アニメを検索…', genres:'ジャンル', type:'形式',
    sort:'並び替え', allGenres:'すべて', allTypes:'すべて', tv:'テレビ', movie:'映画', ova:'OVA',
    special:'特別編', popularity:'人気順', score:'評価順', newest:'新着順',
    loading:'読み込み中…', empty:'作品が見つかりません。', more:'さらに読み込む',
    year:'年', episodes:'話', synopsis:'あらすじ', where:'視聴先', watchNote:'地域や契約により異なります。公式サービスへのリンクです。',
    add:'リストに追加', remove:'リストから削除', noSaved:'リストはまだ空です。お気に入りを追加しましょう。',
    footer:'作品情報はJikan APIを利用しています。動画は配信・保存していません。',
    reset:'リセット', close:'閉じる', listEmpty:'保存した作品はありません。'
  }
};

const GENRES = [
  [1,'Action'],[2,'Adventure'],[4,'Comedy'],[8,'Drama'],[10,'Fantasy'],
  [14,'Horror'],[22,'Romance'],[24,'Sci-Fi'],[36,'Slice of Life'],[37,'Supernatural']
];
const PLATFORMS = [
  ['Crunchyroll','https://www.crunchyroll.com/'],
  ['Netflix','https://www.netflix.com/'],
  ['JustWatch','https://www.justwatch.com/']
];

function titleOf(anime, lang) {
  if (lang === 'ja') return anime.title_japanese || anime.title;
  if (lang === 'en') return anime.title_english || anime.title;
  return anime.title || anime.title_english;
}

function AnimeCard({ anime, lang, saved, onOpen }) {
  const image = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url;
  return (
    <button className="anime-card" onClick={() => onOpen(anime)} aria-label={titleOf(anime, lang)}>
      <div className="poster-wrap">
        {image ? <img src={image} alt={titleOf(anime, lang)} loading="lazy" /> : <div className="poster-placeholder">AnimeWorld</div>}
        <span className="poster-score">★ {anime.score || '—'}</span>
        {saved && <span className="saved-mark">♥</span>}
      </div>
      <div className="card-meta">
        <span>{anime.type || 'Anime'}{anime.year ? ' · ' + anime.year : ''}</span>
        <strong>{titleOf(anime, lang)}</strong>
      </div>
    </button>
  );
}

export default function AnimeApp() {
  const [lang, setLang] = useState('ru');
  const t = copy[lang];
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const [kind, setKind] = useState('');
  const [sort, setSort] = useState('popularity');
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);
  const [saved, setSaved] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [userId, setUserId] = useState('');
  const [showSaved, setShowSaved] = useState(false);
  const [savedTitles, setSavedTitles] = useState({});

  useEffect(() => {
    let active = true;
    async function hydrateList() {
      let id = localStorage.getItem('animeworld-user-id');
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem('animeworld-user-id', id);
      }
      if (active) setUserId(id);
      let localIds = [];
      try {
        const stored = JSON.parse(localStorage.getItem('animeworld-list') || '[]');
        if (Array.isArray(stored)) localIds = stored.filter(Number.isInteger);
      } catch {}
      if (active) setSaved(localIds);
      try {
        const response = await fetch('/api/watchlist?userId=' + encodeURIComponent(id));
        if (response.ok) {
          const result = await response.json();
          if (active && Array.isArray(result.animeIds)) setSaved(result.animeIds);
        }
      } catch {}
      if (active) setHydrated(true);
    }
    hydrateList();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated || !userId) return;
    localStorage.setItem('animeworld-list', JSON.stringify(saved));
    fetch('/api/watchlist', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, animeIds: saved })
    }).catch(() => {});
  }, [saved, hydrated, userId]);

  const load = useCallback(async (nextPage = 1, append = false) => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({
      page: String(nextPage),
      order_by: sort === 'score' ? 'score' : sort === 'newest' ? 'start_date' : 'popularity'
    });
    if (query.trim()) params.set('q', query.trim());
    if (genre) params.set('genres', genre);
    if (kind) params.set('type', kind);
    try {
      const response = await fetch('/api/anime?' + params.toString());
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'API error');
      setItems(current => append ? current.concat(result.data || []) : (result.data || []));
      setHasNext(Boolean(result.pagination?.has_next_page));
      setPage(nextPage);
    } catch (err) {
      setError(err.message || 'Catalog error');
      if (!append) setItems([]);
    } finally {
      setLoading(false);
    }
  }, [query, genre, kind, sort]);

  useEffect(() => {
    const timer = setTimeout(() => load(1, false), 450);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (!selected) { setDetails(null); return; }
    let active = true;
    fetch('/api/anime/' + selected.mal_id)
      .then(response => response.json())
      .then(result => { if (active) setDetails(result.data || null); })
      .catch(() => {});
    return () => { active = false; };
  }, [selected]);

  useEffect(() => {
    if (!showSaved || saved.length === 0) return;
    let active = true;
    Promise.all(saved.map(id =>
      fetch('/api/anime/' + id).then(r => r.ok ? r.json() : null).catch(() => null)
    )).then(results => {
      if (!active) return;
      const map = {};
      results.forEach(result => {
        const anime = result?.data;
        if (anime) map[anime.mal_id] = anime;
      });
      setSavedTitles(map);
    });
    return () => { active = false; };
  }, [showSaved, saved]);

  const toggleSaved = id => setSaved(current =>
    current.includes(id) ? current.filter(value => value !== id) : current.concat(id)
  );
  const openCatalog = () => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  const clearFilters = () => { setQuery(''); setGenre(''); setKind(''); setSort('popularity'); };

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top"><span className="brand-mark">A</span><span>anime<span className="brand-accent">world</span></span></a>
        <nav><a href="#catalog">{t.catalog}</a><a href="#collections">{t.collections}</a></nav>
        <div className="header-actions">
          <button className="saved-link" onClick={() => setShowSaved(true)}>♡ <span>{t.saved}</span><i>{saved.length}</i></button>
          <select aria-label="Language" value={lang} onChange={event => setLang(event.target.value)}>
            <option value="ru">RU</option><option value="en">EN</option><option value="ja">日本語</option>
          </select>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span />{t.heroTag}</div>
          <h1>{t.heroTitle.split('\n').map((line, index) => <span key={line}>{line}{index === 0 && <br />}</span>)}</h1>
          <p>{t.heroText}</p>
          <button className="primary-btn" onClick={openCatalog}>{t.explore}<span>↗</span></button>
          <div className="hero-note"><span>✳</span> Discover · Collect · Enjoy</div>
        </div>
        <div className="hero-art">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-glow" />
          <img className="hero-character" src="https://images.unsplash.com/photo-1578632767115-351062d7dbcc?auto=format&fit=crop&w=900&q=85" alt="Anime-inspired artwork" />
          <div className="art-sticker sticker-top">YOUR ANIME SPACE</div>
          <div className="art-sticker sticker-bottom">✦ FIND YOUR STORY</div>
        </div>
        <div className="hero-index">01 <span>/</span> 03</div>
      </section>

      <section className="catalog-section" id="catalog">
        <div className="section-heading">
          <div><div className="eyebrow muted">✳ CURATED FOR YOU</div><h2>{t.popular}</h2></div>
          <div className="search-box"><span>⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t.search} /><kbd>↵</kbd></div>
        </div>
        <div className="filters">
          <label><span>{t.genres}</span><select value={genre} onChange={event => setGenre(event.target.value)}><option value="">{t.allGenres}</option>{GENRES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
          <label><span>{t.type}</span><select value={kind} onChange={event => setKind(event.target.value)}><option value="">{t.allTypes}</option><option value="tv">{t.tv}</option><option value="movie">{t.movie}</option><option value="ova">{t.ova}</option><option value="special">{t.special}</option></select></label>
          <label><span>{t.sort}</span><select value={sort} onChange={event => setSort(event.target.value)}><option value="popularity">{t.popularity}</option><option value="score">{t.score}</option><option value="newest">{t.newest}</option></select></label>
          <button className="clear-filter" onClick={clearFilters}>↺ {t.reset}</button>
        </div>

        {loading && items.length === 0 ? <div className="loading">{t.loading}</div> :
          error ? <div className="empty-state">{error}</div> :
          items.length === 0 ? <div className="empty-state">{t.empty}</div> :
          <div className="anime-grid">{items.map(anime =>
            <AnimeCard key={anime.mal_id} anime={anime} lang={lang} saved={saved.includes(anime.mal_id)} onOpen={setSelected} />
          )}</div>}
        {loading && items.length > 0 && <div className="loading small">{t.loading}</div>}
        {hasNext && items.length > 0 && <div className="load-more"><button className="outline-btn" disabled={loading} onClick={() => load(page + 1, true)}>{t.more} ↓</button></div>}
      </section>

      <section className="collections" id="collections">
        <div className="eyebrow muted">A LITTLE INSPIRATION</div><h2>Choose your mood<span>.</span></h2>
        <div className="collection-cards">
          <button onClick={() => { setGenre('1'); openCatalog(); }} className="collection-card collection-action"><span>01 / ENERGY</span><b>Action<br />& Adventure</b><i>↗</i></button>
          <button onClick={() => { setGenre('22'); openCatalog(); }} className="collection-card collection-romance"><span>02 / FEELINGS</span><b>Love &<br />Connection</b><i>↗</i></button>
          <button onClick={() => { setGenre('10'); openCatalog(); }} className="collection-card collection-fantasy"><span>03 / ESCAPE</span><b>Fantasy<br />Worlds</b><i>↗</i></button>
        </div>
      </section>

      <footer id="footer">
        <a className="brand" href="#top"><span className="brand-mark">A</span><span>anime<span className="brand-accent">world</span></span></a>
        <p>{t.footer}</p><span>© 2026 AnimeWorld · Fan discovery platform</span>
      </footer>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}>
        <section className="detail-modal" onClick={event => event.stopPropagation()}>
          <button className="modal-close" onClick={() => setSelected(null)} aria-label={t.close}>×</button>
          <div className="detail-top">
            <img src={selected.images?.jpg?.large_image_url || selected.images?.jpg?.image_url} alt={titleOf(selected, lang)} />
            <div>
              <div className="eyebrow muted">{selected.type} · {selected.year || '—'}</div>
              <h2>{titleOf(selected, lang)}</h2><p className="detail-alt">{selected.title_english || selected.title_japanese || ''}</p>
              <div className="detail-stats"><span>★ {selected.score || '—'}<small>{t.score}</small></span><span>{selected.episodes || '—'}<small>{t.episodes}</small></span><span>{selected.year || '—'}<small>{t.year}</small></span></div>
              <button className="primary-btn" onClick={() => toggleSaved(selected.mal_id)}>{saved.includes(selected.mal_id) ? t.remove : t.add} {saved.includes(selected.mal_id) ? '♥' : '♡'}</button>
            </div>
          </div>
          <div className="detail-description"><h3>{t.synopsis}</h3><p>{details?.synopsis || selected.synopsis || '—'}</p><h3>{t.where}</h3><p className="watch-note">{t.watchNote}</p>
            <div className="legal-links">{PLATFORMS.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}</div>
          </div>
        </section>
      </div>}

      {showSaved && <div className="modal-backdrop" onClick={() => setShowSaved(false)}>
        <section className="saved-modal" onClick={event => event.stopPropagation()}>
          <button className="modal-close" onClick={() => setShowSaved(false)} aria-label={t.close}>×</button>
          <h2>{t.saved}</h2>
          {saved.length === 0 ? <p className="watch-note">{t.noSaved}</p> :
            <div className="saved-list">{saved.map(id => {
              const anime = savedTitles[id] || items.find(item => item.mal_id === id);
              return <button key={id} onClick={() => { if (anime) { setSelected(anime); setShowSaved(false); } }}>
                {anime ? titleOf(anime, lang) : 'Anime #' + id} ↗
              </button>;
            })}</div>}
        </section>
      </div>}
    </main>
  );
}
