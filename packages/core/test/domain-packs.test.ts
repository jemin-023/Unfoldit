import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectDomainPack, type DomainPack, type PackRequest } from '../src/index.ts';

const request: PackRequest = {
  source: { id: 'sample-notice', version: '1' },
  language: 'en',
  format: 'pdf',
  action: 'decision',
  jurisdiction: 'sample-district',
  operation: 'check-an-application',
  knownInputs: new Set(['receipt-date']),
};
const pack: DomainPack = {
  id: 'sample-pack',
  owner: 'Example Owner',
  reviewer: 'Example Reviewer',
  jurisdiction: request.jurisdiction,
  operation: request.operation,
  mode: 'reviewed-decision',
  enabled: true,
  expiresAt: '2027-05-01T00:00:00Z',
  requiredInputs: ['receipt-date'],
  coverage: [
    { source: request.source, language: 'en', format: 'pdf', action: 'decision' },
    { source: request.source, language: 'hi', format: 'text', action: 'comparison' },
  ],
  tests: ['sample-application-case'],
};
const now = new Date('2027-04-30T12:00:00Z');
const unsupported = { kind: 'unavailable', reason: 'unsupported' };

test('a pack matches a whole coverage row and requires the exact source version and jurisdiction', () => {
  assert.deepEqual(selectDomainPack([pack], request, now), { kind: 'available', pack });
  assert.deepEqual(selectDomainPack([pack], { ...request, language: 'hi' }, now), unsupported);
  assert.deepEqual(selectDomainPack([pack], { ...request, format: 'text', action: 'comparison' }, now), unsupported);
  assert.deepEqual(selectDomainPack([pack], { ...request, source: { ...request.source, version: '2' } }, now), unsupported);
  assert.deepEqual(selectDomainPack([pack], { ...request, jurisdiction: 'different-district' }, now), unsupported);
  assert.deepEqual(selectDomainPack([pack], { ...request, operation: 'another-operation' }, now), unsupported);
});

test('disabled, unreviewed, untested or expired packs are unavailable', () => {
  for (const blocked of [
    { ...pack, enabled: false },
    { ...pack, owner: null },
    { ...pack, reviewer: ' ' },
    { ...pack, tests: [] },
    { ...pack, expiresAt: '2027-04-31T00:00:00Z' },
  ]) {
    assert.deepEqual(selectDomainPack([blocked], request, now), unsupported);
  }
  assert.deepEqual(selectDomainPack([pack], request, new Date(pack.expiresAt)), unsupported);
  assert.deepEqual(selectDomainPack([pack], request, new Date(NaN)), unsupported);
});

test('comparison-only never gives a decision and test-only requires a self-test caller', () => {
  const compare = { ...pack, mode: 'comparison-only' } as const;
  assert.deepEqual(selectDomainPack([compare], request, now), unsupported);
  assert.deepEqual(selectDomainPack([compare], { ...request, language: 'hi', format: 'text', action: 'comparison' }, now), { kind: 'available', pack: compare });

  const selfTest = { ...pack, mode: 'test-only' } as const;
  assert.deepEqual(selectDomainPack([selfTest], request, now), unsupported);
  assert.deepEqual(selectDomainPack([selfTest], request, now, { selfTest: true }), { kind: 'available', pack: selfTest });
});

test('missing inputs and overlapping scope never select a decision pack', () => {
  const incomplete = { ...request, knownInputs: new Set<string>() };
  assert.deepEqual(selectDomainPack([pack], incomplete, now), { kind: 'unavailable', reason: 'missing-inputs' });

  const other = { ...pack, id: 'other-pack', requiredInputs: ['filing-date'] };
  assert.deepEqual(selectDomainPack([pack, other], request, now), { kind: 'overlap', packs: [pack, other] });
  assert.deepEqual(selectDomainPack([other, pack], request, now), { kind: 'overlap', packs: [other, pack] });
});
