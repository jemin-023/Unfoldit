/** Tries every open possibility, and picks the one question that can change the answer. */
import { evaluate, sameValue, type Budget, type Expr, type Facts, type Value } from './rules.ts';

/** What an open fact could turn out to be, and who is able to say. */
export interface Domain { values: Value[]; settledBy: 'user' | 'official-list' | 'issuer'; effort: number; sensitivity: number }
export type Domains = Readonly<Record<string, Domain>>;

export interface Outcomes {
  status: 'settled' | 'split' | 'conflict' | 'needs-evidence' | 'not-resolved';
  /** Every different answer found. On `not-resolved` the list may be incomplete. */
  answers: Value[];
  missing: string[];
  /** Open facts that some possibility actually depended on. */
  open: string[];
}

const domainOf = (domains: Domains, name: string) => (Object.hasOwn(domains, name) ? domains[name] : undefined);
const fix = (facts: Facts, name: string, value: Value): Facts => ({ ...facts, [name]: { state: 'known', value, evidence: [] } });

export function possibleOutcomes(rule: Expr, facts: Facts, domains: Domains, budget: Budget): Outcomes {
  const answers: Value[] = [], missing = new Set<string>(), open = new Set<string>();
  let broken = false, conflict = false;

  const explore = (world: Facts): void => {
    if (broken) return;
    const o = evaluate(rule, world, budget);
    if (o.kind === 'error') { broken = true; return; }
    if (o.kind === 'value') { if (!answers.some((a) => sameValue(a, o.value))) answers.push(o.value); return; }
    const next = o.facts.find((f) => domainOf(domains, f));
    if (next === undefined) {
      for (const f of o.facts) if (Object.hasOwn(world, f) && world[f]?.state === 'disputed') conflict = true; else missing.add(f);
      return;
    }
    const domain = domainOf(domains, next)!;
    if (domain.values.length === 0) { conflict = true; return; } // no reading of this fact is possible
    open.add(next);
    for (const v of domain.values) explore(fix(world, next, v));
  };
  explore(facts);

  const status = broken ? 'not-resolved' : conflict ? 'conflict' : missing.size ? 'needs-evidence' : answers.length === 1 ? 'settled' : 'split';
  return { status, answers, missing: [...missing], open: [...open] };
}

export interface Problem { rule: Expr; facts: Facts; domains: Domains }
/** One entry each time a fact was asked about. "I don't know" is a reply like any other. */
export interface Asked { fact: string; reply: 'answered' | 'dont-know' }
export type Question = { ask: string[] } | { ask: []; reason: 'answers-agree' | 'only-issuer-knows' | 'asked-enough' | 'nothing-helps' | 'not-resolved' };
export const MAX_ASKS = 2;

export function pickQuestion(problem: Problem, history: readonly Asked[], budget: Budget): Question {
  const { rule, facts, domains } = problem;
  const none = (reason: Extract<Question, { reason: string }>['reason']): Question => ({ ask: [], reason });
  const now = possibleOutcomes(rule, facts, domains, budget);
  if (now.status === 'not-resolved') return none('not-resolved');
  if (now.status === 'settled') return none('answers-agree');
  if (now.status !== 'split') return none('nothing-helps');

  let spent = false;
  /** For each reply, how many different answers would still be possible. */
  const remaining = (names: string[]): number[] => {
    let worlds: Facts[] = [facts];
    for (const n of names) worlds = worlds.flatMap((w) => domainOf(domains, n)!.values.map((v) => fix(w, n, v)));
    return worlds.map((w) => {
      const o = possibleOutcomes(rule, w, domains, budget);
      if (o.status === 'not-resolved') spent = true;
      return o.answers.length;
    });
  };
  interface Option { names: string[]; worst: number; helpsSometimes: boolean; effort: number; sensitivity: number }
  const option = (names: string[]): Option => {
    const left = remaining(names), sum = (k: 'effort' | 'sensitivity') => names.reduce((t, n) => t + domainOf(domains, n)![k], 0);
    return { names, worst: Math.max(...left), helpsSometimes: left.some((n) => n < now.answers.length), effort: sum('effort'), sensitivity: sum('sensitivity') };
  };
  const order = (a: Option, b: Option) => a.worst - b.worst || a.effort - b.effort || a.sensitivity - b.sensitivity || (a.names.join() < b.names.join() ? -1 : 1);
  const best = (list: Option[]) => list.sort(order)[0]?.names;

  /** First one question that always narrows things, then a pair that does, then one that may. */
  const choose = (names: string[]): string[] | undefined => {
    const singles = names.map((n) => option([n]));
    const sure = best(singles.filter((o) => o.worst < now.answers.length));
    if (sure || spent) return sure;
    const pairs = names.flatMap((a, i) => names.slice(i + 1).map((b) => option([a, b])));
    return best(pairs.filter((o) => o.worst < now.answers.length)) ?? best(singles.filter((o) => o.helpsSometimes));
  };

  const askable = now.open.filter((n) => domainOf(domains, n)!.settledBy !== 'issuer');
  const fresh = askable.filter((n) => history.filter((h) => h.fact === n).length < MAX_ASKS);
  const pick = choose(fresh);
  if (spent) return none('not-resolved');
  if (pick) return { ask: pick };
  const worn = fresh.length < askable.length && choose(askable);
  if (spent) return none('not-resolved');
  if (worn) return none('asked-enough');
  const issuer = askable.length < now.open.length && choose(now.open);
  if (spent) return none('not-resolved');
  return none(issuer ? 'only-issuer-knows' : 'nothing-helps');
}
