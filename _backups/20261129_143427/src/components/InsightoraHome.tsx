import React, { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, Clock, Cpu, Home, Search, Calculator, Wallet } from 'lucide-react';
import BlurText from './BlurText/BlurText';

gsap.registerPlugin(useGSAP, ScrollTrigger);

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

interface Props {
  articles: ArticleSummary[];
}

const CATEGORIES = ['Todos', 'Finanzas', 'IA y Productividad', 'Hogar', 'Herramientas'] as const;

function CategoryIcon({ category }: { category: ArticleSummary['category'] }) {
  const cls = 'h-4 w-4 text-[var(--accent)] shrink-0';
  switch (category) {
    case 'Finanzas':
      return <Wallet className={cls} aria-hidden="true" />;
    case 'IA y Productividad':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'Hogar':
      return <Home className={cls} aria-hidden="true" />;
    case 'Herramientas':
      return <Calculator className={cls} aria-hidden="true" />;
  }
}

export default function InsightoraHome({ articles }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [query, setQuery] = useState<string>('');
  const rootRef = useRef<HTMLDivElement>(null);

  const featuredArticle = useMemo(
    () => articles.find((a) => a.featured) ?? articles[0],
    [articles]
  );

  const sideArticles = useMemo(
    () => articles.filter((a) => a.slug !== featuredArticle?.slug).slice(0, 4),
    [articles, featuredArticle]
  );

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const catOk = selectedCategory === 'Todos' || a.category === selectedCategory;
      const textOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [articles, selectedCategory, query]);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.from('.ed-reveal', {
        y: 16,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      gsap.from('.ed-row', {
        scrollTrigger: {
          trigger: '.ed-archive',
          start: 'top 86%',
          once: true
        },
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      });
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Masthead */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
          <a href="/" className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
            Insightora
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[var(--mut)] md:flex" aria-label="Secciones">
            {CATEGORIES.slice(1).map((cat) => (
              <a
                key={cat}
                href="#archivo"
                onClick={() => setSelectedCategory(cat)}
                className="cursor-pointer transition-colors hover:text-[var(--ink)]"
              >
                {cat}
              </a>
            ))}
          </nav>

          <div className="relative w-44 sm:w-60">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--mut)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar..."
              aria-label="Buscar artículos"
              className="w-full rounded-md border border-[var(--line)] bg-[var(--surface)] py-1.5 pr-3 pl-9 text-sm text-[var(--ink)] placeholder:text-[var(--mut)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 pt-10 pb-24">
        {/* Asymmetric Swiss Editorial Lead */}
        <section aria-label="Portada" className="grid grid-cols-1 gap-10 border-b border-[var(--line)] pb-12 lg:grid-cols-12 lg:gap-12">
          {featuredArticle && (
            <div className="ed-reveal flex flex-col justify-between lg:col-span-7 lg:pr-6">
              <div>
                <div className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[var(--accent)] uppercase">
                  <span>{featuredArticle.category}</span>
                  <span className="text-[var(--mut)]" aria-hidden="true">·</span>
                  <span className="font-normal text-[var(--mut)]">{featuredArticle.publishedAt}</span>
                </div>

                <h1 className="font-display mt-5 text-4xl leading-[1.08] font-normal tracking-tight text-[var(--ink)] sm:text-[3.25rem]">
                  <BlurText
                    text={featuredArticle.title}
                    delay={35}
                    animateBy="words"
                    direction="bottom"
                    trigger="load"
                  />
                </h1>

                <p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-[var(--mut)]">
                  {featuredArticle.description}
                </p>

                {featuredArticle.image && (
                  <div className="mt-6 overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)]">
                    <img
                      src={featuredArticle.image}
                      alt={featuredArticle.title}
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--mut)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {featuredArticle.readingTime} de lectura
                </span>

                <a
                  href={`/articulos/${featuredArticle.slug}`}
                  className="group inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                >
                  Leer artículo completo
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          )}

          {/* Editorial Index Rail (no generic cards) */}
          <aside className="ed-reveal lg:col-span-5 lg:border-l lg:border-[var(--line)] lg:pl-10" aria-label="En esta edición">
            <p className="border-b border-[var(--line)] pb-3 text-xs font-semibold tracking-wider text-[var(--mut)] uppercase">
              En esta edición
            </p>

            <div className="divide-y divide-[var(--line)]">
              {sideArticles.map((art) => (
                <a
                  key={art.slug}
                  href={`/articulos/${art.slug}`}
                  className="group flex cursor-pointer items-start justify-between gap-4 py-4 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 rounded-md border border-[var(--line)] bg-[var(--surface)] p-1.5">
                      <CategoryIcon category={art.category} />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-[var(--accent)]">{art.category}</span>
                      <h2 className="mt-1 text-base leading-snug font-semibold text-[var(--ink)] group-hover:underline group-hover:decoration-[var(--accent)] group-hover:underline-offset-4">
                        {art.title}
                      </h2>
                      <span className="mt-1.5 block text-xs text-[var(--mut)]">{art.readingTime}</span>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="mt-1 h-4 w-4 shrink-0 text-[var(--mut)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </aside>
        </section>

        {/* Clean Editorial Band */}
        <section id="archivo" aria-label="Archivo de guías" className="ed-archive pt-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
            <h2 className="font-display text-2xl font-normal tracking-tight text-[var(--ink)] sm:text-3xl">
              Guías y análisis
            </h2>

            <div className="flex flex-wrap gap-5" role="group" aria-label="Filtrar por categoría">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer border-b-2 pb-1 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[var(--accent)] text-[var(--ink)]'
                        : 'border-transparent text-[var(--mut)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <p className="py-16 text-center text-sm text-[var(--mut)]">
              No hay artículos que coincidan con tu búsqueda.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((art) => (
                <a
                  key={art.slug}
                  href={`/articulos/${art.slug}`}
                  className="ed-row group flex cursor-pointer flex-col justify-between border-t border-[var(--line)] pt-5"
                >
                  <div>
                    {art.image && (
                      <div className="mb-4 overflow-hidden rounded-md border border-[var(--line)] bg-[var(--surface)]">
                        <img
                          src={art.image}
                          alt={art.title}
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-[var(--mut)]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)]">
                        <CategoryIcon category={art.category} />
                        {art.category}
                      </span>
                      <span>{art.readingTime}</span>
                    </div>
                    <h3 className="mt-3 text-lg leading-snug font-semibold text-[var(--ink)] group-hover:underline group-hover:decoration-[var(--accent)] group-hover:underline-offset-4">
                      {art.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--mut)]">
                      {art.description}
                    </p>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
                    Leer guía
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-6 text-sm text-[var(--mut)] md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-semibold text-[var(--ink)]">Insightora</p>
            <p className="mt-2 max-w-[34ch] text-xs leading-relaxed">
              Guías prácticas y comparativas sobre finanzas personales, herramientas digitales, productividad y hogar.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wider text-[var(--ink)] uppercase">Secciones</p>
            {CATEGORIES.slice(1).map((cat) => (
              <a
                key={cat}
                href="#archivo"
                onClick={() => setSelectedCategory(cat)}
                className="w-fit hover:text-[var(--ink)]"
              >
                {cat}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wider text-[var(--ink)] uppercase">Información</p>
            <a href="/#privacidad" className="w-fit hover:text-[var(--ink)]">Política de privacidad</a>
            <a href="/#terminos" className="w-fit hover:text-[var(--ink)]">Términos de uso</a>
            <a href="/#contacto" className="w-fit hover:text-[var(--ink)]">Contacto</a>
            <span className="mt-2 text-xs">© 2026 insightora.blog</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
