/** Which notice applies, field by field. The order comes from what a notice says it extends, never from file dates. */
import type { Field } from './model.ts';
import { sameValue, type Expr, type Facts, type Value } from './rules.ts';
import type { CivilDate } from './values.ts';

export interface Notice {
  id: string; title: string; issuer: string; event: string;
  /** Null when the notice does not say. That is unknown, never "every phase". */
  phase: string | null;
  issued: string;
  extends: string | null;
  scope: { kind: 'all' } | { kind: 'group'; label: string; fact: string };
  /** Only what this notice itself says. */
  fields: Record<string, { value: Value; quote: string }>;
  /** Parts of this notice that could not be read. It does say something there, so an older notice never fills the gap. */
  unread?: string[];
}

export type Role = 'applies' | 'replaced' | 'replaced-within-scope' | 'conditional' | 'other-event' | 'not-yet-known' | 'unknown';
export interface Considered { id: string; role: Role; reason: string }
export interface EffectiveField {
  /** What this notice says about the field. */
  here: Field<Value> | { state: 'unmentioned' };
  /** What holds, and the notice it came from. */
  effective: Field<Value>;
  from: string | null;
}
export interface Alternative { noticeId: string; when: { fact: string; label: string } | null; fields: Record<string, EffectiveField> }
export interface Resolution { alternatives: Alternative[]; considered: Considered[]; conflict: string[] }

export function resolveNotices(notices: readonly Notice[], ask: { knownAsOf: CivilDate; event: string; phase: string }): Resolution {
  const considered: Considered[] = [];
  const say = (n: Notice, role: Role, reason: string) => { considered.push({ id: n.id, role, reason }); };
  const all = [...notices].sort((a, b) => (a.id < b.id ? -1 : 1));

  const usable = all.filter((n) => {
    if (n.event !== ask.event) { say(n, 'other-event', 'It is about another event.'); return false; }
    if (n.issued > ask.knownAsOf) { say(n, 'not-yet-known', `It was issued on ${n.issued}, after the day this view is for.`); return false; }
    if (n.phase === null) { say(n, 'unknown', 'It does not say which phase it covers.'); return false; }
    if (n.phase !== ask.phase) { say(n, 'other-event', `It covers ${n.phase}.`); return false; }
    return true;
  });
  const byId = new Map(usable.map((n) => [n.id, n]));
  const parent = (n: Notice) => (n.extends === null ? undefined : byId.get(n.extends));
  const inLoop = (n: Notice) => { const seen = new Set<string>(); for (let p = parent(n); p; p = parent(p)) { if (p.id === n.id) return true; if (seen.has(p.id)) return false; seen.add(p.id); } return false; };
  const looped = usable.filter(inLoop);
  for (const n of looped) say(n, 'unknown', 'These notices each say they extend the other.');
  const active = usable.filter((n) => !looped.includes(n));

  const sameGroup = (a: Notice, b: Notice) => a.scope.kind === 'all' || (b.scope.kind === 'group' && a.scope.fact === b.scope.fact);
  // A notice is fully replaced only by one whose reach is at least as wide.
  const replacedBy = (n: Notice) => active.find((c) => c.extends === n.id && sameGroup(c, n));
  const heads = active.filter((n) => n.scope.kind === 'all' && !replacedBy(n));
  const groups = active.filter((n) => n.scope.kind === 'group' && !replacedBy(n));

  const names = [...new Set(active.flatMap((n) => [...Object.keys(n.fields), ...(n.unread ?? [])]))].sort();
  const read = (n: Notice, name: string): EffectiveField => {
    // Listed as unread wins, even if a value slipped in as well.
    if (n.unread?.includes(name)) return { here: { state: 'unread' }, effective: { state: 'unread' }, from: n.id };
    const own = Object.hasOwn(n.fields, name) ? n.fields[name] : undefined;
    if (own) { const f: Field<Value> = { state: 'known', value: own.value, evidence: [n.id] }; return { here: f, effective: f, from: n.id }; }
    for (let p = parent(n); p; p = parent(p)) {
      if (p.unread?.includes(name)) return { here: { state: 'unmentioned' }, effective: { state: 'unread' }, from: p.id };
      const above = Object.hasOwn(p.fields, name) ? p.fields[name] : undefined;
      if (above) return { here: { state: 'unmentioned' }, effective: { state: 'known', value: above.value, evidence: [p.id, n.id] }, from: p.id };
    }
    return { here: { state: 'unmentioned' }, effective: { state: 'absent' }, from: null };
  };
  const alternative = (n: Notice): Alternative => ({
    noticeId: n.id, when: n.scope.kind === 'group' ? { fact: n.scope.fact, label: n.scope.label } : null,
    fields: Object.fromEntries(names.map((name) => [name, read(n, name)])),
  });

  // Two general notices, neither extending the other: a real conflict. Neither is chosen.
  const conflict = heads.length > 1 ? names.filter((name) => { const v = heads.map((h) => read(h, name).effective); return v.some((f) => f.state !== v[0]!.state || (f.state === 'known' && v[0]!.state === 'known' && !sameValue(f.value, v[0]!.value))); }) : [];

  for (const n of active) {
    const by = replacedBy(n), narrower = groups.filter((g) => g.extends === n.id);
    if (by) say(n, 'replaced', `Extended by ${by.id}.`);
    else if (n.scope.kind === 'group') say(n, 'conditional', `It applies only to ${n.scope.label}.`);
    else if (heads.length > 1) say(n, 'unknown', 'Another general notice says something else, and neither extends the other.');
    else if (narrower.length) say(n, 'replaced-within-scope', `It applies, except where ${narrower.map((g) => g.id).join(' and ')} does.`);
    else say(n, 'applies', 'It is the latest notice for everyone.');
  }
  considered.sort((a, b) => (a.id < b.id ? -1 : 1));
  return { alternatives: [...heads, ...groups].map(alternative), considered, conflict };
}

/** Turns the alternatives for one field into a rule that picks by coverage. Nothing is chosen where notices conflict. */
export function fieldRule(r: Resolution, name: string): { rule: Expr; facts: Facts } {
  const unread = `unread:${name}`;
  const value = (a: Alternative | undefined): Expr => {
    const f = a?.fields[name]?.effective;
    return f?.state === 'known' ? { op: 'constant', value: f.value } : { op: 'fact', name: f?.state === 'unread' ? unread : `notice:${name}` };
  };
  const clash: Expr = { op: 'fact', name: `conflict:${name}` };
  const general = r.conflict.includes(name) ? clash : value(r.alternatives.find((a) => !a.when));
  const groups = r.alternatives.filter((a) => a.when);
  const choose = (i: number, chosen: Expr | null): Expr => {
    const g = groups[i];
    if (!g) return chosen ?? general;
    const mine = value(g);
    const both = chosen && JSON.stringify(chosen) !== JSON.stringify(mine) ? clash : mine;
    return { op: 'if', when: { op: 'fact', name: g.when!.fact }, then: choose(i + 1, both), else: choose(i + 1, chosen) };
  };
  return { rule: choose(0, null), facts: { [`conflict:${name}`]: { state: 'disputed' }, [`notice:${name}`]: { state: 'absent' }, [unread]: { state: 'unread' } } };
}
