import { isTime } from './manifest.ts';

export type DomainPackMode = 'reviewed-decision' | 'comparison-only' | 'test-only';
export type DomainAction = 'decision' | 'comparison';

export interface PackSource {
  readonly id: string;
  readonly version: string;
}

export interface PackCoverage {
  readonly source: PackSource;
  readonly language: string;
  readonly format: string;
  readonly action: DomainAction;
}

/** Trusted, bundled metadata for a single operation in one jurisdiction. */
export interface DomainPack {
  readonly id: string;
  readonly owner: string | null;
  readonly reviewer: string | null;
  readonly jurisdiction: string;
  readonly operation: string;
  readonly mode: DomainPackMode;
  readonly enabled: boolean;
  readonly expiresAt: string;
  readonly requiredInputs: readonly string[];
  readonly coverage: readonly PackCoverage[];
  readonly tests: readonly string[];
}

export interface PackRequest extends PackCoverage {
  readonly jurisdiction: string;
  readonly operation: string;
  /** Inputs already established in this case. Missing or disputed facts are omitted. */
  readonly knownInputs: ReadonlySet<string>;
}

export type PackSelection =
  | { kind: 'unavailable'; reason: 'unsupported' | 'missing-inputs' }
  | { kind: 'overlap'; packs: readonly DomainPack[] }
  | { kind: 'available'; pack: DomainPack };

function active(pack: DomainPack, action: DomainAction, now: number, selfTest: boolean): boolean {
  if (!pack.enabled || !pack.owner?.trim() || !pack.reviewer?.trim()) return false;
  if (pack.tests.length === 0 || !pack.tests.every((test) => test.trim())) return false;
  if (!isTime(pack.expiresAt)) return false;
  const expires = new Date(pack.expiresAt);
  if (expires.toISOString() !== pack.expiresAt.replace(/Z$/, '.000Z') || expires.getTime() <= now) return false;
  switch (pack.mode) {
    case 'reviewed-decision': return true;
    case 'comparison-only': return action === 'comparison';
    case 'test-only': return selfTest;
  }
}

function covers(pack: DomainPack, request: PackRequest): boolean {
  if (pack.jurisdiction !== request.jurisdiction || pack.operation !== request.operation) return false;
  return pack.coverage.some(({ source, language, format, action }) =>
    source.id === request.source.id && source.version === request.source.version
      && language === request.language && format === request.format && action === request.action);
}

/** Selects a pack only after matching a whole coverage row and checking that the case has its required inputs. */
export function selectDomainPack(
  packs: readonly DomainPack[],
  request: PackRequest,
  now: Date,
  options: { selfTest?: boolean } = {},
): PackSelection {
  const time = now.getTime();
  if (!Number.isFinite(time)) return { kind: 'unavailable', reason: 'unsupported' };
  const matches = packs.filter((pack) => active(pack, request.action, time, options.selfTest === true) && covers(pack, request));
  if (matches.length > 1) return { kind: 'overlap', packs: matches };
  const [pack] = matches;
  if (!pack) return { kind: 'unavailable', reason: 'unsupported' };
  if (!pack.requiredInputs.every((input) => request.knownInputs.has(input))) return { kind: 'unavailable', reason: 'missing-inputs' };
  return { kind: 'available', pack };
}
