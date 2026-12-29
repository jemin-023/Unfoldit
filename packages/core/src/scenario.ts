/** One path from notices to an answer and a question. The tests and the phone both use exactly this. */
import { fieldRule, resolveNotices, type Notice, type Resolution } from './notices.ts';
import { pickQuestion, possibleOutcomes, type Asked, type Domains, type Outcomes, type Question } from './outcomes.ts';
import { budget, type Expr, type Facts } from './rules.ts';
import { parseDate } from './values.ts';

export interface RulePack { assumptions: string[]; goals: Record<string, Expr>; domains: Domains }
export interface ScenarioInput {
  notices: readonly Notice[]; rules: RulePack; facts: Facts;
  event: string; phase: string;
  withdrawalDate: string; knownAsOf: string; goal: string; history: readonly Asked[];
}
export type Scenario =
  | { kind: 'refused'; reason: 'impossible-date' | 'unknown-goal' }
  | { kind: 'result'; outcomes: Outcomes; question: Question; resolution: Resolution; assumptions: string[]; nameIsNotEnough: boolean };

/** Puts the rule for a field in place of the field's name. Anything that is not a rule is left as it is. */
function put(x: unknown, rules: Record<string, Expr>): unknown {
  if (Array.isArray(x)) return x.map((i) => put(i, rules));
  if (typeof x !== 'object' || x === null) return x;
  const e = x as Record<string, unknown>;
  if (e['op'] === 'constant') return x;
  if (e['op'] === 'fact' && typeof e['name'] === 'string' && Object.hasOwn(rules, e['name'])) return rules[e['name']];
  return Object.fromEntries(Object.entries(e).map(([k, v]) => [k, put(v, rules)]));
}

export function runScenario(input: ScenarioInput): Scenario {
  const day = parseDate(input.withdrawalDate), knownAsOf = parseDate(input.knownAsOf);
  if (!day || !knownAsOf) return { kind: 'refused', reason: 'impossible-date' };
  const goal = Object.hasOwn(input.rules.goals, input.goal) ? input.rules.goals[input.goal] : undefined;
  if (!goal) return { kind: 'refused', reason: 'unknown-goal' };

  const resolution = resolveNotices(input.notices, { knownAsOf, event: input.event, phase: input.phase });
  const names = [...new Set(resolution.alternatives.flatMap((a) => Object.keys(a.fields)))];
  const fields = names.map((name) => [name, fieldRule(resolution, name)] as const);
  const rule = put(goal, Object.fromEntries(fields.map(([name, f]) => [name, f.rule]))) as Expr;
  const facts: Facts = Object.assign({}, input.facts, ...fields.map(([, f]) => f.facts), { withdrawalDate: { state: 'known', value: { type: 'date', value: day }, evidence: ['user'] } });

  const spend = budget();
  const outcomes = possibleOutcomes(rule, facts, input.rules.domains, spend);
  const question = pickQuestion({ rule, facts, domains: input.rules.domains }, input.history, spend);
  return { kind: 'result', outcomes, question, resolution, assumptions: input.rules.assumptions, nameIsNotEnough: input.facts['departmentName']?.state === 'known' && outcomes.open.length > 0 };
}
