import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { loadSuite } from '../score-agent.ts';

const question = (goal: string, value: string, line: string) => ({ goal, expected: { kind: 'answer', value, lines: [line] } });
const paper = {
  id: 'synthetic', type: 'paper', kind: 'receipt', language: 'en', capture: 'typed',
  lines: ['Toast ₹80.00', 'Tea ₹40.00', 'Printed total ₹140.00'],
  questions: [question('What was the toast price?', '₹80.00', 'p1.1'), question('What was the tea price?', '₹40.00', 'p1.2'),
    question('What is the printed total?', '₹140.00', 'p1.3'), { goal: 'How was it paid?', expected: { kind: 'abstain' } }],
};

test('an evidence alias must identify a line in the same paper', () => {
  assert.throws(() => loadSuite({ split: 'development', papers: [{ ...paper,
    questions: [question('What did the toast cost?', '₹80.00', 'p1.4'), ...paper.questions.slice(1)],
  }] }), /Invalid expected evidence/);
  assert.throws(() => loadSuite({ split: 'development', papers: [paper, paper] }), /duplicate/);
});

test('a rules recording replays without network and a missing answer is rejected', () => {
  const folder = mkdtempSync(join(tmpdir(), 'unfoldit-agent-scoring-'));
  try {
    const source = join(folder, 'suite.json'), recorded = join(folder, 'rules.json');
    const scorer = join(import.meta.dirname, '..', 'score-agent.ts');
    writeFileSync(source, JSON.stringify({ split: 'development', papers: [paper] }));
    const run = (...args: string[]) => execFileSync(process.execPath, [scorer, ...args], { encoding: 'utf8' });
    const replay = run('--rules', source, recorded);
    assert.equal(run('--replay', source, recorded), replay);
    const data = JSON.parse(readFileSync(recorded, 'utf8'));
    data.papers.synthetic.pop();
    writeFileSync(recorded, JSON.stringify(data));
    const incomplete = spawnSync(process.execPath, [scorer, '--replay', source, recorded], { encoding: 'utf8' });
    assert.equal(incomplete.status, 1);
    assert.match(incomplete.stderr, /Recording is incomplete/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
