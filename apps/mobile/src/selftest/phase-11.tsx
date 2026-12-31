import type { DraftView } from '@unfoldit/core';
import { getRandomBytes, randomUUID } from 'expo-crypto';
import * as SQLite from 'expo-sqlite';
import { useState } from 'react';
import native from '../../modules/vault/src';
import brief from '../../../../packages/fixtures/drafts/historical/ons-committee-brief.json';
import { acceptChange, newTextCase, relinkFor, textOf } from '../case/build';
import { openPublic, openVaultFile } from '../store/expo-db';
import { Body, Button, Card } from '../ui';
import { Updates, packagedGet } from '../updates-core';
import { educationExamples } from './education-review';

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

/** No saved cases or server settings are read. The two temporary databases are separate files. */
async function onsExercise(): Promise<void> {
  const file = `phase-11-${randomUUID()}.db`, publicFile = `${file}.public`;
  const key = Array.from(getRandomBytes(32), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const { vault } = await openVaultFile(key, file).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : '';
    const reason = /no-cipher/i.test(message) ? 'SQLCipher unavailable'
      : /not a database|wrong key/i.test(message) ? 'test database rejected its key'
      : /database is locked|busy/i.test(message) ? 'test database busy'
      : /unable to open|access denied/i.test(message) ? 'cannot open the test database file'
      : /no such|already exists|syntax error|constraint failed/i.test(message) ? 'test database migration failed'
      : 'database open failed';
    throw new Error('Open the separate encrypted test database (' + reason + ')');
  });
  try {
    const publicDb = await openPublic(publicFile);
    try {
      const updates = new Updates({
        get: packagedGet, verify: async () => false, digest: (text) => native.digestText(text),
        now: () => new Date(), publicDb: async () => publicDb,
      });
      const paragraph = brief.passages[0]!;
      const original = [brief.title, ...brief.passages.map((passage) => passage.text)].join('\n\n');
      const id = 'phase-11-ons';
      check((await vault.createCase(newTextCase(id, 'text', 'check', brief.title, brief.title, original))).ok, 'Save ONS draft');
      const first = await updates.check();
      check(first.ok && first.added === 1, 'Receive one packaged ONS correction');
      await updates.review(vault);
      const revised = await vault.openCase(id);
      check(revised && revised.events.length === 1, 'One event in case history');
      const offset = original.indexOf(paragraph.text) + paragraph.text.indexOf(paragraph.mark);
      const row = (revised.evaluation.result as DraftView).rows.find((item) => item.start === offset);
      check(row?.offer?.claimId === 'ons-tus-2024/staff-management/supervisors', 'Show the supervisors evidence first');
      check((await vault.decideLink(id, revised.revision, row.useId, {
        choice: 'confirm', claimId: row.offer.claimId, evidenceVersionId: row.offer.evidenceVersionId,
      }, relinkFor(revised, row.useId))).ok, 'Confirm the supervisors evidence');
      const confirmed = await vault.openCase(id);
      check(confirmed, 'Read confirmed link');
      const change = (confirmed.evaluation.result as DraftView).effects.find((item) => item.useId === row.useId);
      const replacement = paragraph.replacement;
      check(replacement && change?.to === replacement, 'Propose 65%');
      const accepted = acceptChange(confirmed, change);
      check(accepted.ok && (await vault.saveText(id, confirmed.revision, accepted.change)).ok, 'Accept the correction');
      const expected = original.replace(paragraph.text, paragraph.text.replace(paragraph.mark, replacement));
      const saved = await vault.openCase(id);
      check(saved && textOf(saved.documents) === expected, 'Only the intended figure changed');
      const again = await updates.check();
      check(again.ok && again.added === 0 && await updates.review(vault) === 0, 'No repeated correction');
    } finally {
      await publicDb.close();
      await SQLite.deleteDatabaseAsync(publicFile);
    }
  } finally {
    await vault.close();
    await SQLite.deleteDatabaseAsync(file);
  }
}

export function Phase11Card() {
  const [lines, setLines] = useState<string[]>([]), [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    setLines([]);
    try {
      const examples = educationExamples();
      const r = examples.refund;
      check(r.status === 'conditional' && r.local.map(({ percent }) => percent).join('/') === '50/100'
        && r.national.join('/') === '80/90', 'Compare both refund schedules');
      check(examples.certificate.status === 'differs' && examples.cautionMoney.status === 'missing', 'Check certificates and caution money');
      check(examples.turnaround.status === 'differs' && examples.advanceFees.status === 'differs'
        && examples.prospectus.status === 'optional', 'Check turnaround, advance fees and prospectus purchase');
      check(examples.clocks.committee.date === '2027-01-04' && examples.clocks.appeal.date === '2027-01-02'
        && examples.clocks.ombudsperson.date === '2027-02-03', 'Keep the three grievance clocks separate');
      check(examples.unsupported.status === 'unsupported' && examples.pack.kind === 'unavailable', 'Withhold a verdict outside approved coverage');
      setLines([
        'Refund: DU 50% or 100%. UGC 80% or 90%. Applicability unresolved.',
        ...r.noticeRoles.map(({ id, role, date }) => `${id}: ${role.replaceAll('-', ' ')}${date ? `, cutoff ${date}` : ''}`),
        'Certificates: retention differs from the inspection clause. Caution money: no refund receipt.',
        'Turnaround: payment after the example target. Advance fees: demand exceeds the example clause. Prospectus: optional.',
        'Grievance clocks: committee target 4 January, appeal 2 January, Ombudsperson example 3 February.',
        'Unsupported document: no verdict. Education pack: disabled.',
      ]);
      await onsExercise();
      setLines((old) => [...old, 'ONS replay passed: one correction, only the supervisors figure changed to 65%.']);
    } catch (err) {
      setLines((old) => [...old, `Check failed: ${err instanceof Error ? err.message : 'unknown error'}`]);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card title="Phase 11 historical checks" tone="attention">
      <Body>Sample evidence and worked cases. The checks use a separate test database.</Body>
      <Button id="phase-11-run" label={busy ? 'Running historical checks' : 'Run Phase 11 checks'} disabled={busy} onPress={() => { void run(); }} />
      <Body id="phase-11-result">{lines.join('\n')}</Body>
    </Card>
  );
}
