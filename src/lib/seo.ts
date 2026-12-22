/**
 * Updates document <title>, meta description, canonical URL, OpenGraph, and page-level JSON-LD
 * dynamically as users navigate between calculator, salary pages, tax brackets, and blog guides.
 */

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[] | null;
}

const SITE_ORIGIN = 'https://calpaycheck.online';

export function applySeo(config: SeoConfig): void {
  if (typeof document === 'undefined') return;

  document.title = config.title;

  const setMeta = (selector: string, attr: string, value: string) => {
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      const [key, val] = attr.split('=');
      el.setAttribute(key, val.replace(/["']/g, ''));
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  };

  setMeta('meta[name="description"]', 'name="description"', config.description);
  setMeta('meta[property="og:title"]', 'property="og:title"', config.title);
  setMeta('meta[property="og:description"]', 'property="og:description"', config.description);
  setMeta('meta[property="og:type"]', 'property="og:type"', config.type || 'website');
  setMeta('meta[name="twitter:title"]', 'name="twitter:title"', config.title);
  setMeta('meta[name="twitter:description"]', 'name="twitter:description"', config.description);

  const canonicalUrl = `${SITE_ORIGIN}${config.path === '/' ? '/' : config.path}`;
  setMeta('meta[property="og:url"]', 'property="og:url"', canonicalUrl);

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  // Remove homepage-only FAQ schema when navigating to non-homepage routes so schema stays accurate
  if (config.path !== '/') {
    document.getElementById('home-faq-jsonld')?.remove();
  }

  // Dynamic route-specific JSON-LD script
  const scriptId = 'dynamic-route-jsonld';
  let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (config.jsonLd) {
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    const payload = Array.isArray(config.jsonLd)
      ? { '@context': 'https://schema.org', '@graph': config.jsonLd }
      : config.jsonLd;
    scriptEl.textContent = JSON.stringify(payload);
  } else if (scriptEl) {
    scriptEl.remove();
  }
}
