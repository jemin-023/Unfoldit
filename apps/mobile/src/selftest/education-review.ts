import { WEEKENDS, compareEducation, duCase, educationGrievanceClocks, selectDomainPack, type DomainPack } from '@unfoldit/core';
import { duInput } from '../case/build.ts';

const DU_UGC: DomainPack = {
  id: 'du-ugc-education',
  operation: 'compare-historical-education-records',
  jurisdiction: 'IN-DL',
  mode: 'test-only',
  owner: null,
  reviewer: null,
  enabled: false,
  expiresAt: '2027-12-31T00:00:00Z',
  requiredInputs: ['matched-course', 'source-clause'],
  coverage: [{ source: { id: 'du-ugc-chapter-16', version: 'historical-1' }, language: 'en', format: 'text', action: 'comparison' }],
  tests: ['du-ugc-historical-review'],
};

export function educationExamples() {
  const du = duCase(duInput({ date: '2026-12-18', coverage: 'not-answered', covered: false, moved: [] }, []));
  const refund = compareEducation({ kind: 'refund', view: du, course: 'Ph.D.', operativeEvent: 'approval', ruleVersion: 'DU worked example', depositMinor: 20_000, deductionMinor: null });
  const certificate = compareEducation({ kind: 'certificate', document: 'original marksheet', action: 'retain', clause: { documents: ['original marksheet'], retention: false } });
  const cautionMoney = compareEducation({ kind: 'caution-money', depositMinor: 20_000, receiptMinor: null });
  const turnaround = compareEducation({ kind: 'turnaround', requestReceived: '2026-12-18', confirmedPayment: '2027-01-04', days: 15 });
  const advanceFees = compareEducation({ kind: 'advance-fees', courseMonths: 24, chargedMonths: 24, permittedMonths: 12 });
  const prospectus = compareEducation({ kind: 'prospectus', purchase: 'optional' });
  const clocks = educationGrievanceClocks({
    committeeReceived: '2026-12-14', studentReceivedDecision: '2026-12-18', ombudspersonReceived: '2027-01-04',
  }, WEEKENDS);
  const unsupported = compareEducation({ kind: 'unsupported', passage: 'This product manual specifies a 12-month service interval.' });
  const request = { ...DU_UGC.coverage[0]!, jurisdiction: DU_UGC.jurisdiction, operation: DU_UGC.operation, knownInputs: new Set(DU_UGC.requiredInputs) };
  const pack = selectDomainPack([DU_UGC], request, new Date('2026-12-31T00:00:00Z'), { selfTest: true });
  return { refund, certificate, cautionMoney, turnaround, advanceFees, prospectus, clocks, unsupported, pack };
}
