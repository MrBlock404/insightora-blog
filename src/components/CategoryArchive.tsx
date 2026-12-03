import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { searchArticlesFuzzy } from '../utils/fuzzySearch';
import type { ArticleSummary } from './InsightoraHome';

type Category = ArticleSummary['category'];
const CATEGORIES: readonly Category[] = [
  'Finanzas',
  'IA y Productividad',
  'Hogar',
  'Herramientas',
];

interface Props {
  category?: Category;
  categoryDescription?: string;
  allArticles: ArticleSummary[];
}

export default function CategoryArchive({
  category,
  categoryDescription = '',
  allArticles,
}: Props) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<'Todas' | Category>(category ?? 'Todas');

  const pool = useMemo(() => {
    return selected === 'Todas'
      ? allArticles
      : allArticles.filter((a) => a.category === selected);
  }, [allArticles, selected]);

  const searchResult = useMemo(() => {
    return searchArticlesFuzzy(pool, query, 0.68);
  }, [pool, query]);

  const visibleArticles = useMemo(() => {
    return searchResult.matches.map((m) => m.article);
  }, [searchResult.matches]);

  return (
    <div>
      <header className="pb-5">
        <h1 className="text-[clamp(2rem,4vw,3.5rem)] leading-[1.02]">
          {category ?? 'Todos los artículos'}
        </h1>
        {categoryDescription && (
          <p className="standfirst mt-2 max-w-[54ch]">{categoryDescription}</p>
        )}
      </header>

      <div className="bg-paper-2 p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-5">
            <label htmlFor="cat-search" className="visually-hidden">
              Buscar guías
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="cat-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar..."
              className="editorial-input min-h-[44px]! w-full pr-14 pl-10 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="ui-label absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted hover:text-ink"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 md:col-span-7 md:justify-end" role="group" aria-label="Filtrar por sección">
            <button
              type="button"
              aria-pressed={selected === 'Todas'}
              onClick={() => setSelected('Todas')}
              className={`btn btn--compact ${
                selected === 'Todas' ? 'btn--primary' : 'btn--secondary bg-paper'
              }`}
            >
              Todas
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={selected === cat}
                onClick={() => setSelected(cat)}
                className={`btn btn--compact ${
                  selected === cat ? 'btn--primary' : 'btn--secondary bg-paper'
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
              <strong className="text-ink num">{visibleArticles.length}</strong>{' '}
              {visibleArticles.length === 1 ? 'resultado' : 'resultados'}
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
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          {visibleArticles.length === 0 ? (
            <div className="border border-dashed border-rule-2 bg-paper-2 px-6 py-12 text-center">
              <p className="text-base text-muted">Sin resultados para esta búsqueda.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelected('Todas');
                }}
                className="btn btn--primary btn--compact mt-4"
              >
                Restablecer
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleArticles.map((art) => (
                <li key={art.slug}>
                  <a
                    href={`/articulos/${art.slug}/`}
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
                      <span className="tag tag--dark-blue absolute top-0 left-0 z-10 px-2.5 py-0.5">
                        {art.category}
                      </span>
                      <div
                        className="card-scrim pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/4"
                        aria-hidden="true"
                      />
                      <h2 className="absolute inset-x-3.5 bottom-3.5 z-10 text-lg leading-[1.14] !text-white sm:text-xl">
                        {art.title}
                      </h2>
                    </div>
                    <p className="p-3.5 text-sm leading-relaxed text-ink-2">
                      {art.description}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside aria-label="Publicidad lateral" className="flex flex-col gap-5 lg:sticky lg:top-20 lg:self-start">
          <aside className="ad-slot min-h-[250px]" data-ad-slot="category-sidebar-top">
            <span className="ad-slot__label">Publicidad</span>
          </aside>
          <aside className="ad-slot hidden min-h-[280px] lg:flex" data-ad-slot="category-sidebar-bottom">
            <span className="ad-slot__label">Publicidad</span>
          </aside>
        </aside>
      </div>
    </div>
  );
}
