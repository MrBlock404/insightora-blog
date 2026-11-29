import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Clock, Home, Search, Sparkles, TrendingUp, Wrench, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import BlurText from './BlurText/BlurText';
import SpotlightCard from './SpotlightCard/SpotlightCard';

export interface ArticleSummary {
  slug: string;
  title: string;
  description: string;
  category: 'Finanzas' | 'IA y Productividad' | 'Hogar' | 'Herramientas';
  publishedAt: string;
  readingTime: string;
  image?: string;
  featured: boolean;
}

type Category = ArticleSummary['category'];
type Filter = 'Todas' | Category;

gsap.registerPlugin(useGSAP);

const CATEGORIES: readonly Category[] = ['Finanzas', 'IA y Productividad', 'Hogar', 'Herramientas'];
const ICONS: Record<Category, LucideIcon> = {
  'Finanzas': TrendingUp,
  'IA y Productividad': Sparkles,
  'Hogar': Home,
  'Herramientas': Wrench,
};

const norm = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const fmtDate = (s: string): string => {
  const d = new Date(s.length === 10 ? `${s}T12:00:00` : s);
  return Number.isNaN(d.getTime())
    ? s
    : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
};

const hrefOf = (a: ArticleSummary): string => `/articulos/${a.slug}/`;

function Cover({ article, className }: { article: ArticleSummary; className: string }) {
  const Icon = ICONS[article.category];
  if (article.image) {
    return (
      <img
        src={article.image}
        alt=""
        loading="lazy"
        decoding="async"
        className={`${className} object-cover`}
      />
    );
  }
  return (
    <div className={`${className} flex items-center justify-center bg-linear-to-br from-accent-soft to-surface`} aria-hidden="true">
      <Icon className="h-10 w-10 text-accent" strokeWidth={1.25} />
    </div>
  );
}

function Meta({ article }: { article: ArticleSummary }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mut">
      <span className="font-semibold text-accent">{article.category}</span>
      <time dateTime={article.publishedAt}>{fmtDate(article.publishedAt)}</time>
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3 w-3" aria-hidden="true" />
        {article.readingTime}
      </span>
    </p>
  );
}

export default function InsightoraHome({ articles }: { articles: ArticleSummary[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>('Todas');
  const [query, setQuery] = useState<string>('');
  const [reduce, setReduce] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduce(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const q = norm(query.trim());

  const counts = useMemo(() => {
    const c: Record<Category, number> = { 'Finanzas': 0, 'IA y Productividad': 0, 'Hogar': 0, 'Herramientas': 0 };
    for (const a of articles) c[a.category] += 1;
    return c;
  }, [articles]);

  const filtered = useMemo(
    () =>
      articles.filter(
        (a) =>
          (filter === 'Todas' || a.category === filter) &&
          (q === '' || norm(`${a.title} ${a.description} ${a.category}`).includes(q)),
      ),
    [articles, filter, q],
  );

  const showLead = filter === 'Todas' && q === '';
  const lead: ArticleSummary | undefined = showLead
    ? (articles.find((a) => a.featured) ?? articles[0])
    : undefined;
  const grid = lead ? filtered.filter((a) => a.slug !== lead.slug) : filtered;
  const resultKey = filtered.map((a) => a.slug).join('|');

  // Secuencia de entrada única
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .from('[data-intro="rule"]', { scaleX: 0, transformOrigin: 'left center', duration: 1 })
          .from('[data-intro="support"]', { opacity: 0, y: 12, duration: 0.7, stagger: 0.12 }, '-=0.2');
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Respuesta visual al filtrar o buscar
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-card]', {
          opacity: 0,
          y: 14,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [filter, resultKey], revertOnUpdate: true },
  );

  const chip = (active: boolean): string =>
    `rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
      active ? 'border-ink bg-ink text-bg' : 'border-line text-mut hover:border-ink hover:text-ink'
    }`;

  return (
    <div ref={root} className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <a href="/" className="font-display text-2xl font-semibold tracking-tight">Insightora</a>
          <nav aria-label="Principal" className="flex items-center gap-5 text-sm text-mut">
            <a href="/acerca/" className="hover:text-ink">Acerca</a>
            <a href="/contacto/" className="hover:text-ink">Contacto</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 pb-10 pt-14 md:pb-14 md:pt-24">
          <div data-intro="rule" className="mb-8 h-0.5 w-24 bg-accent" />
          <div role="heading" aria-level={1} className="font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl md:text-7xl">
            {reduce ? (
              <p>Ideas claras para decidir mejor sobre tu dinero, tu tiempo y tu casa.</p>
            ) : (
              <BlurText
                text="Ideas claras para decidir mejor sobre tu dinero, tu tiempo y tu casa."
                delay={70}
                animateBy="words"
                direction="top"
                className="max-w-4xl"
              />
            )}
          </div>
          <p data-intro="support" className="mt-8 max-w-xl text-base leading-relaxed text-mut md:text-lg">
            Guías prácticas de finanzas personales, inteligencia artificial, productividad, hogar y herramientas, escritas para aplicarse hoy.
          </p>

          <form role="search" onSubmit={(e) => e.preventDefault()} data-intro="support" className="relative mt-8 max-w-md">
            <label htmlFor="buscar" className="sr-only">Buscar artículos</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mut" aria-hidden="true" />
            <input
              id="buscar"
              type="search"
              value={query}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
              placeholder="Buscar por tema o palabra"
              autoComplete="off"
              className="w-full rounded-full border border-line bg-surface py-3 pl-11 pr-11 text-sm text-ink placeholder:text-mut focus:border-accent focus:outline-none"
            />
            {query !== '' && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Borrar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-mut hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </section>

        {lead && (
          <section aria-label="Artículo destacado" className="mx-auto max-w-6xl px-5 pb-14">
            <a href={hrefOf(lead)} className="group grid gap-6 border-y border-line py-8 md:grid-cols-2 md:gap-10 md:py-10">
              <Cover article={lead} className="aspect-[16/10] w-full rounded-lg" />
              <div className="flex flex-col justify-center gap-4">
                <Meta article={lead} />
                <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight group-hover:text-accent md:text-4xl">
                  {lead.title}
                </h2>
                <p className="max-w-prose leading-relaxed text-mut">{lead.description}</p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  Leer artículo <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </a>
          </section>
        )}

        <section aria-labelledby="titulo-articulos" className="mx-auto max-w-6xl px-5 pb-20">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 id="titulo-articulos" className="font-display text-2xl font-semibold md:text-3xl">
              {showLead ? 'Más lecturas' : 'Resultados'}
            </h2>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
              <button type="button" aria-pressed={filter === 'Todas'} onClick={() => setFilter('Todas')} className={`${chip(filter === 'Todas')} shrink-0`}>
                Todas ({articles.length})
              </button>
              {CATEGORIES.map((c) => (
                <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className={`${chip(filter === c)} shrink-0`}>
                  {c} ({counts[c]})
                </button>
              ))}
            </div>
          </div>

          <p className="sr-only" aria-live="polite">{filtered.length} artículos encontrados</p>

          {grid.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-14 text-center">
              <p className="font-display text-xl font-semibold">
                {filtered.length === 0 ? 'No encontramos artículos con ese criterio.' : 'Ese es el único artículo por ahora.'}
              </p>
              {filtered.length === 0 && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); setFilter('Todas'); }}
                  className="mt-4 text-sm font-semibold text-accent underline underline-offset-4"
                >
                  Ver todos los artículos
                </button>
              )}
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {grid.map((a) => (
                <li key={a.slug} data-card>
                  <SpotlightCard
                    className="h-full overflow-hidden rounded-xl! border-line! bg-bg! p-0!"
                    spotlightColor="rgba(59,130,246,0.14)"
                  >
                    <a href={hrefOf(a)} className="group flex h-full flex-col">
                      <Cover article={a} className="aspect-[16/9] w-full" />
                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <Meta article={a} />
                        <h3 className="font-display text-xl font-semibold leading-snug group-hover:text-accent">{a.title}</h3>
                        <p className="line-clamp-3 text-sm leading-relaxed text-mut">{a.description}</p>
                      </div>
                    </a>
                  </SpotlightCard>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="font-display text-xl font-semibold">Insightora</p>
            <p className="mt-2 text-sm leading-relaxed text-mut">
              Publicación digital independiente. El contenido es informativo y no sustituye la asesoría profesional.
            </p>
          </div>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-mut">
            <a href="/acerca/" className="hover:text-ink">Acerca</a>
            <a href="/contacto/" className="hover:text-ink">Contacto</a>
            <a href="/politica-de-privacidad/" className="hover:text-ink">Política de privacidad</a>
            <a href="/terminos-de-uso/" className="hover:text-ink">Términos de uso</a>
          </nav>
        </div>
        <p className="border-t border-line px-5 py-4 text-center text-xs text-mut">
          © {new Date().getFullYear()} Insightora. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}
