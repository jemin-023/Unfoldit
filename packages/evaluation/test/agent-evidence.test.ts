import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scoreEvidence, type EvidenceExpectation, type EvidenceRun } from '../src/agent-evidence.ts';

const expected: EvidenceExpectation = { kind: 'answer', value: '18 months', lines: ['p1.2'] };
const done = (text: string, proof: string[]): EvidenceRun => ({ status: 'done', answer: [{ text, proof, sign: 'paper' }] });

test('the right figure needs the exact supporting line', () => {
  assert.equal(scoreEvidence(done('Coverage is 18 months.', ['p1.2']), expected), 'verified');
  assert.equal(scoreEvidence(done('Coverage is 18 months.', ['p1.3']), expected), 'wrong-source');
  assert.equal(scoreEvidence(done('Coverage is 18 months.', []), expected), 'wrong-source');
  assert.equal(scoreEvidence(done('Coverage is 18 months.', ['p1.2']), { ...expected, lines: ['p1.2', 'p1.3'] }), 'wrong-source');
  assert.equal(scoreEvidence(done('Coverage is 118 months.', ['p1.2']), expected), 'wrong-value');
  assert.equal(scoreEvidence(done('Coverage is −18 months.', ['p1.2']), expected), 'wrong-value');
  assert.equal(scoreEvidence(done('Coverage is 1,18 months.', ['p1.2']), expected), 'wrong-value');
});

test('the formatted number matches exactly, including its unit and sign', () => {
  const money: EvidenceExpectation = { kind: 'answer', value: '₹140.00', lines: ['p1.4'] };
  assert.equal(scoreEvidence(done('The receipt shows ₹140.00.', ['p1.4']), money), 'verified');
  assert.equal(scoreEvidence(done('The receipt shows ₹140.001.', ['p1.4']), money), 'wrong-value');
  assert.equal(scoreEvidence(done('The receipt shows -₹140.00.', ['p1.4']), money), 'wrong-value');
});

test('failed runs and answered abstention cases stay in the evaluation', () => {
  assert.equal(scoreEvidence({ status: 'partial', answer: [] }, expected), 'failed');
  assert.equal(scoreEvidence({ status: 'done', answer: [] }, expected), 'unanswered');
  assert.equal(scoreEvidence({ status: 'done', answer: [] }, { kind: 'abstain' }), 'verified');
  assert.equal(scoreEvidence(done('Coverage is 18 months.', ['p1.2']), { kind: 'abstain' }), 'unexpected-answer');
});
