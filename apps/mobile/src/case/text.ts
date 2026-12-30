/** The user's own text and the example texts: figures, links, what an update means for them, and every change of the words. */
import {
  ALREADY_NEW, NEWER_SAYS, NEWER_SILENT, YOU_REMOVED, after, carryOver, claimRanker, clashes, concerns, currentChoice, difference, draftCase, isSupplied, linksFor, placeOf, ranked, readDraft, readLong, readSources, readSupplied, redecide, rename, reviewText, sourceEvents, splice, withSupplied,
  type Draft, type DraftEffect, type DraftView, type EvidenceVersion, type Link, type LinkChoice, type Reviewed, type SourceEntry, type SourceEvent, type Ranker, type Splice, type Supplied, type Use,
} from '@unfoldit/core';
import { useId, type Change, type EventRecord, type Goal, type NewCase, type NewEdit, type OpenCase, type PassageReview, type Relinked, type SavedDocument, type SavedEvaluation, type SavedUse, type OfficeFile, type SuppliedChange, type SuppliedSource, type TextChange } from '@unfoldit/store';
import survey from '@unfoldit/fixtures/records/demo-sources.json' with { type: 'json' };
import demo from '@unfoldit/fixtures/records/ons-demo.json' with { type: 'json' };
import ons from '@unfoldit/fixtures/records/ons-claims.json' with { type: 'json' };
import pool from '@unfoldit/fixtures/records/source-pool.json' with { type: 'json' };
import { CHECKED_ON } from './example.ts';

export const LINKER_VERSION = 'public-14';
/** Known only through an update. Without it, the app works with the earlier figure. */
const BY_UPDATE = 'ons-tus-2024/staff-management/supervisors@2024-11-21';
interface Sources { entries: SourceEntry[]; claims: ReturnType<typeof readSources>['claims']; all: EvidenceVersion[]; base: EvidenceVersion[]; ranker: Ranker }
const load = (entries: SourceEntry[]): Sources => { const s = readSources(entries); const base = s.evidence.filter((e) => e.id !== BY_UPDATE); return { entries, claims: s.claims, all: s.evidence, base, ranker: claimRanker(s.claims, base) }; };
const MAIN = load([...ons.sources, ...pool.sources] as unknown as SourceEntry[]), SURVEY = load(survey.sources as unknown as SourceEntry[]);
/** The made-up survey text of a demo has its own two made-up sources. Nothing else is ever compared with them. */
const sourcesOf = (c: { kind: string; scenarioId?: string | null }): Sources => (c.kind === 'text' && c.scenarioId && !isReplay(c) ? SURVEY : MAIN);
export const entries = [...MAIN.entries, ...SURVEY.entries], claims = [...MAIN.claims, ...SURVEY.claims];
export const entriesFor = (c: { kind: string; scenarioId?: string | null }) => sourcesOf(c).entries;
export const onsText = demo.text, surveyText = survey.text;

export const plainText = (t: string) => t.replaceAll('\r\n', '\n').replaceAll('\r', '\n');
const refuseDocument = (c: { form?: string }, fn: string): void => {
  if (c.form === 'document') throw new Error(`${fn} cannot be used on a document case`);
};
export const textOf = (documents: readonly SavedDocument[]) => {
  if (documents.some((d) => d.pageId !== undefined)) throw new Error('textOf cannot be used on a document case');
  return documents[0]?.lines.map((l) => l.text ?? '').join('\n') ?? '';
};
/** What belongs to a text that was read from a file: the original, where each line stands in it, and what was not read. */
export interface FromFile { file: OfficeFile; boxes: (string | null)[]; unread: string[] }
export const document = (id: string, title: string, text: string, of?: { fileId: string; boxes: readonly (string | null)[]; unread: string[] }): SavedDocument => {
  const lines = text.split('\n'), same = of?.boxes.length === lines.length;
  return { id, kind: 'text', sourceId: null, sourceDigest: null, title, ...(of ? { fileId: of.fileId, ...(of.unread.length ? { unread: of.unread } : {}) } : {}), lines: lines.map((t, i) => ({ line: i + 1, text: t, box: same ? of.boxes[i]! : null })) };
};
export type Relink = (choices: ReadonlyMap<string, readonly LinkChoice[]>) => Relinked;

/** A test with a publisher of its own: it reads the ordinary sources and may be watched, unlike a demo. Only the self-test app makes one. */
export const isReplay = (c: { scenarioId?: string | null }) => !!c.scenarioId?.startsWith('replay-');
/** A text with everything that decides what is shown for it. */
interface State {
  sources: Sources; draft: Draft | { kind: 'refused'; reason: 'too-long' | 'unsupported-input' };
  basis: 'feed' | 'corrected'; demo: boolean; events: readonly EventRecord[];
  /** Updates that were here before the text, or that a Phase 2 text already knew about. */
  early: ReadonlySet<string>;
  choices: ReadonlyMap<string, readonly LinkChoice[]>; declined: readonly { useId: string; evidenceVersionId: string }[];
  passage: (useId: string) => string; before: (useId: string) => string | undefined;
  accepted: ReadonlySet<string>;
  added: readonly SuppliedSource[]; supplied: Supplied;
}
const happened = (s: Pick<State, 'events' | 'sources' | 'supplied'>): SourceEvent[] => [...s.events.flatMap((e) => sourceEvents(e.event, e.release, s.sources.all, s.sources.claims)), ...s.supplied.events];
const rejectedBy = (choices: State['choices']) => (useId: string): ReadonlySet<string> => new Set(currentChoice(choices.get(useId) ?? []).rejected.map((r) => r.claimId));
/** The draft with the names its uses have in the store. */
function read(text: string, documentId: string): State['draft'] { const d = readLong(text, documentId); return d.kind === 'read' ? rename(d, (u) => useId(documentId, u)) : d; }
const link = (s: State & { draft: Draft }, choices = s.choices): Link[] => {
  const feed = happened(s).filter((e) => !isSupplied(e.claimId)), own = linksFor({ draft: s.draft, claims: s.sources.claims, base: s.sources.base, history: s.sources.all, events: feed, choices, ...(s.basis === 'corrected' ? { knew: s.sources.all } : {}) });
  // First the reviewed sources, exactly as without the added ones. Then a better order of the questions, and what the user's own sources offer.
  return withSupplied({ draft: s.draft, links: ranked(s.draft, own, s.sources.ranker, rejectedBy(choices)), supplied: s.supplied, claims: s.sources.claims, evidence: s.basis === 'corrected' && !feed.length ? s.sources.all : s.sources.base, choices });
};
const review = (s: State & { draft: Draft }, links: readonly Link[]): Reviewed[] => reviewText({ draft: s.draft, links, base: [...s.sources.base, ...s.supplied.base], events: happened(s), declined: s.declined }).map((e) => (!isSupplied(e.event.claimId) ? e : e.action === 'unsupported' ? { ...e, reason: e.event.id.includes('#removed/') ? YOU_REMOVED : NEWER_SILENT } : e.action === 'change' && e.reason === 'The source corrected this figure.' ? { ...e, reason: NEWER_SAYS } : e));

/** What the user did with an added source after the text was linked to it. */
type Shown = NonNullable<DraftView['updates']>;
function ownUpdates(s: State): Shown {
  const touched = new Set(s.supplied.events.map((e) => e.id.slice(0, e.id.indexOf('/'))));
  return s.added.flatMap((x) => {
    const at = (key: string, published: string, note: { en: string; hi: string }) => (touched.has(key) ? [{ key, how: 'arrived' as const, type: 'own-source', title: x.title, published, simulated: false, note }] : []);
    return [...x.versions.slice(1).flatMap((v) => at(`mine-${x.id}#${v.number}`, v.addedOn, { en: `You added a newer version of “${x.title}”.`, hi: `आपने “${x.title}” का नया संस्करण जोड़ा।` })), ...(x.removed ? at(`mine-${x.id}#removed`, x.versions.at(-1)!.addedOn, { en: `You removed “${x.title}”.`, hi: `आपने “${x.title}” को हटाया।` }) : [])];
  });
}
/** What waits for the user. */
const OPEN: readonly string[] = ['change', 'ask', 'unsupported', 'flag-current', 'blocked'];
function show(s: State, links: readonly Link[]): { evaluation: SavedEvaluation; reviews: PassageReview[]; view: DraftView; effects: Reviewed[] } {
  const { draft } = s, read = draft.kind === 'read', effects = read ? review({ ...s, draft }, links) : [], known = after([...s.sources.base, ...s.supplied.base], happened(s)), by = new Map(read ? draft.uses.map((u) => [u.id, u]) : []);
  const evidence = s.basis === 'corrected' && !s.events.length ? [...s.sources.all, ...s.supplied.all] : known.map(({ withdrawn: _, ...e }) => e);
  const base = draftCase({ draft, links, claims: [...s.sources.claims, ...s.supplied.claims], passages: s.supplied.passages, evidence, checkedOn: CHECKED_ON, effects, decided: new Set([...s.choices].filter(([, l]) => l.length).map(([u]) => u)) });
  const rows = effects.map((e): DraftEffect => {
    const u = by.get(e.useId)!, support = links.find((l) => l.useId === e.useId)?.supportSets.flat().find((x) => x.claimId === e.event.claimId), original = s.before(e.useId);
    return {
      useId: e.useId, action: e.action, from: e.span?.text ?? null, to: e.newText, reason: e.reason, history: e.history,
      ...(e.action === 'change' && e.event.kind === 'correction' && support ? { offer: { evidenceVersionId: e.event.version.id, claimId: e.event.claimId, fromVersion: support.evidenceVersionId, part: e.span!.start === u.start && e.span!.end === u.end ? 'figure' as const : 'side' as const } } : {}),
      ...(e.action === 'change' && original !== undefined && original !== u.expectedText ? { original } : {}),
    };
  });
  const acts = effects.some((e) => OPEN.includes(e.action) || s.accepted.has(e.useId));
  const view: DraftView = {
    ...base, effects: rows, warning: s.demo && s.sources === SURVEY ? 'demo-sources' : rows.length ? 'your-choice' : 'sample-sources', clashes: read ? clashes(draft, links).map((c) => c.passages.map((p) => p.useId)) : [],
    updates: [...s.events.map((e): Shown[number] => ({ key: e.key, how: !s.early.has(e.key) ? 'arrived' : acts ? 'earlier-figure' : 'checked', type: e.event.type, title: e.release.title, published: e.release.published, simulated: e.event.simulated, note: e.release.note })), ...ownUpdates(s)],
  };
  const keyOf = (id: string) => isSupplied(id) ? id.slice(0, id.indexOf('/')) : s.events.find((e) => e.event.id === id)!.key;
  const reviews = effects.filter((e) => !['untouched'].includes(e.action)).map((e): PassageReview => {
    const evidence = 'version' in e.event ? e.event.version.id : `withdrawn:${e.event.claimId}`;
    return { passageId: s.passage(e.useId), eventId: keyOf(e.event.id), evidence, state: s.accepted.has(e.useId) && !OPEN.includes(e.action) ? 'accepted' : s.declined.some((d) => d.useId === e.useId && d.evidenceVersionId === evidence) ? 'declined' : OPEN.includes(e.action) ? 'open' : 'none' };
  });
  return { view, reviews, effects, evaluation: { checkedOn: CHECKED_ON, rulesVersion: LINKER_VERSION, sourceVersions: { ...Object.fromEntries(s.sources.entries.map((e) => [e.id, e.published])), ...Object.fromEntries(s.events.map((e) => [e.key, e.release.version])), ...Object.fromEntries(s.added.map((x) => [`mine-${x.id}`, x.removed ? 'removed' : String(x.versions.length)])) }, status: view.status, attention: view.attention, result: view } };
}
const savedUses = (draft: State['draft'], documentId: string, text: string): SavedUse[] => (draft.kind !== 'read' ? [] : draft.uses.map((u) => { const s = draft.statements.find((x) => x.id === u.statementId)!; return { id: u.id, documentId, start: u.start, end: u.end, operation: u.operation, words: u.expectedText, statement: text.slice(s.start, s.end) }; }));

export type TextProblem = 'too-long' | 'unsupported' | 'empty';
/** Refused before anything is written, never cut. */
export function textProblem(text: string, file = false): TextProblem | null {
  if (!text.trim()) return 'empty';
  const d = (file ? readLong : readDraft)(plainText(text), 'check');
  return d.kind === 'read' ? null : d.reason === 'too-long' ? 'too-long' : 'unsupported';
}
/** Whether an update means anything for a text: a passage to look at, or a link that would be another one. */
const matters = (without: readonly Link[], links: readonly Link[], effects: readonly Reviewed[]) => concerns(effects) || effects.some((e) => e.reason === ALREADY_NEW) || links.some((l, i) => l.status !== without[i]!.status);

/** `here`: updates this phone already has. Those that matter to the text are taken in with its first version. */
export function newTextCase(id: string, kind: 'text' | 'ons', goal: Goal, title: string, documentTitle: string, raw: string, stagingId?: string, here: readonly EventRecord[] = [], scenarioId?: string, from?: FromFile): NewCase {
  const text = plainText(raw), documentId = `${id}/text`, draft = read(text, documentId);
  const state = (events: readonly EventRecord[]): State => ({ sources: sourcesOf({ kind, scenarioId: scenarioId ?? null }), draft, basis: 'feed', demo: !!scenarioId, events, early: new Set(events.map((e) => e.key)), choices: new Map(), declined: [], passage: (u) => u, before: () => undefined, accepted: new Set(), added: [], supplied: readSupplied([]) });
  let taken: EventRecord[] = [], links = draft.kind === 'read' ? link({ ...state([]), draft }) : [];
  for (const e of here) if (draft.kind === 'read') {
    const s = { ...state([...taken, e]), draft }, next = link(s);
    if (matters(links, next, review(s, next))) { taken = [...taken, e]; links = next; }
  }
  const { evaluation, reviews } = show(state(taken), links);
  return { id, kind, goal, title, facts: [], evaluation, links, uses: savedUses(draft, documentId, text), events: taken, reviews, ...(stagingId ? { stagingId } : {}), ...(scenarioId ? { scenarioId } : {}), documents: [document(documentId, documentTitle, text, from && { fileId: from.file.id, boxes: from.boxes, unread: from.unread })], ...(from ? { files: [from.file] } : {}) };
}

const isAccepted = (c: OpenCase) => new Set(c.edits.filter((e) => !e.undone && e.useId).map((e) => e.useId!));
export function stateOf(c: OpenCase, more: Partial<State> = {}): State {
  refuseDocument(c, 'stateOf');
  const by = new Map(c.uses.map((u) => [u.id, u]));
  const events = more.events ?? c.events.filter((e) => e.outcome === 'reviewed'), early = new Set(events.filter((e) => c.basis === 'corrected' || c.events.some((x) => x.key === e.key && x.revision === 1)).map((e) => e.key));
  return {
    sources: sourcesOf(c), draft: read(textOf(c.documents), c.documents[0]!.id), basis: c.basis, demo: !!c.scenarioId, choices: c.choices, declined: c.declined, early,
    passage: (u) => by.get(u)?.passageId ?? u, before: (u) => by.get(u)?.before, accepted: isAccepted(c), added: c.supplied, supplied: more.supplied ?? readSupplied(c.supplied), ...more, events,
  };
}
/** The first version was linked from its words. After an edit the links are carried along, and only what is decided anew is worked out again. */
const edited = (c: OpenCase) => c.documents[0]!.id !== `${c.id}/text`;

/** For a decision about one link. Everything is worked out from the decisions as they are inside the same save. */
export function relinkFor(c: OpenCase, decided?: string): Relink {
  refuseDocument(c, 'relinkFor');
  return (choices) => {
    const s = stateOf(c, { choices }), { draft } = s;
    if (draft.kind !== 'read') return { links: [], ...show(s, []) };
    const fresh = link({ ...s, draft }), links = edited(c) && decided ? redecide(draft, c.links, fresh, decided) : fresh, { evaluation, reviews } = show(s, links);
    return { links, evaluation, reviews, uses: savedUses(draft, c.documents[0]!.id, draft.text) };
  };
}

/** What one update means for one saved text. Null when nothing in it depends on the update. */
export function takeIn(c: OpenCase, e: EventRecord): Change | null {
  refuseDocument(c, 'takeIn');
  if (c.kind === 'du') return null;
  const old = stateOf(c), s = stateOf(c, { events: [...old.events, e].sort((a, b) => a.seq - b.seq) }), { draft } = s;
  if (draft.kind !== 'read' || !sourceEvents(e.event, e.release, s.sources.all, s.sources.claims).length) return null;
  const links = edited(c) ? draft.uses.map((u) => c.links.find((l) => l.useId === u.id) ?? link({ ...s, draft }).find((l) => l.useId === u.id)!) : link({ ...s, draft });
  if (!matters(edited(c) ? links : link({ ...old, draft }), links, review({ ...s, draft }, links))) return null;
  const { evaluation, reviews } = show(s, links);
  // What this one update means by itself. An older one that is still open is no news.
  const asks = reviewText({ draft, links, base: after([...s.sources.base, ...s.supplied.base], happened(old)), events: sourceEvents(e.event, e.release, s.sources.all, s.sources.claims), declined: s.declined }).some((x) => OPEN.includes(x.action));
  return { asks, note: { kind: 'update', event: e.key, type: e.event.type, simulated: e.event.simulated ? 1 : 0 }, evaluation, links, reviews, uses: savedUses(draft, c.documents[0]!.id, draft.text) };
}

// Sources that the user adds

/** A new source, a newer version of one, or its end. The text stays as it is; what was decided stays decided. */
export function changeSource(c: OpenCase, change: SuppliedChange, files: OfficeFile[] = []): Change | null {
  const now = c.supplied.find((x) => x.id === change.id), added: SuppliedSource[] = 'remove' in change ? c.supplied.map((x) => (x.id === change.id ? { ...x, removed: true } : x))
    : now ? c.supplied.map((x) => (x.id === change.id ? { ...x, versions: [...x.versions, { number: x.versions.length + 1, text: change.text, addedOn: change.addedOn, fileId: change.fileId ?? null }] } : x))
      : [...c.supplied, { id: change.id, title: change.title, removed: false, versions: [{ number: 1, text: change.text, addedOn: change.addedOn, fileId: change.fileId ?? null }] }];
  if (now?.removed || ('remove' in change && !now)) return null;
  const s = stateOf(c, { added, supplied: readSupplied(added) }), { draft } = s;
  if (draft.kind !== 'read') return null;
  const fresh = link({ ...s, draft }), settled = (l: Link | undefined) => !!l && l.status !== 'not-sure' && l.status !== 'no-link';
  const links = edited(c) ? draft.uses.map((u, i) => { const old = c.links.find((l) => l.useId === u.id); return settled(old) ? old! : fresh[i]!; }) : fresh, { evaluation, reviews } = show(s, links);
  return { note: { kind: 'remove' in change ? 'source-removed' : now ? 'source-newer' : 'source-added', title: 'remove' in change ? now!.title : change.title }, evaluation, links, reviews, supplied: change, files };
}

// Changing the words

export type EditProblem = 'moved' | 'gone' | 'three-way' | TextProblem;
export type Edited = { ok: true; change: TextChange } | { ok: false; problem: EditProblem; original?: string; yours?: string; proposed?: string };
const no = (problem: EditProblem, more: { original?: string; yours?: string; proposed?: string } = {}): Edited => ({ ok: false, problem, ...more });

/** The proposal as it stands now. It has to be the very one that was on the screen: same place, words, figure and evidence. */
export function liveProposal(c: OpenCase, seen: DraftEffect): { effect: Reviewed; use: Use } | null {
  const s = stateOf(c), { draft } = s;
  if (draft.kind !== 'read' || !seen.offer) return null;
  const now = show(s, c.links), row = now.view.effects.find((e) => e.useId === seen.useId), effect = now.effects.find((e) => e.useId === seen.useId), use = draft.uses.find((u) => u.id === seen.useId);
  return row && effect && use && JSON.stringify(row) === JSON.stringify(seen) ? { effect, use } : null;
}
/** One replaced part, with every other figure and link taken along. */
function replaced(c: OpenCase, old: Draft, part: Splice, expected: string, only: { useId: string; claimId: string; evidenceVersionId: string }, more: Pick<TextChange, 'note' | 'edit' | 'undo'>): Edited {
  const made = splice(old.text, part, expected);
  if ('refused' in made) return no('moved');
  return rewritten(c, old, made.text, [part], only, more);
}
function rewritten(c: OpenCase, old: Draft, text: string, splices: readonly Splice[], only: Parameters<typeof replaced>[4] | undefined, more: Pick<TextChange, 'note' | 'edit' | 'undo'>): Edited {
  const { fileId, unread, lines } = c.documents[0]!, problem = textProblem(text, !!fileId);
  if (problem) return no(problem);
  const documentId = `${c.id}/text/v${c.revision + 1}`, draft = read(text, documentId) as Draft, base = stateOf(c), by = new Map(c.uses.map((u) => [u.id, u]));
  const { was, links } = carryOver({ before: old, links: c.links, after: draft, fresh: link({ ...base, draft, choices: new Map() }), splices, ...(only ? { only } : {}) });
  const now = new Map([...was].map(([n, o]) => [o, n])), move = (u: string) => now.get(u);
  if (only && !move(only.useId)) return no('gone');
  const uses = savedUses(draft, documentId, text).map((u): SavedUse => { const o = by.get(was.get(u.id) ?? ''); return !o ? u : { ...u, passageId: o.passageId ?? o.id, before: only?.useId === o.id ? u.words : o.before ?? o.words }; }), named = new Map(uses.map((u) => [u.id, u]));
  const accepted = new Set([...base.accepted].flatMap((u) => move(u) ?? []));
  if (more.edit) accepted.add(move(only!.useId)!); else if (more.undo !== undefined) accepted.delete(move(only!.useId)!);
  const s: State = {
    ...base, draft, accepted, choices: new Map([...base.choices].flatMap(([u, l]) => { const n = move(u); return n ? [[n, l] as const] : []; })),
    declined: base.declined.flatMap((d) => { const n = move(d.useId); return n ? [{ ...d, useId: n }] : []; }), passage: (u) => named.get(u)?.passageId ?? u, before: (u) => named.get(u)?.before,
  };
  const { evaluation, reviews } = show(s, links);
  return { ok: true, change: { ...more, document: document(documentId, c.documents[0]!.title, text, fileId ? { fileId, boxes: lines.map((l) => l.box), unread: unread ?? [] } : undefined), uses, links, reviews, evaluation } };
}

/** `mine` settles a passage that the user also changed: the proposal is used only after all three versions were shown. */
export function acceptChange(c: OpenCase, seen: DraftEffect, chosen = false): Edited {
  const live = liveProposal(c, seen), old = stateOf(c).draft;
  if (!live || old.kind !== 'read') return no('moved');
  const { span, newText } = live.effect, { offer, original } = seen;
  if (original !== undefined && !chosen) return no('three-way', { original, yours: live.use.expectedText, proposed: old.text.slice(live.use.start, span!.start) + newText! + old.text.slice(span!.end, live.use.end) });
  const passageId = c.uses.find((u) => u.id === seen.useId)?.passageId ?? seen.useId;
  const edit: NewEdit = { useId: seen.useId, passageId, evidenceVersionId: offer!.evidenceVersionId, claimId: offer!.claimId, fromVersion: offer!.fromVersion, part: offer!.part, oldText: span!.text, newText: newText! };
  return replaced(c, old, { start: span!.start, end: span!.end, text: newText! }, span!.text, { useId: seen.useId, claimId: offer!.claimId, evidenceVersionId: offer!.evidenceVersionId }, { note: { kind: 'accept', from: span!.text, to: newText! }, edit });
}
export function declineChange(c: OpenCase, seen: DraftEffect): { edit: NewEdit; change: Pick<Change, 'note' | 'evaluation' | 'reviews' | 'links'> } | null {
  const live = liveProposal(c, seen);
  if (!live) return null;
  const { offer } = seen, s = stateOf(c), { evaluation, reviews } = show({ ...s, declined: [...s.declined, { useId: seen.useId, evidenceVersionId: offer!.evidenceVersionId }] }, c.links);
  return { edit: { useId: seen.useId, passageId: c.uses.find((u) => u.id === seen.useId)?.passageId ?? seen.useId, evidenceVersionId: offer!.evidenceVersionId, claimId: offer!.claimId, fromVersion: offer!.fromVersion, part: offer!.part, oldText: live.effect.span!.text, newText: live.effect.newText! }, change: { note: { kind: 'decline', from: seen.from!, to: seen.to! }, evaluation, reviews, links: [] } };
}
/** Takes back exactly one accepted change. Other edits stay, and nothing about the sources or an approval comes back with it. */
export function undoChange(c: OpenCase, seq: number, chosen = false): Edited {
  const e = c.edits.find((x) => x.seq === seq && !x.undone), old = stateOf(c).draft;
  if (!e || old.kind !== 'read') return no('gone');
  const use = old.uses.find((u) => u.id === e.useId), at = use && placeOf(use, e.part);
  if (!use || !at) return no('gone');
  const now = old.text.slice(at.start, at.end);
  if (now !== e.newText && !chosen) return no('three-way', { original: e.newText, yours: now, proposed: e.oldText });
  return replaced(c, old, { ...at, text: e.oldText }, now, { useId: use.id, claimId: e.claimId, evidenceVersionId: e.fromVersion }, { note: { kind: 'undo', from: now, to: e.oldText }, undo: seq });
}
/** The user's own new text. */
export function editText(c: OpenCase, raw: string): Edited {
  refuseDocument(c, 'editText');
  const old = stateOf(c).draft, text = plainText(raw);
  if (old.kind !== 'read') return no('unsupported');
  return text === old.text ? no('moved') : rewritten(c, old, text, difference(old.text, text), undefined, { note: { kind: 'edit' } });
}

