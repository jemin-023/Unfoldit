/** Paths that must never be tracked or staged. Archived originals in UnfoldIt_Final/Sources are allowed. */
export function forbidden(path: string): string | null {
  const name = path.split('/').at(-1) ?? '';
  if (path === 'UnfoldIt_Final.zip' || path === 'evidence.zip') return 'large local archive';
  if (path.startsWith('UnfoldIt_Final/Sources/')) return null;
  if (/^\.env(\.|$)/.test(name) && name !== '.env.example') return 'environment file';
  if (/\.(keystore|jks|p12|pfx|pem|key)$/i.test(name) || name === 'keystore.properties') return 'signing key';
  if (/(^|\/)(node_modules|\.venv)\//.test(path)) return 'installed packages';
  if (/\.(apk|aab)$/i.test(name)) return 'app package';
  return null;
}

const PATTERNS: [RegExp, string][] = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key text'],
  [/(?:storePassword|keyPassword)\s*[=:]\s*["']?(?!android\b)[A-Za-z0-9+/=_-]{8,}/, 'signing password'],
  [/(?:SARVAM|OPENAI|GEMINI|ANTHROPIC)_API_KEY\s*=\s*["']?[A-Za-z0-9_-]{12,}/, 'provider key'],
];
export const secretIn = (text: string): string | null => PATTERNS.find(([re]) => re.test(text))?.[1] ?? null;
