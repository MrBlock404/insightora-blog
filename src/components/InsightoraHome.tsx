import { useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Search, Sun } from 'lucide-react';
import { searchArticlesFuzzy, type SearchableArticle } from '../utils/fuzzySearch';

export interface ArticleSummary extends SearchableArticle {
  slug: string;
  title: string;
  description: string;
  category: 'Finanzas' | 'IA y Productividad' | 'Hogar' | 'Herramientas';
  publishedAt: string;
  readingTime: string;
  image?: string;
  featured: boolean;
  bodyText?: string;
}

interface Props {
  articles: ArticleSummary[];
}

type Category = ArticleSummary['category'];
type Filter = 'Todas' | Category;

const CATEGORIES: readonly Category[] = [
  'Finanzas',
  'IA y Productividad',
  'Hogar',
  'Herramientas',
];

const CATEGORY_SLUGS: Record<Category, string> = {
  Finanzas: 'finanzas',
  'IA y Productividad': 'ia-y-productividad',
  Hogar: 'hogar',
  Herramientas: 'herramientas',
};

function articleHref(slug: string): string {
  return `/articulos/${slug}/`;
}

function categoryHref(cat: Category): string {
  return `/categoria/${CATEGORY_SLUGS[cat]}/`;
}

export default function InsightoraHome({ articles }: Props) {
  const [filter, setFilter] = useState<Filter>('Todas');
  const [query, setQuery] = useState<string>('');
  const [isDark, setIsDark] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const catParam = params.get('cat');
      if (catParam && (CATEGORIES as readonly string[]).includes(catParam)) {
        setFilter(catParam as Category);
      }
      const qParam = params.get('q');
      if (qParam) setQuery(qParam);
    } catch {
      // ignore URL parsing errors
    }

    const root = document.documentElement;
    const activeDark =
      root.dataset.mode === 'dark' ||
      (!root.dataset.mode && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setIsDark(activeDark);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.dataset.mode = next ? 'dark' : 'light';
    try {
      localStorage.setItem('insightora-theme', next ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  };

  // Most recent article is the big lead post; next 6 go to the compact grid
  const sortedByDate = useMemo(
    () => [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [articles]
  );

  const leadArticle = sortedByDate[0];

  const recommendedArticles = useMemo(() => {
    const picked: ArticleSummary[] = [];
    const seen = new Set<string>();
    for (const cat of CATEGORIES) {
      const candidate = sortedByDate.find((a) => a.category === cat && a.slug !== leadArticle?.slug);
      if (candidate && !seen.has(candidate.slug)) {
        picked.push(candidate);
        seen.add(candidate.slug);
      }
    }
    for (const a of sortedByDate) {
      if (picked.length >= 4) break;
      if (!seen.has(a.slug)) {
        picked.push(a);
        seen.add(a.slug);
      }
    }
    return picked.slice(0, 4);
  }, [sortedByDate, leadArticle]);

  const categoryPool = useMemo(() => {
    return filter === 'Todas'
      ? sortedByDate
      : sortedByDate.filter((a) => a.category === filter);
  }, [sortedByDate, filter]);

  const searchResult = useMemo(() => {
    return searchArticlesFuzzy(categoryPool, query, 0.68);
  }, [categoryPool, query]);

  const isFiltering = filter !== 'Todas' || query.trim() !== '';

  const gridArticles = useMemo(() => {
    const list = searchResult.matches.map((m) => m.article);
    if (isFiltering) return list.slice(0, 6);
    // Default homepage: 1 big recent lead + up to 6 smaller cards
    return list.filter((a) => a.slug !== leadArticle?.slug).slice(0, 6);
  }, [searchResult.matches, isFiltering, leadArticle]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Clean Masthead (no unused Menu button) */}
      <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-rule bg-paper/95 backdrop-blur-sm">
        <div className="container flex min-h-[60px] flex-wrap items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-6">
            <a
              href="/"
              aria-label="Insightora, portada"
              className="flex shrink-0 items-center whitespace-nowrap"
            >
              <img src="/logo-light.png" alt="Insightora" className="logo-light h-9 w-auto shrink-0 object-contain sm:h-10" />
              <img src="/logo-dark.png" alt="Insightora" className="logo-dark h-9 w-auto shrink-0 object-contain sm:h-10" />
            </a>

            <nav aria-label="Secciones" className="hidden items-center gap-5 text-sm md:flex">
              {CATEGORIES.map((cat) => (
                <a
                  key={cat}
                  href={categoryHref(cat)}
                  className="editorial-link whitespace-nowrap py-1 text-ink-2 hover:text-ink"
                >
                  {cat}
                </a>
              ))}
              <a href="/articulos/" className="editorial-link whitespace-nowrap py-1 text-ink-2 hover:text-ink">
                Todos
              </a>
              <a href="/acerca/" className="editorial-link whitespace-nowrap py-1 text-muted hover:text-ink">
                Acerca
              </a>
              <a href="/contacto/" className="editorial-link whitespace-nowrap py-1 text-muted hover:text-ink">
                Contacto
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              className="btn btn--secondary btn--compact ui-label px-2.5 text-xs"
            >
              {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main className="container py-8 md:py-10">
        {/* Cabecera principal */}
        <section aria-label="Cabecera" className="mb-6">
          <h1 className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.04]">
            Guías prácticas de organización, tecnología y hogar
          </h1>
        </section>

        {/* Search & Filter Bar */}
        <section aria-label="Buscador" className="mb-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-md">
              <label htmlFor="insightora-search" className="visually-hidden">
                Buscar artículos
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="insightora-search"
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar..."
                className="editorial-input min-h-[44px]! w-full pr-16 pl-10 text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="ui-label absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted hover:text-ink"
                >
                  Limpiar
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar">
              <button
                type="button"
                aria-pressed={filter === 'Todas'}
                onClick={() => setFilter('Todas')}
                className={`btn btn--compact ${
                  filter === 'Todas' ? 'btn--primary' : 'btn--secondary bg-paper'
                }`}
              >
                Todas
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={filter === cat}
                  onClick={() => setFilter(cat)}
                  className={`btn btn--compact ${
                    filter === cat ? 'btn--primary' : 'btn--secondary bg-paper'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {query.trim() !== '' && (
            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs ui-label" aria-live="polite">
              <span className="text-muted">
                <strong className="text-ink num">{searchResult.matches.length}</strong>{' '}
                {searchResult.matches.length === 1 ? 'resultado' : 'resultados'}
              </span>
              {searchResult.didYouMean && (
                <button
                  type="button"
                  onClick={() => setQuery(searchResult.didYouMean ?? '')}
                  className="editorial-link font-semibold text-accent cursor-pointer"
                >
                  ¿Quisiste decir «{searchResult.didYouMean}»?
                </button>
              )}
            </div>
          )}
        </section>

        {/* WordPress-Magazine Fusion: 1 Big Most Recent + 6 Smaller Cards + Lateral Sidebar */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            {/* 1. Big Most Recent Article */}
            {!isFiltering && leadArticle && (
              <article className="mb-4">
                <a
                  href={articleHref(leadArticle.slug)}
                  className="card-3d group block border border-rule bg-paper-2"
                >
                  <div className="photo-frame relative aspect-[16/9] w-full overflow-hidden">
                    {leadArticle.image && (
                      <img
                        src={leadArticle.image}
                        alt={leadArticle.title}
                        fetchpriority="high"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="tag tag--dark-blue absolute top-0 left-0 z-10">
                      {leadArticle.category}
                    </span>
                    <div
                      className="card-scrim pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/4"
                      aria-hidden="true"
                    />
                    <h1 className="absolute inset-x-5 bottom-5 z-10 max-w-[26ch] text-2xl leading-[1.08] !text-white sm:text-4xl">
                      {leadArticle.title}
                    </h1>
                  </div>
                  <p className="p-4 text-base leading-relaxed text-ink-2">
                    {leadArticle.description}
                  </p>
                </a>
              </article>
            )}

            {/* 2. Next 6 Smaller Cards (or filtered results) */}
            {gridArticles.length === 0 ? (
              <div className="border border-dashed border-rule-2 bg-paper-2 px-6 py-12 text-center">
                <p className="text-base text-muted">Sin resultados para esta búsqueda.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setFilter('Todas');
                  }}
                  className="btn btn--primary btn--compact mt-4"
                >
                  Restablecer
                </button>
              </div>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {gridArticles.map((art) => (
                  <li key={art.slug}>
                    <a
                      href={articleHref(art.slug)}
                      className="card-3d group flex h-full flex-col border border-rule bg-paper-2"
                    >
                      <div className="photo-frame relative aspect-[16/10] w-full overflow-hidden">
                        {art.image ? (
                          <img
                            src={art.image}
                            alt={art.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full bg-paper-3" aria-hidden="true" />
                        )}
                        <span className="tag tag--dark-blue absolute top-0 left-0 z-10">
                          {art.category}
                        </span>
                        <div
                          className="card-scrim pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/4"
                          aria-hidden="true"
                        />
                        <h3 className="absolute inset-x-3 bottom-3 z-10 text-base leading-[1.14] !text-white">
                          {art.title}
                        </h3>
                      </div>
                      <p className="p-3 text-sm leading-relaxed text-ink-2">
                        {art.description}
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {/* "Ver todos" Button -> Dedicated Full Archive Page */}
            <div className="mt-6 flex justify-end">
              <a href="/articulos/" className="btn btn--primary">
                Ver todos los artículos
              </a>
            </div>
          </div>

          {/* Right Lateral Sidebar: Crisp Horizontal Recommended List + Square Ad Blocks */}
          <aside aria-label="Columna lateral" className="flex flex-col gap-5 lg:sticky lg:top-20 lg:self-start">
            <section aria-labelledby="home-rec-heading" className="card-3d border border-rule bg-paper-2 p-4">
              <h3 id="home-rec-heading" className="pb-2 text-lg font-bold text-ink">
                Lecturas recomendadas
              </h3>

              <ul className="divide-y divide-rule">
                {recommendedArticles.map((rec) => (
                  <li key={rec.slug} className="py-2.5 last:pb-0">
                    <a
                      href={articleHref(rec.slug)}
                      className="group flex items-center justify-between gap-3 py-0.5 transition-colors"
                    >
                      <span className="text-sm font-semibold leading-snug text-ink group-hover:text-accent">
                        {rec.title}
                      </span>
                      <span className="ui-label shrink-0 bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
                        {rec.category}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="ad-slot min-h-[250px]" data-ad-slot="home-sidebar-top">
              <span className="ad-slot__label">Publicidad</span>
            </aside>

            <aside className="ad-slot hidden min-h-[280px] lg:flex" data-ad-slot="home-sidebar-sticky">
              <span className="ad-slot__label">Publicidad</span>
            </aside>
          </aside>
        </div>

        {/* Bottom Ad Slot */}
        <section aria-label="Publicidad inferior" className="mt-12">
          <aside className="ad-slot min-h-[100px]" data-ad-slot="home-bottom-banner">
            <span className="ad-slot__label">Publicidad</span>
          </aside>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="opens bg-paper-2 text-ink-2">
        <div className="container py-10 md:py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <a href="/" aria-label="Insightora" className="inline-block">
                <img src="/logo-light.png" alt="Insightora" className="logo-light h-9 w-auto" />
                <img src="/logo-dark.png" alt="Insightora" className="logo-dark h-9 w-auto" />
              </a>
              <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-muted">
                Publicación digital independiente en español.
              </p>
              <p className="mt-3 ui-label text-xs text-muted">
                Contacto:{' '}
                <a href="mailto:contacto@insightora.blog" className="editorial-link text-ink">
                  contacto@insightora.blog
                </a>
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="ui-label pb-1.5 text-sm font-semibold text-ink">Secciones</p>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm text-muted">
                {CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <a href={categoryHref(cat)} className="editorial-link hover:text-ink">
                      {cat}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="ui-label pb-1.5 text-sm font-semibold text-ink">Publicación y legal</p>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm text-muted">
                <li><a href="/articulos/" className="editorial-link hover:text-ink">Todos los artículos</a></li>
                <li><a href="/acerca/" className="editorial-link hover:text-ink">Acerca</a></li>
                <li><a href="/contacto/" className="editorial-link hover:text-ink">Contacto</a></li>
                <li><a href="/politica-de-privacidad/" className="editorial-link hover:text-ink">Política de privacidad</a></li>
                <li><a href="/terminos-de-uso/" className="editorial-link hover:text-ink">Términos de uso</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 text-xs text-muted">
            <p className="ui-label">
              © {new Date().getFullYear()} insightora.blog. Contenido informativo.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
