/** The records everything else in this package works on. */
import { dec, parseDate, type CivilDate, type Decimal } from './values.ts';

/** A value is either known, with its evidence, or there is a named reason why it is not. Never blank or zero. */
export type Field<T> = { state: 'known'; value: T; evidence: string[] } | { state: 'absent' | 'unread' | 'unavailable' | 'disputed' | 'inapplicable' };

export type Unit = 'percent' | 'minutes' | 'pounds' | 'rupees';
export interface Period { label: string; year: number; month: number | null }

/** Words a document may use for each part of a claim. For the metric, every inner list needs at least one hit. */
/** `plainGroup` holds everyday words such as "households". They mean the whole group only when nothing narrows them. */
export interface Aliases { source: string[]; identifiers: string[]; metric: string[][]; group: string[]; plainGroup: string[]; geography: string[]; method: string[] }

export interface Claim {
  id: string; sourceId: string; seriesId: string;
  metric: string; group: string;
  /** For a group made of two, such as an age and an area: the two groups. The text has to name both. */
  parts?: { label: string; names: string[] }[];
  /** What kind of group this is, when the source has groups made of two. */
  dim?: string;
  /** True for the figure about everyone the source covers. */
  wholeGroup: boolean;
  geography: string; period: Period; denominator: string; method: string; unit: Unit; aliases: Aliases;
}

export interface Times { published: Field<CivilDate>; observed: Field<CivilDate>; effective: Field<CivilDate>; known: Field<CivilDate>; action: Field<CivilDate> }
export type EvidenceOrigin = 'archived' | 'documented-by-correction' | 'synthetic';
export interface EvidenceVersion { id: string; claimId: string; value: Decimal; anchor: string; times: Times; origin: EvidenceOrigin; withdrawn?: true }

export interface Statement { id: string; start: number; end: number }
export type Operation = 'states' | 'compares' | 'majority' | 'quotes-edition' | 'says-current' | 'fragment';

/** One place where a draft relies on one claim. This is what gets linked, marked, scored and repaired. */
export interface Use {
  id: string; statementId: string; draftRevision: string;
  start: number; end: number; expectedText: string;
  operation: Operation;
  /** The author's own limit. It never comes from a source. */
  threshold: Decimal | null;
  upstream: string[];
  value: Decimal | null; unit: Unit | null;
  /** Where the digits or number words start. Null when the text has no number. */
  numberAt: number | null;
  /** Which side of the threshold the text claims, and where it says so. */
  comparator: { side: 'below' | 'above'; start: number; end: number } | null;
}

export interface Support { claimId: string; evidenceVersionId: string; reference: string | null }
export type LinkStatus = 'automatic' | 'confirmed' | 'rejected' | 'not-sure' | 'no-link';

export interface Link {
  useId: string;
  /** Alternatives. Any one set is enough; all supports inside a set are needed together. */
  supportSets: Support[][];
  status: LinkStatus;
  pass: 1 | 2 | 3 | null;
  reasons: string[];
  candidates: string[];
}

/** "This source is, or is not, mine." Says nothing about any edit. */
export interface LinkDecision { statementText: string; useText: string; occurrence: number; claimId: string; evidenceVersionId: string; choice: 'confirm' | 'reject' }
/** "I accept, or decline, this change." Says nothing about the link. */
export interface EditDecision { useId: string; evidenceVersionId: string; newText: string; choice: 'accept' | 'decline' }

/** A source as typed in by hand. Claims are spelled out from it, so names are written once. */
export interface SourceEntry {
  id: string; synthetic: boolean; title: string; publisher: string; published: string; observed: string;
  names: string[]; identifiers: string[]; period: Period; geography: string; geographyNames: string[]; method: string; methodNames: string[];
  metrics: Record<string, { label: string; words: string[][]; unit: Unit; denominator: string }>;
  groups: Record<string, { label: string; names: string[]; plainNames?: string[]; whole?: boolean;
    /** What kind of group it is, such as an age or an area, and for a group made of two: which ones. */
    dim?: string; parts?: string[] }>;
  excerpt: string[];
  claims: { metric: string; group: string; value: string; anchor: string; published?: string; earlier?: { value: string; published: string; anchor: string } }[];
}

const known = <T>(value: T, evidence: string): Field<T> => ({ state: 'known', value, evidence: [evidence] });
function date(text: string): CivilDate { const d = parseDate(text); if (!d) throw new RangeError(`bad date in a source record: ${text}`); return d; }

export function readSources(entries: readonly SourceEntry[]): { claims: Claim[]; evidence: EvidenceVersion[] } {
  const claims: Claim[] = [], evidence: EvidenceVersion[] = [];
  for (const s of entries) {
    for (const c of s.claims) {
      const metric = s.metrics[c.metric], group = s.groups[c.group];
      if (!metric || !group) throw new RangeError(`${s.id}: unknown metric or group`);
      const id = `${s.id}/${c.metric}/${c.group}`;
      claims.push({
        id, sourceId: s.id, seriesId: `${s.id}/${c.metric}`, metric: metric.label, group: group.label, wholeGroup: !!group.whole,
        geography: s.geography, period: s.period, denominator: metric.denominator, method: s.method, unit: metric.unit, ...(group.dim ? { dim: group.dim } : {}), ...(group.parts ? { parts: group.parts.map((k) => { const g = s.groups[k]; if (!g) throw new RangeError(`${s.id}: unknown part ${k}`); return { label: g.label, names: g.names }; }) } : {}),
        aliases: { source: s.names, identifiers: s.identifiers, metric: metric.words, group: group.names, plainGroup: group.plainNames ?? [], geography: s.geographyNames, method: s.methodNames },
      });
      const version = (value: string, published: string, anchor: string, origin: EvidenceOrigin): EvidenceVersion => ({
        id: `${id}@${published}`, claimId: id, value: dec(value), anchor, origin,
        times: { published: known(date(published), s.id), observed: known(date(s.observed), s.id), effective: { state: 'inapplicable' }, known: known(date(s.observed), s.id), action: { state: 'absent' } },
      });
      if (c.earlier) evidence.push(version(c.earlier.value, c.earlier.published, c.earlier.anchor, 'documented-by-correction'));
      evidence.push(version(c.value, c.published ?? s.published, c.anchor, s.synthetic ? 'synthetic' : 'archived'));
    }
  }
  if (new Set(claims.map((c) => c.id)).size !== claims.length) throw new RangeError('a claim is listed twice');
  return { claims, evidence };
}

const publishedOn = (e: EvidenceVersion) => (e.times.published.state === 'known' ? e.times.published.value : '');
/** The newest version of one claim that was already published on the given day, or simply the newest. */
export function currentEvidence(evidence: readonly EvidenceVersion[], claimId: string, asOf?: CivilDate): EvidenceVersion | null {
  const list = evidence.filter((e) => e.claimId === claimId && (!asOf || publishedOn(e) <= asOf));
  return list.reduce<EvidenceVersion | null>((best, e) => (!best || publishedOn(e) >= publishedOn(best) ? e : best), null);
}

/** The evidence as it stood on one day. */
export const evidenceAsOf = (evidence: readonly EvidenceVersion[], day: CivilDate): EvidenceVersion[] => evidence.filter((e) => publishedOn(e) <= day);
