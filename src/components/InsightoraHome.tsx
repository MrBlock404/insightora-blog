import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  Moon,
  Search,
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
type SortMode = 'recent' | 'alpha';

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

function articleHref(slug: string): string {
  return `/articulos/${slug}/`;
}

function categoryHref(cat: Category): string {
  return `/categoria/${CATEGORY_SLUGS[cat]}/`;
}

export default function InsightoraHome({ articles }: Props) {
  const [filter, setFilter] = useState<Filter>('Todas');
  const [query, setQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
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

  const featuredArticle = useMemo(
    () => articles.find((a) => a.featured) ?? articles[0],
    [articles]
  );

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

  const categoryPool = useMemo(() => {
    return filter === 'Todas'
      ? articles
      : articles.filter((a) => a.category === filter);
  }, [articles, filter]);

  const searchResult = useMemo(() => {
    return searchArticlesFuzzy(categoryPool, query, 0.68);
  }, [categoryPool, query]);

  const visibleArticles = useMemo(() => {
    const list = searchResult.matches.map((m) => m.article);
    if (query.trim()) {
      return list;
    }
    if (sortMode === 'alpha') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, 'es'));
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
              {CATEGORIES.map((cat) => (
                <a
                  key={cat}
                  href={categoryHref(cat)}
                  className="editorial-link whitespace-nowrap py-1 text-ink-2 hover:text-ink"
                >
                  {cat}
                </a>
              ))}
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
              {CATEGORIES.map((cat) => (
                <a
                  key={cat}
                  href={categoryHref(cat)}
                  className="border-b border-rule py-2.5 text-sm text-ink"
                >
                  {cat}
                </a>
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
        {/* Clean Editorial Stage Hero */}
        <section aria-label="Portada" className="border-b border-rule">
          <div className="container grid grid-cols-1 items-center gap-8 py-8 md:py-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h1 className="max-w-[16ch] text-[clamp(2.5rem,5vw,4.75rem)] leading-[0.95]">
                Decisiones claras sin ruido técnico.
              </h1>

              <p className="standfirst mt-4 max-w-[46ch]">
                Guías prácticas para organizar tu dinero, automatizar tareas y cuidar tu hogar.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {featuredArticle && (
                  <a href={articleHref(featuredArticle.slug)} className="btn btn--primary">
                    Leer guía destacada
                  </a>
                )}
                <a href="#archivo" className="btn btn--secondary">
                  Explorar archivo
                </a>
              </div>
            </div>

            {featuredArticle && (
              <div className="lg:col-span-5">
                <a
                  href={articleHref(featuredArticle.slug)}
                  className="group block border border-rule bg-paper-2 transition-colors hover:border-ink"
                >
                  <div className="photo-frame relative aspect-[16/10] w-full">
                    {featuredArticle.image && (
                      <img
                        src={featuredArticle.image}
                        alt={featuredArticle.title}
                        fetchpriority="high"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="tag absolute top-3 left-3 z-10">
                      {featuredArticle.category}
                    </span>
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/3"
                      style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)' }}
                      aria-hidden="true"
                    />
                    <h2 className="absolute inset-x-4 bottom-4 z-10 text-xl leading-[1.08] text-white sm:text-2xl">
                      {featuredArticle.title}
                    </h2>
                  </div>
                  <p className="p-4 line-clamp-2 text-sm leading-relaxed text-ink-2">
                    {featuredArticle.description}
                  </p>
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Interactive Search (75% Typo Tolerance) + Tight Visual Grid + Sticky Lateral Sidebar */}
        <section id="archivo" aria-labelledby="archivo-titulo" className="container py-12 md:py-16">
          <div className="opens">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id="archivo-titulo">Archivo y búsqueda</h2>
                <p className="standfirst mt-2">
                  Encuentra guías por tema o palabra clave; el buscador tolera errores de ortografía.
                </p>
              </div>
            </div>

            {/* Search Input & Category Filters */}
            <div id="buscador" className="mt-6 bg-paper-2 border-t border-rule-2 p-5">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
                <div className="relative lg:col-span-8">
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
                    placeholder="Buscar..."
                    className="editorial-input w-full pr-12 pl-11 text-base"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="ui-label absolute top-1/2 right-3 -translate-y-1/2 px-2 py-1 text-xs text-muted hover:text-ink"
                    >
                      Limpiar
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-4 lg:justify-end">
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
                    <option value="alpha">Alfabético</option>
                  </select>
                </div>
              </div>

              {/* Category Chips (no counts) */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-rule pt-4" role="group" aria-label="Filtrar por sección">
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
                      {cat}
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

            {/* 2-Column Content: Tight Cover Grid + Sticky Lateral Sidebar */}
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:gap-10">
              {/* Articles Grid */}
              <div className="min-w-0">
                {visibleArticles.length === 0 ? (
                  <div className="border border-dashed border-rule-2 bg-paper-2 px-6 py-14 text-center">
                    <h3 className="text-2xl">Sin coincidencias</h3>
                    <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                      Prueba con otra palabra o explora por sección.
                    </p>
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
                ) : (
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {visibleArticles.map((art) => (
                      <li key={art.slug}>
                        <a
                          href={articleHref(art.slug)}
                          className="group flex h-full flex-col border border-rule bg-paper-2 transition-colors hover:border-ink"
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
                            <span className="tag absolute top-2.5 left-2.5 z-10">
                              {art.category}
                            </span>
                            <div
                              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/4"
                              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)' }}
                              aria-hidden="true"
                            />
                            <h3 className="absolute inset-x-3.5 bottom-3.5 z-10 text-lg leading-[1.1] text-white sm:text-xl">
                              {art.title}
                            </h3>
                          </div>
                          <p className="line-clamp-2 p-3.5 text-sm leading-relaxed text-ink-2">
                            {art.description}
                          </p>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Sticky Lateral Column: Recommended Articles (clean) + Square Ad Spaces */}
              <aside aria-label="Columna lateral editorial" className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
                <section aria-labelledby="home-rec-heading" className="opens-thin bg-paper-2 p-5">
                  <h3 id="home-rec-heading" className="text-xl font-extrabold">
                    Lecturas recomendadas
                  </h3>

                  <ul className="mt-4 divide-y divide-rule">
                    {recommendedArticles.map((rec) => (
                      <li key={rec.slug} className="py-3 first:pt-1 last:pb-0">
                        <a href={articleHref(rec.slug)} className="group block">
                          <span className="ui-label block text-xs text-accent">{rec.category}</span>
                          <p className="mt-0.5 font-display text-base font-extrabold leading-snug text-ink group-hover:text-accent" style={{ fontVariationSettings: '"wdth" 75, "opsz" 96' }}>
                            {rec.title}
                          </p>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* AdSense Slot: Square 300x250 */}
                <aside className="ad-slot min-h-[250px]" data-ad-slot="home-sidebar-top">
                  <span className="ad-slot__label">Publicidad</span>
                </aside>

                {/* AdSense Slot: Square/Tall Desktop */}
                <aside className="ad-slot hidden min-h-[300px] lg:flex" data-ad-slot="home-sidebar-sticky">
                  <span className="ad-slot__label">Publicidad</span>
                </aside>
              </aside>
            </div>
          </div>
        </section>

        {/* Thematic Editorial Directory linking to dedicated section pages */}
        <section aria-labelledby="areas-titulo" className="container py-12 md:py-16">
          <div className="opens">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
              <h2 id="areas-titulo" className="md:col-span-6">
                Secciones editoriales
              </h2>
              <p className="standfirst md:col-span-6">
                Explora cada línea temática en su propia página con búsqueda dedicada.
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
                      <h3 className="text-3xl">{cat}</h3>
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
                      <a
                        href={categoryHref(cat)}
                        className="btn btn--secondary btn--compact whitespace-nowrap shrink-0 self-start sm:self-auto"
                      >
                        Ver sección
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Ad Slot */}
        <section aria-label="Publicidad inferior" className="container pb-12">
          <aside className="ad-slot min-h-[100px]" data-ad-slot="home-bottom-banner">
            <span className="ad-slot__label">Publicidad</span>
          </aside>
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
                    <a href={categoryHref(cat)} className="editorial-link hover:text-ink">
                      {cat}
                    </a>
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
