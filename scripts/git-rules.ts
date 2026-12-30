/** Paths that must never be tracked or staged. Archived originals in UnfoldIt_Final/Sources are allowed. */
export function forbidden(path: string): string | null {
  const name = path.split('/').at(-1) ?? '';
  if (path === 'UnfoldIt_Final.zip' || path === 'evidence.zip') return 'large local archive';
  if (path.startsWith('UnfoldIt_Final/Sources/')) return null;
  if (/^\.env(\.|$)/.test(name) && name !== '.env.example') return 'environment file';
  if (/\.(keystore|jks|p12|pfx|pem|key)$/i.test(name) || name === 'keystore.properties') return 'signing key';
  if (/^(google-services|firebase-(app|sender)).*\.json$/i.test(name)) return 'push key or settings';
  if (/(^|\/)(node_modules|\.venv)\//.test(path)) return 'installed packages';
  if (/\.(apk|aab)$/i.test(name)) return 'app package';
  return null;
}

const PATTERNS: [RegExp, string][] = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key text'],
  [/(?:storePassword|keyPassword)\s*[=:]\s*["']?(?!android\b)[A-Za-z0-9+/=_-]{8,}/, 'signing password'],
  [/\b(?:SARVAM|OPENAI|GEMINI|ANTHROPIC|TAVILY)_API_KEY["']?[ \t]*[=:][ \t]*["']?[A-Za-z0-9_-]{12,}/, 'provider key'],
  [/\btvly-[A-Za-z0-9_-]{12,}/, 'provider key'],
  [/\b(?:AGENT_(?:SIGNING_KEY|SCORER_TOKEN|DEMO_TOKEN)|UPSTASH_REDIS_REST_TOKEN)["']?[ \t]*[=:][ \t]*["']?[A-Za-z0-9+/_=-]{12,}/, 'agent secret'],
];
export const secretIn = (text: string): string | null => PATTERNS.find(([re]) => re.test(text))?.[1] ?? null;

const READING = 'packages/fixtures/reading/';
const ORIGINS = ['public', 'licensed', 'made-up'];
/** The path inside the reading fixtures, or null for any other file. Private papers have no folder, because they never come to the PC. */
export const isReadingFixture = (path: string): string | null => (path.startsWith(READING) ? path.slice(READING.length) : null);

/** Every reading fixture needs an entry in papers/sources.json with its origin and SHA-256. An absent folder has nothing to check. */
export function readingProblems(files: { path: string; sha256: string }[], sources: Record<string, unknown> | null): string[] {
  const out: string[] = [];
  for (const { path, sha256 } of files) {
    if (path === 'papers/sources.json') continue;
    const entry = sources?.[path];
    if (entry === undefined || entry === null) { out.push(`reading/${path}: no entry in papers/sources.json`); continue; }
    const { origin, sha256: digest } = typeof entry === 'object' ? (entry as { origin?: unknown; sha256?: unknown }) : { origin: undefined, sha256: undefined };
    if (typeof origin !== 'string' || !ORIGINS.includes(origin)) out.push(`reading/${path}: origin must be public, licensed or made-up`);
    else if (digest !== sha256) out.push(`reading/${path}: digest does not match papers/sources.json`);
  }
  return out;
}

/** Sealed cases that lie in the repository, under whatever name. The register knows only their digests. */
export const holdoutLeaks = (files: readonly { path: string; digests: readonly string[] }[], sealed: readonly string[]): string[] => { const known = new Set(sealed); return files.filter((f) => f.digests.some((d) => known.has(d))).map((f) => `${f.path}: belongs to the sealed holdout and must not be here`); };
