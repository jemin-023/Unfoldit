/**
 * Resolves files inside public/assets/ reliably across:
 * - Vercel root deploys (BASE_URL = "/") -> "/assets/<file>"
 * - Nested routes like /tests on Vercel -> "/assets/<file>"
 * - GitHub Pages subpath deploys (BASE_URL = "./") -> "./assets/<file>"
 */
export function assetUrl(filename: string): string {
  const clean = filename.replace(/^\.?\/?(assets\/)?/, '');
  const base = import.meta.env.BASE_URL || './';
  return `${base.endsWith('/') ? base : `${base}/`}assets/${clean}`;
}
