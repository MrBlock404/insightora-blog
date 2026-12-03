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
      if (saved === 'all' || saved === 'essential') {
        applyConsent(saved);
      } else {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (choice: Choice) => {
    try {
      localStorage.setItem(KEY, choice);
    } catch {
      // Almacenamiento bloqueado por el navegador
    }
    applyConsent(choice);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Preferencias de cookies"
      className="fixed inset-x-3 bottom-3 z-[var(--z-toast)] mx-auto max-w-2xl border-t-[4px] border-r border-b border-l border-ink bg-paper p-5"
    >
      <p className="text-sm leading-relaxed text-ink-2">
        Usamos cookies propias y de terceros: Google Analytics para medir la lectura del sitio y Google AdSense
        para mostrar anuncios. Puedes aceptarlas o limitar el uso a las esenciales. Consulta los detalles en la{' '}
        <a href="/politica-de-privacidad/" className="editorial-link font-medium text-ink">
          política de privacidad
        </a>
        .
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => choose('essential')}
          className="btn btn--secondary btn--compact"
        >
          Solo esenciales
        </button>
        <button
          type="button"
          onClick={() => choose('all')}
          className="btn btn--primary btn--compact"
        >
          Aceptar cookies
        </button>
      </div>
    </div>
  );
}
