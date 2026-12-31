import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { agentEn, agentHi, agentWords, KINDS, SIGNS, STOPS, SUMS, TRACE } from '../src/i18n/agent.ts';

const slots = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

test('English and Hindi have the same words with the same places for values', () => {
  assert.deepEqual(Object.keys(agentHi).sort(), Object.keys(agentEn).sort());
  for (const key of Object.keys(agentEn) as (keyof typeof agentEn)[]) assert.deepEqual(slots(agentHi[key]), slots(agentEn[key]), key);
  for (const table of [STOPS, SIGNS, SUMS, KINDS, TRACE]) for (const [key, [en, hi]] of Object.entries(table)) {
    assert.deepEqual(slots(hi), slots(en), key);
    assert.match(hi, /[\u0900-\u097f]/, key);
  }
});

test('no sentence claims that a draft was sent, and the consent names who gets the text', () => {
  assert.ok(![agentEn.draft, agentEn.draftText, agentEn.share].some((text) => /\bsent\b/i.test(text)));
  for (const words of [agentEn, agentHi]) { assert.match(words.consent, /Sarvam AI/); assert.match(words.search, /Tavily/); }
});

test('every step that core can note has a sentence or is a refusal that needs none', () => {
  const { trace } = agentWords('gu');
  assert.equal(trace({ kind: 'page', key: 'opened', params: { host: 'example.gov.in', trust: 'official' } }), 'Opened a page of example.gov.in');
  assert.equal(trace({ kind: 'refused', key: 'limit', params: {} }), null);
  const core = ['run', 'research'].map((name) => readFileSync(new URL(`../../../packages/core/src/agent/${name}.ts`, import.meta.url), 'utf8')).join('\n');
  for (const [, kind, key] of core.matchAll(/note\(\{ kind: '([a-z]+)', key: '([a-z-]+)'/g)) assert.ok(TRACE[`${kind}:${key}`], `${kind}:${key}`);
});
