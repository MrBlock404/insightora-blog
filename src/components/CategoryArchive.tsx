import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { searchArticlesFuzzy } from '../utils/fuzzySearch';
import type { ArticleSummary } from './InsightoraHome';

interface Props {
  category: ArticleSummary['category'];
  categoryDescription: string;
  allArticles: ArticleSummary[];
}

export default function CategoryArchive({
  category,
  categoryDescription,
  allArticles,
}: Props) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'section' | 'all'>('section');

  const pool = useMemo(() => {
    return scope === 'section'
      ? allArticles.filter((a) => a.category === category)
      : allArticles;
  }, [allArticles, category, scope]);

  const searchResult = useMemo(() => {
    return searchArticlesFuzzy(pool, query, 0.68);
  }, [pool, query]);

  const visibleArticles = useMemo(() => {
    return searchResult.matches.map((m) => m.article);
  }, [searchResult.matches]);

  return (
    <div>
      <header className="border-b border-rule pb-8">
        <span className="tag">{category}</span>
        <h1 className="mt-4 text-[clamp(2.25rem,4.5vw,4rem)] leading-[0.98]">
          {category}
        </h1>
        <p className="standfirst mt-3 max-w-[54ch]">{categoryDescription}</p>
      </header>

      <div className="mt-8 bg-paper-2 border-t border-rule-2 p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-7">
            <label htmlFor="cat-search" className="visually-hidden">
              Buscar guías
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="cat-search"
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

          <div className="flex flex-wrap items-center gap-2 md:col-span-5 md:justify-end" role="group" aria-label="Alcance de búsqueda">
            <button
              type="button"
              aria-pressed={scope === 'section'}
              onClick={() => setScope('section')}
              className={`btn btn--compact ${
                scope === 'section' ? 'btn--primary' : 'btn--secondary bg-paper'
              }`}
            >
              Solo {category}
            </button>
            <button
              type="button"
              aria-pressed={scope === 'all'}
              onClick={() => setScope('all')}
              className={`btn btn--compact ${
                scope === 'all' ? 'btn--primary' : 'btn--secondary bg-paper'
              }`}
            >
              Todas las secciones
            </button>
          </div>
        </div>

        {query.trim() !== '' && (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs ui-label" aria-live="polite">
            <span className="text-muted">
              <strong className="text-ink num">{visibleArticles.length}</strong>{' '}
              {visibleArticles.length === 1 ? 'resultado' : 'resultados'} para «{query.trim()}»
            </span>
            {searchResult.usedFuzzy && (
              <span className="tag tag--muted">Coincidencia ortográfica aproximada</span>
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

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:gap-10">
        <div className="min-w-0">
          {visibleArticles.length === 0 ? (
            <div className="border border-dashed border-rule-2 bg-paper-2 px-6 py-14 text-center">
              <h2 className="text-2xl">Sin coincidencias</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Prueba buscar en todas las secciones o limpia el filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setScope('all');
                }}
                className="btn btn--primary btn--compact mt-5"
              >
                Buscar en todas
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleArticles.map((art) => (
                <li key={art.slug}>
                  <a
                    href={`/articulos/${art.slug}/`}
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
                      <h2 className="absolute inset-x-3.5 bottom-3.5 z-10 text-lg leading-[1.1] text-white sm:text-xl">
                        {art.title}
                      </h2>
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

        <aside aria-label="Publicidad lateral" className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <aside className="ad-slot min-h-[250px]" data-ad-slot="category-sidebar-top">
            <span className="ad-slot__label">Publicidad</span>
          </aside>
          <aside className="ad-slot hidden min-h-[300px] lg:flex" data-ad-slot="category-sidebar-bottom">
            <span className="ad-slot__label">Publicidad</span>
          </aside>
        </aside>
      </div>
    </div>
  );
}
