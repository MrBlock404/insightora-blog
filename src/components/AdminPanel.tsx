import React, { useEffect, useState } from 'react';

const REPO = 'MrBlock404/insightora-blog';
const BRANCH = 'main';
const API_BASE = `https://api.github.com/repos/${REPO}/contents`;

interface GitHubFile {
  name: string;
  path: string;
  sha: string;
  download_url: string;
}

interface ArticleForm {
  slug: string;
  sha?: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  readingTime: string;
  image: string;
  body: string;
}

const EMPTY_ARTICLE: ArticleForm = {
  slug: '',
  title: '',
  description: '',
  category: 'IA y Productividad',
  publishedAt: new Date().toISOString().slice(0, 10),
  readingTime: '6 min',
  image: '',
  body: '## Introducción\n\nEscribe aquí tu artículo...',
};

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

function fromBase64Utf8(b64: string): string {
  const bin = atob(b64.replace(/\n/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function parseFrontmatter(raw: string, fileName: string, sha: string): ArticleForm {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { ...EMPTY_ARTICLE, slug: fileName.replace(/\.md$/, ''), sha, body: raw };
  }
  const fm = match[1];
  const body = match[2].trimStart();
  const get = (key: string) => {
    const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
    return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
  };
  return {
    slug: fileName.replace(/\.md$/, ''),
    sha,
    title: get('title'),
    description: get('description'),
    category: get('category') || 'IA y Productividad',
    publishedAt: get('publishedAt') || new Date().toISOString().slice(0, 10),
    readingTime: get('readingTime') || '6 min',
    image: get('image'),
    body,
  };
}

function buildMarkdown(a: ArticleForm): string {
  const esc = (v: string) => v.replace(/"/g, '\\"');
  return [
    '---',
    `title: "${esc(a.title)}"`,
    `description: "${esc(a.description)}"`,
    `category: "${esc(a.category)}"`,
    `publishedAt: "${esc(a.publishedAt)}"`,
    `readingTime: "${esc(a.readingTime)}"`,
    a.image ? `image: "${esc(a.image)}"` : '',
    '---',
    '',
    a.body.trim(),
    '',
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '---'))
    .join('\n');
}

export default function AdminPanel() {
  const [token, setToken] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [userLogin, setUserLogin] = useState<string | null>(null);
  const [tab, setTab] = useState<'articles' | 'images' | 'theme'>('articles');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  // Articles state
  const [articles, setArticles] = useState<GitHubFile[]>([]);
  const [editing, setEditing] = useState<ArticleForm | null>(null);

  // Images state
  const [images, setImages] = useState<GitHubFile[]>([]);

  // Theme state
  const [paperColor, setPaperColor] = useState('#C5E4EA');
  const [paper2Color, setPaper2Color] = useState('#B2DAE2');
  const [paper3Color, setPaper3Color] = useState('#9FD0DA');
  const [tokensSha, setTokensSha] = useState('');
  const [tokensRaw, setTokensRaw] = useState('');

  useEffect(() => {
    const saved = sessionStorage.getItem('insightora_gh_token');
    if (saved) {
      verifyAndLoad(saved);
    }
  }, []);

  async function ghFetch(url: string, pat: string, options: RequestInit = {}) {
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${pat}`,
        Accept: 'application/vnd.github+json',
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`GitHub API ${res.status}: ${txt.slice(0, 140)}`);
    }
    return res.json();
  }

  async function verifyAndLoad(pat: string) {
    setError('');
    setStatus('Verificando sesión...');
    try {
      const user = await ghFetch('https://api.github.com/user', pat);
      sessionStorage.setItem('insightora_gh_token', pat);
      setToken(pat);
      setUserLogin(user.login);
      await Promise.all([loadArticles(pat), loadImages(pat), loadTheme(pat)]);
      setStatus('');
    } catch (e: any) {
      setError(e.message || 'Token inválido');
      setStatus('');
    }
  }

  async function loadArticles(pat = token) {
    try {
      const data: GitHubFile[] = await ghFetch(`${API_BASE}/src/content/articulos?ref=${BRANCH}`, pat);
      setArticles(Array.isArray(data) ? data.filter((f) => f.name.endsWith('.md')) : []);
    } catch {
      setArticles([]);
    }
  }

  async function loadImages(pat = token) {
    try {
      const data: GitHubFile[] = await ghFetch(`${API_BASE}/public?ref=${BRANCH}`, pat);
      setImages(
        Array.isArray(data)
          ? data.filter((f) => /\.(png|jpe?g|webp|svg|gif)$/i.test(f.name))
          : []
      );
    } catch {
      setImages([]);
    }
  }

  async function loadTheme(pat = token) {
    try {
      const data = await ghFetch(`${API_BASE}/src/styles/tokens.css?ref=${BRANCH}`, pat);
      setTokensSha(data.sha);
      setTokensRaw(fromBase64Utf8(data.content));
    } catch {
      // ignore
    }
  }

  async function openArticle(file: GitHubFile) {
    setStatus(`Cargando ${file.name}...`);
    setError('');
    try {
      const data = await ghFetch(`${API_BASE}/${file.path}?ref=${BRANCH}`, token);
      const raw = fromBase64Utf8(data.content);
      setEditing(parseFrontmatter(raw, file.name, data.sha));
      setStatus('');
    } catch (e: any) {
      setError(e.message);
      setStatus('');
    }
  }

  async function saveArticle(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !editing.slug.trim()) {
      setError('El slug (nombre de archivo) es obligatorio.');
      return;
    }
    const cleanSlug = editing.slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    const path = `src/content/articulos/${cleanSlug}.md`;
    setStatus('Guardando artículo en GitHub...');
    setError('');
    try {
      await ghFetch(`${API_BASE}/${path}`, token, {
        method: 'PUT',
        body: JSON.stringify({
          message: `${editing.sha ? 'Update' : 'Create'} article ${cleanSlug}`,
          content: toBase64Utf8(buildMarkdown({ ...editing, slug: cleanSlug })),
          branch: BRANCH,
          ...(editing.sha ? { sha: editing.sha } : {}),
        }),
      });
      setStatus('Artículo guardado en GitHub. Recuerda desplegar en Cloudflare Pages o ejecutar deploy.');
      setEditing(null);
      await loadArticles();
    } catch (e: any) {
      setError(e.message);
      setStatus('');
    }
  }

  async function deleteArticle(file: GitHubFile) {
    if (!confirm(`¿Eliminar ${file.name}?`)) return;
    setStatus(`Eliminando ${file.name}...`);
    setError('');
    try {
      await ghFetch(`${API_BASE}/${file.path}`, token, {
        method: 'DELETE',
        body: JSON.stringify({
          message: `Delete article ${file.name}`,
          sha: file.sha,
          branch: BRANCH,
        }),
      });
      setStatus('Artículo eliminado.');
      await loadArticles();
    } catch (e: any) {
      setError(e.message);
      setStatus('');
    }
  }

  async function uploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(`Subiendo ${file.name}...`);
    setError('');
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const b64 = String(reader.result).split(',')[1];
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
        await ghFetch(`${API_BASE}/public/${safeName}`, token, {
          method: 'PUT',
          body: JSON.stringify({
            message: `Upload image ${safeName}`,
            content: b64,
            branch: BRANCH,
          }),
        });
        setStatus(`Imagen /${safeName} subida.`);
        await loadImages();
      } catch (err: any) {
        setError(err.message);
        setStatus('');
      }
    };
    reader.readAsDataURL(file);
  }

  async function saveThemeColors(e: React.FormEvent) {
    e.preventDefault();
    if (!tokensRaw || !tokensSha) {
      setError('No se pudo cargar tokens.css');
      return;
    }
    setStatus('Guardando colores globales...');
    setError('');
    try {
      let updated = tokensRaw
        .replace(/--color-paper:\s*[^;]+;/, `--color-paper: ${paperColor};`)
        .replace(/--color-paper-2:\s*[^;]+;/, `--color-paper-2: ${paper2Color};`)
        .replace(/--color-paper-3:\s*[^;]+;/, `--color-paper-3: ${paper3Color};`);

      const res = await ghFetch(`${API_BASE}/src/styles/tokens.css`, token, {
        method: 'PUT',
        body: JSON.stringify({
          message: 'Update light mode theme colors from /admin',
          content: toBase64Utf8(updated),
          sha: tokensSha,
          branch: BRANCH,
        }),
      });
      setTokensSha(res.content.sha);
      setTokensRaw(updated);
      setStatus('Colores guardados en tokens.css.');
    } catch (err: any) {
      setError(err.message);
      setStatus('');
    }
  }

  function logout() {
    sessionStorage.removeItem('insightora_gh_token');
    setToken('');
    setUserLogin(null);
  }

  if (!userLogin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
        <div className="border border-rule bg-paper-2 p-7">
          <p className="ui-label text-xs font-semibold text-accent">INSIGHTORA ADMIN</p>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-ink">Iniciar sesión</h1>
          <p className="mt-2 text-sm text-ink-2">
            Ingresa tu <strong>GitHub Personal Access Token</strong> con permiso de escritura en{' '}
            <code>{REPO}</code>. Se guarda solo en la sesión actual de tu navegador.
          </p>
          {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
          {status && <p className="mt-3 text-sm text-accent">{status}</p>}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              verifyAndLoad(tokenInput.trim());
            }}
            className="mt-5 flex flex-col gap-3"
          >
            <input
              type="password"
              required
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="ghp_... o github_pat_..."
              className="border border-rule bg-paper px-3 py-2 text-sm text-ink"
            />
            <button
              type="submit"
              className="bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink hover:opacity-90"
            >
              Entrar al panel
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
        <div>
          <p className="ui-label text-xs font-semibold text-accent">PANEL DE ADMINISTRACIÓN</p>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            Insightora · Conectado como @{userLogin}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <a href="/" className="border border-rule px-3 py-1.5 text-sm text-ink hover:bg-paper-2">
            Ver sitio
          </a>
          <button
            onClick={logout}
            className="border border-rule px-3 py-1.5 text-sm text-ink hover:bg-paper-2"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <nav className="mt-6 flex flex-wrap gap-2 border-b border-rule pb-3">
        <button
          onClick={() => setTab('articles')}
          className={`px-4 py-2 text-sm font-semibold ${
            tab === 'articles' ? 'bg-accent text-accent-ink' : 'bg-paper-2 text-ink'
          }`}
        >
          Artículos ({articles.length})
        </button>
        <button
          onClick={() => setTab('images')}
          className={`px-4 py-2 text-sm font-semibold ${
            tab === 'images' ? 'bg-accent text-accent-ink' : 'bg-paper-2 text-ink'
          }`}
        >
          Imágenes ({images.length})
        </button>
        <button
          onClick={() => setTab('theme')}
          className={`px-4 py-2 text-sm font-semibold ${
            tab === 'theme' ? 'bg-accent text-accent-ink' : 'bg-paper-2 text-ink'
          }`}
        >
          Colores globales
        </button>
      </nav>

      {error && <p className="mt-4 bg-red-100 p-3 text-sm text-red-800">{error}</p>}
      {status && <p className="mt-4 bg-paper-2 p-3 text-sm text-ink">{status}</p>}

      {tab === 'articles' && (
        <section className="mt-6">
          {!editing ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">Artículos publicados</h2>
                <button
                  onClick={() => setEditing({ ...EMPTY_ARTICLE })}
                  className="bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
                >
                  + Nuevo artículo
                </button>
              </div>
              <ul className="mt-4 divide-y divide-rule border border-rule bg-paper-2">
                {articles.map((file) => (
                  <li key={file.path} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="font-semibold text-ink">{file.name}</p>
                      <p className="text-xs text-muted">{file.path}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openArticle(file)}
                        className="border border-rule bg-paper px-3 py-1 text-xs font-semibold text-ink"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => deleteArticle(file)}
                        className="border border-red-300 bg-paper px-3 py-1 text-xs font-semibold text-red-700"
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <form onSubmit={saveArticle} className="flex flex-col gap-4 border border-rule bg-paper-2 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">
                  {editing.sha ? `Editando ${editing.slug}.md` : 'Nuevo artículo'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="text-sm text-muted underline"
                >
                  Volver a la lista
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">Slug (URL)</span>
                  <input
                    required
                    disabled={Boolean(editing.sha)}
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="mi-nuevo-articulo"
                    className="border border-rule bg-paper px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">Categoría</span>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="border border-rule bg-paper px-3 py-2"
                  >
                    <option value="Finanzas">Finanzas</option>
                    <option value="IA y Productividad">IA y Productividad</option>
                    <option value="Hogar">Hogar</option>
                    <option value="Herramientas">Herramientas</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold">Título</span>
                <input
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="border border-rule bg-paper px-3 py-2"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold">Descripción (primer párrafo / meta)</span>
                <textarea
                  required
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="border border-rule bg-paper px-3 py-2"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">Fecha (YYYY-MM-DD)</span>
                  <input
                    value={editing.publishedAt}
                    onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                    className="border border-rule bg-paper px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">Tiempo de lectura</span>
                  <input
                    value={editing.readingTime}
                    onChange={(e) => setEditing({ ...editing, readingTime: e.target.value })}
                    className="border border-rule bg-paper px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">URL de portada</span>
                  <input
                    value={editing.image}
                    onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                    placeholder="https://... o /mi-imagen.jpg"
                    className="border border-rule bg-paper px-3 py-2"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold">Contenido (Markdown)</span>
                <textarea
                  required
                  rows={14}
                  value={editing.body}
                  onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                  className="border border-rule bg-paper p-3 font-mono text-xs"
                />
              </label>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="border border-rule px-4 py-2 text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-accent px-5 py-2 text-sm font-semibold text-accent-ink"
                >
                  Guardar en GitHub
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {tab === 'images' && (
        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold">Imágenes en /public</h2>
            <label className="cursor-pointer bg-accent px-4 py-2 text-sm font-semibold text-accent-ink">
              Subir imagen
              <input type="file" accept="image/*" onChange={uploadImage} className="hidden" />
            </label>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {images.map((img) => (
              <div key={img.path} className="border border-rule bg-paper-2 p-3">
                <img
                  src={`/${img.name}`}
                  alt={img.name}
                  className="h-28 w-full object-contain bg-paper"
                />
                <p className="mt-2 truncate text-xs font-semibold text-ink">{img.name}</p>
                <p className="truncate text-[11px] text-muted">/{img.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'theme' && (
        <section className="mt-6 max-w-xl border border-rule bg-paper-2 p-6">
          <h2 className="font-display text-xl font-bold">Colores globales (Modo claro)</h2>
          <p className="mt-1 text-sm text-ink-2">
            Elige una paleta preestablecida o ajusta los colores manualmente y guárdalos en <code>src/styles/tokens.css</code>.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {[
              { name: '1. Turquesa Suave', p1: '#C5E4EA', p2: '#B2DAE2', p3: '#9FD0DA' },
              { name: '2. Azul Pizarra', p1: '#C6D9EC', p2: '#B3CBE4', p3: '#9FBCD9' },
              { name: '3. Turquesa Crema', p1: '#CCE3E1', p2: '#B9D7D4', p3: '#A4CAC6' },
              { name: '4. Azul Cielo', p1: '#BDD8F2', p2: '#A8CAEC', p3: '#92BBE4' },
            ].map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setPaperColor(preset.p1);
                  setPaper2Color(preset.p2);
                  setPaper3Color(preset.p3);
                }}
                className="flex items-center gap-2.5 border border-rule bg-paper px-3 py-2 text-left text-xs font-semibold text-ink hover:border-accent"
              >
                <span
                  className="inline-block h-5 w-5 shrink-0 border border-rule"
                  style={{ backgroundColor: preset.p1 }}
                />
                <span>{preset.name}</span>
              </button>
            ))}
          </div>
          <form onSubmit={saveThemeColors} className="mt-5 flex flex-col gap-4">
            <label className="flex items-center justify-between gap-4 text-sm">
              <span className="font-semibold">Fondo principal (--color-paper)</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={paperColor}
                  onChange={(e) => setPaperColor(e.target.value)}
                />
                <input
                  value={paperColor}
                  onChange={(e) => setPaperColor(e.target.value)}
                  className="w-28 border border-rule bg-paper px-2 py-1 text-xs"
                />
              </div>
            </label>
            <label className="flex items-center justify-between gap-4 text-sm">
              <span className="font-semibold">Tarjetas (--color-paper-2)</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={paper2Color}
                  onChange={(e) => setPaper2Color(e.target.value)}
                />
                <input
                  value={paper2Color}
                  onChange={(e) => setPaper2Color(e.target.value)}
                  className="w-28 border border-rule bg-paper px-2 py-1 text-xs"
                />
              </div>
            </label>
            <label className="flex items-center justify-between gap-4 text-sm">
              <span className="font-semibold">Superficie hover (--color-paper-3)</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={paper3Color}
                  onChange={(e) => setPaper3Color(e.target.value)}
                />
                <input
                  value={paper3Color}
                  onChange={(e) => setPaper3Color(e.target.value)}
                  className="w-28 border border-rule bg-paper px-2 py-1 text-xs"
                />
              </div>
            </label>
            <button
              type="submit"
              className="mt-2 bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink"
            >
              Guardar colores globales
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
