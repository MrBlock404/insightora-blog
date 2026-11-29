import { useEffect, useState } from 'react';

const KEY = 'insightora-consent';
type Choice = 'all' | 'essential';
type Gtag = (...args: unknown[]) => void;

function applyConsent(choice: Choice): void {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof gtag !== 'function') return;
  const v = choice === 'all' ? 'granted' : 'denied';
  gtag('consent', 'update', {
    analytics_storage: v,
    ad_storage: v,
    ad_user_data: v,
    ad_personalization: v,
  });
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'all' || saved === 'essential') applyConsent(saved);
      else setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (choice: Choice) => {
    try { localStorage.setItem(KEY, choice); } catch { /* almacenamiento no disponible */ }
    applyConsent(choice);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Preferencias de cookies"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-xl border border-line bg-bg p-4 shadow-lg sm:p-5"
    >
      <p className="text-sm leading-relaxed text-mut">
        Usamos cookies propias y de terceros: Google Analytics para medir el uso del sitio y Google AdSense
        para mostrar anuncios. Puedes aceptarlas todas o permitir solo las esenciales. Más detalles en
        nuestra{' '}
        <a href="/politica-de-privacidad/" className="text-accent underline underline-offset-2">
          política de privacidad
        </a>.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => choose('essential')}
          className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface"
        >
          Solo esenciales
        </button>
        <button
          type="button"
          onClick={() => choose('all')}
          className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
