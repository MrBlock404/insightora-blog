import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  LayoutGrid,
  List,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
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
type SortMode = 'recent' | 'short';
type ViewMode = 'rows' | 'grid';

const CATEGORIES: readonly Category[] = [
  'Finanzas',
  'IA y Productividad',
  'Hogar',
  'Herramientas',
];

const CATEGORY_COPY: Record<Category, string> = {
  Finanzas:
    'Presupuesto real, comisiones bancarias, ahorro mensual y decisiones cotidianas con números claros.',
  'IA y Productividad':
    'Flujos automatizados, prompts reproducibles y sistemas de trabajo sin programación compleja.',
  Hogar:
    'Organización práctica, mantenimiento preventivo y rutinas medibles para ahorrar tiempo en casa.',
  Herramientas:
    'Calculadoras, comparativas transparentes y utilidades concretas para medir antes de decidir.',
};

function formatDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
}

function parseMinutes(readingTime: string): number {
  const m = /\d+/.exec(readingTime);
  return m ? Number.parseInt(m[0], 10) : 99;
}

function articleHref(slug: string): string {
  return `/articulos/${slug}/`;
}

export default function InsightoraHome({ articles }: Props) {
  const [filter, setFilter] = useState<Filter>('Todas');
  const [query, setQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [viewMode, setViewMode] = useState<ViewMode>('rows');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Sync URL ?cat=... and theme preference on mount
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

  // Keyboard "/" shortcut to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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

  const selectCategory = (cat: Filter, scrollToArchive = false) => {
    setFilter(cat);
    setMobileMenuOpen(false);
    if (scrollToArchive) {
      document.getElementById('archivo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const counts = useMemo(() => {
    const map: Record<Category, number> = {
      Finanzas: 0,
      'IA y Productividad': 0,
      Hogar: 0,
      Herramientas: 0,
    };
    for (const a of articles) map[a.category] += 1;
    return map;
  }, [articles]);

  const featuredArticle = useMemo(
    () => articles.find((a) => a.featured) ?? articles[0],
    [articles]
  );

  // Recommended selection for sidebar: 1 per category or top recent excluding featured
  const recommendedArticles = useMemo(() => {
    const picked: ArticleSummary[] = [];
    const seen = new Set<string>();
    for (const cat of CATEGORIES) {
      const candidate = articles.find((a) => a.category === cat && a.slug !== featuredArticle?.slug);
      if (candidate && !seen.has(candidate.slug)) {
        picked.push(candidate);
        seen.add(candidate.slug);
      }
    }
    for (const a of articles) {
      if (picked.length >= 4) break;
      if (!seen.has(a.slug)) {
        picked.push(a);
        seen.add(a.slug);
      }
    }
    return picked.slice(0, 4);
  }, [articles, featuredArticle]);

  // Category-filtered pool, then fuzzy search (75% typo tolerance), then sort
  const categoryPool = useMemo(() => {
    return filter === 'Todas'
      ? articles
      : articles.filter((a) => a.category === filter);
  }, [articles, filter]);

  const searchResult = useMemo(() => {
    return searchArticlesFuzzy(categoryPool, query, 0.7);
  }, [categoryPool, query]);

  const visibleArticles = useMemo(() => {
    const list = searchResult.matches.map((m) => m.article);
    if (query.trim()) {
      // Keep relevance order when actively searching
      return list;
    }
    if (sortMode === 'short') {
      return [...list].sort((a, b) => parseMinutes(a.readingTime) - parseMinutes(b.readingTime));
    }
    return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [searchResult.matches, query, sortMode]);

  const latestByCategory = useMemo(() => {
    const result = {} as Record<Category, ArticleSummary | undefined>;
    for (const cat of CATEGORIES) {
      result[cat] = articles.find((a) => a.category === cat);
    }
    return result;
  }, [articles]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Masthead */}
      <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-rule bg-paper/95 backdrop-blur-sm">
        <div className="container flex min-h-[64px] items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-6">
            <a
              href="/"
              aria-label="Insightora, portada"
              className="font-display text-2xl font-extrabold tracking-tight text-ink whitespace-nowrap"
              style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}
            >
              Insightora
            </a>

            <nav aria-label="Secciones editoriales" className="hidden items-center gap-5 text-sm lg:flex">
              {CATEGORIES.map((cat) => {
                const isActive = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => selectCategory(cat, true)}
                    className={`cursor-pointer whitespace-nowrap py-1 transition-colors ${
                      isActive
                        ? 'text-ink underline decoration-accent decoration-2 underline-offset-4'
                        : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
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
              onClick={() => {
                searchInputRef.current?.focus();
                document.getElementById('buscador')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              aria-label="Ir al buscador"
              className="btn btn--secondary btn--compact ui-label text-xs"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Buscar</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              className="btn btn--secondary btn--compact ui-label px-2.5 text-xs"
            >
              {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="btn btn--secondary btn--compact ui-label px-3 text-xs lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
              <span>{mobileMenuOpen ? 'Cerrar' : 'Menú'}</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-rule bg-paper-2 lg:hidden">
            <div className="container flex flex-col gap-1 py-4">
              <button
                type="button"
                onClick={() => selectCategory('Todas', true)}
                className="border-b border-rule py-2.5 text-left text-sm font-medium text-ink"
              >
                Todas las guías ({articles.length})
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategory(cat, true)}
                  className="border-b border-rule py-2.5 text-left text-sm text-ink-2"
                >
                  {cat} ({counts[cat]})
                </button>
              ))}
              <a href="/acerca/" className="border-b border-rule py-2.5 text-sm text-ink-2">
                Acerca de Insightora
              </a>
              <a href="/contacto/" className="border-b border-rule py-2.5 text-sm text-ink-2">
                Contacto
              </a>
              <a href="/politica-de-privacidad/" className="border-b border-rule py-2.5 text-sm text-muted">
                Política de privacidad
              </a>
              <a href="/terminos-de-uso/" className="py-2.5 text-sm text-muted">
                Términos de uso
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Editorial Stage Hero: Fits cleanly in 1280x800 and 1440x900 */}
        <section aria-label="Portada" className="border-b border-rule">
          <div className="container grid grid-cols-1 items-center gap-8 py-8 md:py-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="tag">Edición abierta</span>
                <span className="ui-label text-xs text-muted">
                  Finanzas, IA, Hogar y Herramientas
                </span>
              </div>

              <h1 className="mt-4 max-w-[16ch] text-[clamp(2.5rem,5vw,4.75rem)] leading-[0.95]">
                Decisiones claras sin ruido técnico.
              </h1>

              <p className="standfirst mt-4 max-w-[46ch]">
                Guías prácticas para organizar tu dinero, automatizar tareas y cuidar tu hogar.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {featuredArticle && (
                  <a href={articleHref(featuredArticle.slug)} className="btn btn--primary">
                    Leer guía destacada
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <a href="#archivo" className="btn btn--secondary">
                  Explorar archivo
                </a>
              </div>

              <dl className="mt-8 grid max-w-lg grid-cols-3 border-t border-rule pt-4">
                <div className="pr-4">
                  <dt className="ui-label text-xs text-muted">Guías publicadas</dt>
                  <dd className="font-display num mt-1 text-2xl font-extrabold text-ink" style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}>
                    {articles.length}
                  </dd>
                </div>
                <div className="border-l border-rule px-4">
                  <dt className="ui-label text-xs text-muted">Áreas</dt>
                  <dd className="font-display num mt-1 text-2xl font-extrabold text-ink" style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}>
                    4
                  </dd>
                </div>
                <div className="border-l border-rule pl-4">
                  <dt className="ui-label text-xs text-muted">Acceso</dt>
                  <dd className="font-display mt-1 text-2xl font-extrabold text-ink" style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}>
                    Abierto
                  </dd>
                </div>
              </dl>
            </div>

            {featuredArticle && (
              <div className="lg:col-span-5">
                <a
                  href={articleHref(featuredArticle.slug)}
                  className="group block border border-rule bg-paper-2 p-4 transition-colors hover:border-ink"
                >
                  {featuredArticle.image && (
                    <div className="photo-frame aspect-[16/10] w-full">
                      <img
                        src={featuredArticle.image}
                        alt={featuredArticle.title}
                        fetchpriority="high"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <h2 className="mt-4 text-2xl leading-[1.06] text-ink group-hover:text-accent sm:text-3xl">
                    {featuredArticle.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                    {featuredArticle.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-rule pt-3 ui-label text-xs text-muted">
                    <span className="font-semibold text-accent">
                      Portada: {featuredArticle.category}
                    </span>
                    <span>{featuredArticle.readingTime}</span>
                  </div>
                </a>
              </div>
            )}
          </div>
        </section>

        {/* AdSense Slot #1: Leaderboard between Hero and Archive */}
        <section aria-label="Publicidad superior" className="container py-6">
          <aside className="ad-slot min-h-[96px]" data-ad-slot="home-leaderboard">
            <span className="ad-slot__label">Publicidad</span>
            <p className="mt-1 font-body text-xs text-muted">
              Espacio reservado para banner horizontal (728 × 90 / adaptable)
            </p>
          </aside>
        </section>

        {/* Interactive Search (75% Typo Tolerance) + Editorial Archive + Sticky Lateral Sidebar */}
        <section id="archivo" aria-labelledby="archivo-titulo" className="container py-12 md:py-16">
          <div className="opens">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 id="archivo-titulo">Archivo y búsqueda</h2>
                <p className="standfirst mt-2">
                  Busca por tema o palabra clave; el buscador tolera errores de ortografía o dedos cruzados.
                </p>
              </div>

              <div className="flex items-center gap-2 ui-label text-xs">
                <span className="text-muted">Vista:</span>
                <button
                  type="button"
                  aria-pressed={viewMode === 'rows'}
                  onClick={() => setViewMode('rows')}
                  className={`btn btn--compact px-3 ${
                    viewMode === 'rows' ? 'btn--primary' : 'btn--secondary'
                  }`}
                >
                  <List className="h-4 w-4" aria-hidden="true" />
                  <span>Lista</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                  className={`btn btn--compact px-3 ${
                    viewMode === 'grid' ? 'btn--primary' : 'btn--secondary'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  <span>Tarjetas</span>
                </button>
              </div>
            </div>

            {/* Search Input & Category Filters */}
            <div id="buscador" className="mt-8 bg-paper-2 border-t border-rule-2 p-5 md:p-6">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
                <div className="relative lg:col-span-7">
                  <label htmlFor="insightora-search" className="visually-hidden">
                    Buscar artículos en Insightora
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="insightora-search"
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar (ej. presupuesto, frelancer, cosina, intelijencia)..."
                    className="editorial-input w-full pr-12 pl-11 text-base"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="ui-label absolute top-1/2 right-3 -translate-y-1/2 px-2 py-1 text-xs text-muted hover:text-ink"
                    >
                      Limpiar
                    </button>
                  ) : (
                    <kbd className="ui-label pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 border border-rule-2 px-1.5 py-0.5 text-xs text-muted sm:inline-block">
                      /
                    </kbd>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-5 lg:justify-end">
                  <label htmlFor="sort-select" className="ui-label text-xs text-muted">
                    Ordenar:
                  </label>
                  <select
                    id="sort-select"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    className="editorial-input min-h-[44px]! px-3 text-sm"
                  >
                    <option value="recent">Más recientes</option>
                    <option value="short">Lectura rápida</option>
                  </select>
                </div>
              </div>

              {/* Category Chips */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-rule pt-4" role="group" aria-label="Filtrar por área">
                <button
                  type="button"
                  aria-pressed={filter === 'Todas'}
                  onClick={() => setFilter('Todas')}
                  className={`btn btn--compact ${
                    filter === 'Todas' ? 'btn--primary' : 'btn--secondary bg-paper'
                  }`}
                >
                  Todas (<span className="num">{articles.length}</span>)
                </button>
                {CATEGORIES.map((cat) => {
                  const active = filter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(cat)}
                      className={`btn btn--compact ${
                        active ? 'btn--primary' : 'btn--secondary bg-paper'
                      }`}
                    >
                      {cat} (<span className="num">{counts[cat]}</span>)
                    </button>
                  );
                })}
              </div>

              {/* Fuzzy Search Notice / Correction Suggestion */}
              {query.trim() !== '' && (
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs ui-label" aria-live="polite">
                  <span className="text-muted">
                    <strong className="text-ink num">{visibleArticles.length}</strong>{' '}
                    {visibleArticles.length === 1 ? 'resultado' : 'resultados'} para «{query.trim()}»
                  </span>

                  {searchResult.usedFuzzy && (
                    <span className="tag tag--muted">
                      <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      Coincidencia ortográfica aproximada
                    </span>
                  )}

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
            </div>

            {/* 2-Column Content + Sticky Sidebar */}
            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-12">
              {/* Articles Column */}
              <div className="min-w-0">
                {visibleArticles.length === 0 ? (
                  <div className="border border-dashed border-rule-2 bg-paper-2 px-6 py-14 text-center">
                    <h3 className="text-2xl">Sin coincidencias exactas ni aproximadas</h3>
                    <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                      Prueba con una palabra más general o explora uno de estos temas frecuentes:
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      {['presupuesto', 'freelancer', 'cocina', 'reportes', 'ahorro'].map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setFilter('Todas');
                            setQuery(term);
                          }}
                          className="btn btn--secondary btn--compact bg-paper"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setFilter('Todas');
                      }}
                      className="btn btn--primary btn--compact mt-6"
                    >
                      Ver todo el archivo
                    </button>
                  </div>
                ) : viewMode === 'rows' ? (
                  <ol className="divide-y divide-rule border-t border-b border-rule">
                    {visibleArticles.map((art, index) => {
                      const numStr = String(index + 1).padStart(2, '0');
                      return (
                        <li key={art.slug} className="py-6">
                          <a
                            href={articleHref(art.slug)}
                            className="group grid grid-cols-1 gap-5 sm:grid-cols-[44px_148px_minmax(0,1fr)] sm:items-start"
                          >
                            <span
                              className="font-display num hidden text-3xl leading-none font-extrabold text-rule-2 group-hover:text-accent sm:block"
                              style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}
                              aria-hidden="true"
                            >
                              {numStr}
                            </span>

                            {art.image ? (
                              <div className="photo-frame aspect-[16/10] w-full shrink-0">
                                <img
                                  src={art.image}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="aspect-[16/10] w-full bg-paper-2 border border-rule" aria-hidden="true" />
                            )}

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-3 ui-label text-xs text-muted">
                                <span className="font-semibold text-accent">{art.category}</span>
                                <time dateTime={art.publishedAt}>{formatDate(art.publishedAt)}</time>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                  {art.readingTime}
                                </span>
                              </div>

                              <h3 className="mt-2 text-2xl leading-[1.08] text-ink group-hover:text-accent">
                                {art.title}
                              </h3>

                              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                                {art.description}
                              </p>

                              <span className="ui-label mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-rule-2 underline-offset-4 group-hover:decoration-accent">
                                Leer guía completa
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            </div>
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <ul className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    {visibleArticles.map((art) => (
                      <li key={art.slug} className="border-t border-rule pt-5">
                        <a href={articleHref(art.slug)} className="group flex h-full flex-col justify-between">
                          <div>
                            {art.image && (
                              <div className="photo-frame mb-4 aspect-[16/10] w-full">
                                <img
                                  src={art.image}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            )}
                            <div className="flex items-center justify-between ui-label text-xs text-muted">
                              <span className="font-semibold text-accent">{art.category}</span>
                              <span>{art.readingTime}</span>
                            </div>
                            <h3 className="mt-2.5 text-2xl leading-[1.08] text-ink group-hover:text-accent">
                              {art.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-ink-2">
                              {art.description}
                            </p>
                          </div>
                          <span className="ui-label mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-rule-2 underline-offset-4 group-hover:decoration-accent">
                            Leer guía
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Sticky Lateral Column: Recommended Articles + Ad Spaces */}
              <aside aria-label="Columna lateral editorial" className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start">
                <section aria-labelledby="home-rec-heading" className="opens-thin bg-paper-2 p-5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
                    <h3 id="home-rec-heading" className="text-xl font-extrabold">
                      Lecturas recomendadas
                    </h3>
                  </div>

                  <ul className="mt-4 divide-y divide-rule">
                    {recommendedArticles.map((rec, idx) => (
                      <li key={rec.slug} className="py-3.5 first:pt-1 last:pb-0">
                        <a href={articleHref(rec.slug)} className="group grid grid-cols-[26px_minmax(0,1fr)] gap-2.5 items-start">
                          <span
                            className="font-display num text-lg font-extrabold text-muted group-hover:text-accent"
                            style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}
                          >
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="ui-label block text-xs text-accent">{rec.category}</span>
                            <p className="mt-0.5 font-display text-base font-extrabold leading-snug text-ink group-hover:text-accent" style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}>
                              {rec.title}
                            </p>
                            <span className="ui-label mt-1 block text-xs text-muted">
                              {rec.readingTime} de lectura
                            </span>
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* AdSense Slot: Lateral 300x250 */}
                <aside className="ad-slot min-h-[260px]" data-ad-slot="home-sidebar-top">
                  <span className="ad-slot__label">Publicidad</span>
                  <p className="mt-1 max-w-[26ch] font-body text-xs text-muted">
                    Espacio lateral pensado para bloque 300 × 250
                  </p>
                </aside>

                {/* AdSense Slot: Lateral Tall Desktop */}
                <aside className="ad-slot hidden min-h-[420px] lg:flex" data-ad-slot="home-sidebar-sticky">
                  <span className="ad-slot__label">Publicidad</span>
                  <p className="mt-1 max-w-[26ch] font-body text-xs text-muted">
                    Espacio lateral fijo para lectura larga (300 × 600)
                  </p>
                </aside>
              </aside>
            </div>
          </div>
        </section>

        {/* Thematic Editorial Directory (Asymmetric 2x2 Hairline Ledger) */}
        <section aria-labelledby="areas-titulo" className="container py-12 md:py-16">
          <div className="opens">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
              <h2 id="areas-titulo" className="md:col-span-6">
                Cuatro líneas editoriales
              </h2>
              <p className="standfirst md:col-span-6">
                Cada sección cubre problemas concretos con pasos aplicables desde el primer día.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 border-t border-rule md:grid-cols-2">
              {CATEGORIES.map((cat, idx) => {
                const latest = latestByCategory[cat];
                const isRightCol = idx % 2 === 1;
                return (
                  <div
                    key={cat}
                    className={`flex flex-col justify-between border-b border-rule py-7 ${
                      isRightCol ? 'md:border-l md:pl-8' : 'md:pr-8'
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-3xl">{cat}</h3>
                        <span className="ui-label num text-xs text-muted">
                          {counts[cat]} {counts[cat] === 1 ? 'guía' : 'guías'}
                        </span>
                      </div>
                      <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-ink-2">
                        {CATEGORY_COPY[cat]}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:items-center sm:justify-between">
                      {latest && (
                        <a
                          href={articleHref(latest.slug)}
                          className="editorial-link truncate text-sm font-medium text-ink"
                        >
                          Reciente: {latest.title}
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => selectCategory(cat, true)}
                        className="btn btn--secondary btn--compact whitespace-nowrap shrink-0 self-start sm:self-auto"
                      >
                        Ver sección
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Inverted Ink Editorial Band */}
        <section aria-label="Principios de la publicación" className="bg-ink text-paper py-14 md:py-20">
          <div className="container grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p
                className="font-display text-[clamp(2rem,3.5vw,3.25rem)] font-extrabold leading-[1.04] text-paper"
                style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}
              >
                Contenido útil en español, sin muros de pago ni relleno.
              </p>
              <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-paper/80">
                Cada guía revisa ejemplos reales, cifras claras y fuentes verificables para ayudarte a decidir con calma.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="/acerca/"
                  className="ui-label inline-flex min-h-[48px] items-center justify-center border border-paper bg-paper px-6 text-sm font-medium text-ink transition-colors hover:bg-accent hover:border-accent hover:text-accent-ink"
                >
                  Cómo trabajamos
                </a>
                <a
                  href="/contacto/"
                  className="ui-label inline-flex min-h-[48px] items-center justify-center border border-paper/40 px-6 text-sm font-medium text-paper transition-colors hover:border-paper"
                >
                  Proponer un tema
                </a>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-6 border-t border-paper/20 pt-6 sm:grid-cols-3 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div>
                <dt className="ui-label text-xs text-paper/70">Archivo abierto</dt>
                <dd
                  className="font-display num mt-1 text-4xl font-extrabold text-paper"
                  style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}
                >
                  {articles.length}
                </dd>
              </div>
              <div>
                <dt className="ui-label text-xs text-paper/70">Temáticas</dt>
                <dd
                  className="font-display num mt-1 text-4xl font-extrabold text-paper"
                  style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}
                >
                  4
                </dd>
              </div>
              <div>
                <dt className="ui-label text-xs text-paper/70">Tolerancia de búsqueda</dt>
                <dd
                  className="font-display num mt-1 text-4xl font-extrabold text-paper"
                  style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}
                >
                  75%
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* AdSense Slot #2 + Editorial Transparency */}
        <section aria-label="Transparencia y publicidad inferior" className="container py-12 md:py-16">
          <aside className="ad-slot min-h-[100px] mb-10" data-ad-slot="home-bottom-banner">
            <span className="ad-slot__label">Publicidad</span>
            <p className="mt-1 font-body text-xs text-muted">
              Espacio reservado para anuncio de cierre (adaptable)
            </p>
          </aside>

          <div className="grid grid-cols-1 gap-8 border-t border-rule pt-8 md:grid-cols-3">
            <div>
              <h3 className="text-xl">Transparencia editorial</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                El sitio se sostiene mediante publicidad de terceros (Google AdSense) y enlaces informativos. Ningún patrocinio determina qué herramientas recomendamos.
              </p>
            </div>
            <div>
              <h3 className="text-xl">Privacidad y cookies</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                Puedes leer sin registrarte. Administra las preferencias de medición y anuncios en nuestra{' '}
                <a href="/politica-de-privacidad/" className="editorial-link text-ink">
                  política de privacidad
                </a>
                .
              </p>
            </div>
            <div>
              <h3 className="text-xl">Correcciones y contacto</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                Si encuentras un error o cambio de tarifa, escríbenos por{' '}
                <a href="/contacto/" className="editorial-link text-ink">
                  la página de contacto
                </a>{' '}
                o revisa los{' '}
                <a href="/terminos-de-uso/" className="editorial-link text-ink">
                  términos de uso
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Colophon Footer */}
      <footer className="opens bg-paper-2 text-ink-2">
        <div className="container py-12 md:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <a
                href="/"
                className="font-display text-3xl font-extrabold tracking-tight text-ink"
                style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}
              >
                Insightora
              </a>
              <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-muted">
                Publicación digital independiente en español. Guías prácticas sobre finanzas personales, inteligencia artificial, hogar y herramientas verificadas.
              </p>
              <p className="mt-4 ui-label text-xs text-muted">
                Contacto editorial:{' '}
                <a href="mailto:michi99.mx@gmail.com" className="editorial-link text-ink">
                  michi99.mx@gmail.com
                </a>
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="ui-label border-b border-rule-2 pb-2 text-sm font-semibold text-ink">Secciones</p>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
                {CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => selectCategory(cat, true)}
                      className="editorial-link cursor-pointer text-left hover:text-ink"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="ui-label border-b border-rule-2 pb-2 text-sm font-semibold text-ink">Publicación y legal</p>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
                <li><a href="/acerca/" className="editorial-link hover:text-ink">Acerca de Insightora</a></li>
                <li><a href="/contacto/" className="editorial-link hover:text-ink">Contacto</a></li>
                <li><a href="/politica-de-privacidad/" className="editorial-link hover:text-ink">Política de privacidad</a></li>
                <li><a href="/terminos-de-uso/" className="editorial-link hover:text-ink">Términos de uso</a></li>
                <li><a href="/rss.xml" className="editorial-link hover:text-ink">Fuente RSS</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-rule pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p className="ui-label">
              © {new Date().getFullYear()} insightora.blog. Contenido informativo, no sustituye asesoría profesional.
            </p>
            <p data-credits className="ui-label">
              Fotografías: Wikimedia Commons (licencias abiertas)
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
