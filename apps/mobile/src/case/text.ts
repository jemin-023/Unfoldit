/** The user's own text and the example texts: figures, links, what an update means for them, and every change of the words. */
import {
  ALREADY_NEW, after, carryOver, clashes, concerns, difference, draftCase, linksFor, placeOf, readDraft, readSources, redecide, rename, reviewText, sourceEvents, splice,
  type Draft, type DraftEffect, type DraftView, type EvidenceVersion, type Link, type LinkChoice, type Reviewed, type SourceEntry, type SourceEvent, type Splice, type Use,
} from '@unfoldit/core';
import { useId, type Change, type EventRecord, type Goal, type NewCase, type NewEdit, type OpenCase, type PassageReview, type Relinked, type SavedDocument, type SavedEvaluation, type SavedUse, type TextChange } from '@unfoldit/store';
import survey from '@unfoldit/fixtures/records/demo-sources.json' with { type: 'json' };
import demo from '@unfoldit/fixtures/records/ons-demo.json' with { type: 'json' };
import ons from '@unfoldit/fixtures/records/ons-claims.json' with { type: 'json' };
import pool from '@unfoldit/fixtures/records/source-pool.json' with { type: 'json' };
import { CHECKED_ON } from './example.ts';

export const LINKER_VERSION = 'practice-12';
/** Known only through an update. Without it, the app works with the earlier figure. */
const BY_UPDATE = 'ons-tus-2024/staff-management/supervisors@2024-11-21';
interface Sources { entries: SourceEntry[]; claims: ReturnType<typeof readSources>['claims']; all: EvidenceVersion[]; base: EvidenceVersion[] }
const load = (entries: SourceEntry[]): Sources => { const s = readSources(entries); return { entries, claims: s.claims, all: s.evidence, base: s.evidence.filter((e) => e.id !== BY_UPDATE) }; };
const MAIN = load([...ons.sources, ...pool.sources] as unknown as SourceEntry[]), SURVEY = load(survey.sources as unknown as SourceEntry[]);
/** The made-up survey text of a demo has its own two made-up sources. Nothing else is ever compared with them. */
const sourcesOf = (c: { kind: string; scenarioId?: string | null }): Sources => (c.kind === 'text' && c.scenarioId ? SURVEY : MAIN);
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
const document = (id: string, title: string, text: string): SavedDocument => ({ id, kind: 'text', sourceId: null, sourceDigest: null, title, lines: text.split('\n').map((t, i) => ({ line: i + 1, text: t, box: null })) });
export type Relink = (choices: ReadonlyMap<string, readonly LinkChoice[]>) => Relinked;

/** A text with everything that decides what is shown for it. */
interface State {
  sources: Sources; draft: Draft | { kind: 'refused'; reason: 'too-long' | 'unsupported-input' };
  basis: 'feed' | 'corrected'; demo: boolean; events: readonly EventRecord[];
  /** Updates that were here before the text, or that a Phase 2 text already knew about. */
  early: ReadonlySet<string>;
  choices: ReadonlyMap<string, readonly LinkChoice[]>; declined: readonly { useId: string; evidenceVersionId: string }[];
  passage: (useId: string) => string; before: (useId: string) => string | undefined;
  accepted: ReadonlySet<string>;
}
const happened = (s: Pick<State, 'events' | 'sources'>): SourceEvent[] => s.events.flatMap((e) => sourceEvents(e.event, e.release, s.sources.all));
/** The draft with the names its uses have in the store. */
function read(text: string, documentId: string): State['draft'] { const d = readDraft(text, documentId); return d.kind === 'read' ? rename(d, (u) => useId(documentId, u)) : d; }
const link = (s: State & { draft: Draft }, choices = s.choices): Link[] => linksFor({ draft: s.draft, claims: s.sources.claims, base: s.sources.base, history: s.sources.all, events: happened(s), choices, ...(s.basis === 'corrected' ? { knew: s.sources.all } : {}) });
const review = (s: State & { draft: Draft }, links: readonly Link[]): Reviewed[] => reviewText({ draft: s.draft, links, base: s.sources.base, events: happened(s), declined: s.declined });

function show(s: State, links: readonly Link[]): { evaluation: SavedEvaluation; reviews: PassageReview[]; view: DraftView; effects: Reviewed[] } {
  const { draft } = s, read = draft.kind === 'read', effects = read ? review({ ...s, draft }, links) : [], known = after(s.sources.base, happened(s)), by = new Map(read ? draft.uses.map((u) => [u.id, u]) : []);
  const evidence = s.basis === 'corrected' && !s.events.length ? s.sources.all : known.map(({ withdrawn: _, ...e }) => e);
  const base = draftCase({ draft, links, claims: s.sources.claims, evidence, checkedOn: CHECKED_ON, effects, decided: new Set([...s.choices].filter(([, l]) => l.length).map(([u]) => u)) });
  const rows = effects.map((e): DraftEffect => {
    const u = by.get(e.useId)!, support = links.find((l) => l.useId === e.useId)?.supportSets.flat().find((x) => x.claimId === e.event.claimId), original = s.before(e.useId);
    return {
      useId: e.useId, action: e.action, from: e.span?.text ?? null, to: e.newText, reason: e.reason, history: e.history,
      ...(e.action === 'change' && e.event.kind === 'correction' && support ? { offer: { evidenceVersionId: e.event.version.id, claimId: e.event.claimId, fromVersion: support.evidenceVersionId, part: e.span!.start === u.start && e.span!.end === u.end ? 'figure' as const : 'side' as const } } : {}),
      ...(e.action === 'change' && original !== undefined && original !== u.expectedText ? { original } : {}),
    };
  });
  const acts = effects.some((e) => ['change', 'ask', 'unsupported'].includes(e.action) || s.accepted.has(e.useId));
  const view: DraftView = {
    ...base, effects: rows, warning: s.demo && s.sources === SURVEY ? 'demo-sources' : rows.length ? 'your-choice' : 'sample-sources', clashes: read ? clashes(draft, links).map((c) => c.passages.map((p) => p.useId)) : [],
    updates: s.events.map((e) => ({ key: e.key, how: !s.early.has(e.key) ? 'arrived' : acts ? 'earlier-figure' : 'checked', type: e.event.type, title: e.release.title, published: e.release.published, simulated: e.event.simulated, note: e.release.note })),
  };
  const keyOf = (id: string) => s.events.find((e) => e.event.id === id)!.key;
  const reviews = effects.filter((e) => !['untouched'].includes(e.action)).map((e): PassageReview => {
    const evidence = e.event.kind === 'correction' ? e.event.version.id : `withdrawn:${e.event.claimId}`;
    return { passageId: s.passage(e.useId), eventId: keyOf(e.event.id), evidence, state: s.accepted.has(e.useId) ? 'accepted' : s.declined.some((d) => d.useId === e.useId && d.evidenceVersionId === evidence) ? 'declined' : ['change', 'ask', 'unsupported'].includes(e.action) ? 'open' : 'none' };
  });
  return { view, reviews, effects, evaluation: { checkedOn: CHECKED_ON, rulesVersion: LINKER_VERSION, sourceVersions: { ...Object.fromEntries(s.sources.entries.map((e) => [e.id, e.published])), ...Object.fromEntries(s.events.map((e) => [e.key, e.release.version])) }, status: view.status, attention: view.attention, result: view } };
}
const savedUses = (draft: State['draft'], documentId: string, text: string): SavedUse[] => (draft.kind !== 'read' ? [] : draft.uses.map((u) => { const s = draft.statements.find((x) => x.id === u.statementId)!; return { id: u.id, documentId, start: u.start, end: u.end, operation: u.operation, words: u.expectedText, statement: text.slice(s.start, s.end) }; }));

export type TextProblem = 'too-long' | 'unsupported' | 'empty';
/** Refused before anything is written, never cut. */
export function textProblem(text: string): TextProblem | null {
  if (!text.trim()) return 'empty';
  const d = readDraft(plainText(text), 'check');
  return d.kind === 'read' ? null : d.reason === 'too-long' ? 'too-long' : 'unsupported';
}
/** Whether an update means anything for a text: a passage to look at, or a link that would be another one. */
const matters = (without: readonly Link[], links: readonly Link[], effects: readonly Reviewed[]) => concerns(effects) || effects.some((e) => e.reason === ALREADY_NEW) || links.some((l, i) => l.status !== without[i]!.status);

/** `here`: updates this phone already has. Those that matter to the text are taken in with its first version. */
export function newTextCase(id: string, kind: 'text' | 'ons', goal: Goal, title: string, documentTitle: string, raw: string, stagingId?: string, here: readonly EventRecord[] = [], scenarioId?: string): NewCase {
  const text = plainText(raw), documentId = `${id}/text`, draft = read(text, documentId);
  const state = (events: readonly EventRecord[]): State => ({ sources: sourcesOf({ kind, scenarioId: scenarioId ?? null }), draft, basis: 'feed', demo: !!scenarioId, events, early: new Set(events.map((e) => e.key)), choices: new Map(), declined: [], passage: (u) => u, before: () => undefined, accepted: new Set() });
  let taken: EventRecord[] = [], links = draft.kind === 'read' ? link({ ...state([]), draft }) : [];
  for (const e of here) if (draft.kind === 'read') {
    const s = { ...state([...taken, e]), draft }, next = link(s);
    if (matters(links, next, review(s, next))) { taken = [...taken, e]; links = next; }
  }
  const { evaluation, reviews } = show(state(taken), links);
  return { id, kind, goal, title, facts: [], evaluation, links, uses: savedUses(draft, documentId, text), events: taken, reviews, ...(stagingId ? { stagingId } : {}), ...(scenarioId ? { scenarioId } : {}), documents: [document(documentId, documentTitle, text)] };
}

const isAccepted = (c: OpenCase) => new Set(c.edits.filter((e) => !e.undone && e.useId).map((e) => e.useId!));
export function stateOf(c: OpenCase, more: Partial<State> = {}): State {
  refuseDocument(c, 'stateOf');
  const by = new Map(c.uses.map((u) => [u.id, u]));
  const events = more.events ?? c.events.filter((e) => e.outcome === 'reviewed'), early = new Set(events.filter((e) => c.basis === 'corrected' || c.events.some((x) => x.key === e.key && x.revision === 1)).map((e) => e.key));
  return {
    sources: sourcesOf(c), draft: read(textOf(c.documents), c.documents[0]!.id), basis: c.basis, demo: !!c.scenarioId, choices: c.choices, declined: c.declined, early,
    passage: (u) => by.get(u)?.passageId ?? u, before: (u) => by.get(u)?.before, accepted: isAccepted(c), ...more, events,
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
  const old = stateOf(c), s = stateOf(c, { events: [...old.events, e] }), { draft } = s;
  if (draft.kind !== 'read' || !sourceEvents(e.event, e.release, s.sources.all).length) return null;
  const links = edited(c) ? draft.uses.map((u) => c.links.find((l) => l.useId === u.id) ?? link({ ...s, draft }).find((l) => l.useId === u.id)!) : link({ ...s, draft });
  if (!matters(edited(c) ? links : link({ ...old, draft }), links, review({ ...s, draft }, links))) return null;
  const { evaluation, reviews } = show(s, links);
  return { note: { kind: 'update', event: e.key, type: e.event.type, simulated: e.event.simulated ? 1 : 0 }, evaluation, links, reviews, uses: savedUses(draft, c.documents[0]!.id, draft.text) };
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
  const problem = textProblem(text);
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
  return { ok: true, change: { ...more, document: document(documentId, c.documents[0]!.title, text), uses, links, reviews, evaluation } };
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

