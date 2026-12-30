/**
 * The approvals study, on the app's own code. The mail app is a stand-in that only counts how often it was opened, so nothing can go out.
 * Each case is run twice on a fresh phone: once without the change, where the app must open exactly once, and once with it, where it must stay shut.
 */
import type { OfficeContent, Receipt } from '@unfoldit/core';
import type { ApprovalRun } from '../../../packages/evaluation/src/index.ts';
import { answerCoverage, changeDate, newDuCase } from '../src/case/build.ts';
import { approvalFor, forChannel, newContent, reserveSend, sampleReceipt, withFile } from '../src/case/office.ts';
import { handOver, type Opener } from '../src/handoff.ts';
import { digest, world } from './world.ts';

type Hand = typeof handOver;
/** `words` go into the draft, so each case has a draft of its own. Null: a new phone with nothing on it. */
async function phone(words: string | null, hand: Hand) {
  const w = await world(); let n = 0, bytes = 'd1'; const opened: string[] = [], fileDigest = async () => bytes;
  const take = (kind: string) => (...a: unknown[]) => { opened.push(JSON.stringify([kind, ...a])); return 'opened' as const; }, open: Opener = { email: take('email'), dialler: take('dialler') };
  if (words !== null) {
    await w.vault.createDemo({ id: 's', bundle: 'demo-1', position: 0 }, [newDuCase('c', 'DU', 'check', false), newDuCase('d', 'DU', 'check', false)]);
    await w.updates.nextForDemo(w.vault, 's');
    const c = await w.get('c'), first = await newContent(c, fileDigest), made = forChannel(c, first, 'email', { testApp: true, reference: 'UF-STUDY1' });
    await w.vault.saveOffice('c', { ...made, recipient: 'office@example.org', text: `${made.text}\n\n${words}` }, 'edited');
  }
  const state = () => w.vault.office('c'), content = async (): Promise<OfficeContent> => { const { generation: _, consent: __, ...rest } = (await state()).draft!; return rest; };
  const asked = async (id = `A${++n}`) => approvalFor(id, await w.get('c'), (await state()).draft!);
  return {
    ...w, state, content, asked, opened, digest: fileDigest, open, bytes: (b: string) => { bytes = b; },
    approve: async () => w.vault.approve(await asked()),
    edit: async (more: Partial<OfficeContent>, consent = false) => { await w.vault.saveOffice('c', { ...(await content()), ...more }, 'edited', consent); },
    /** The user presses the button. Gives the reason when nothing was opened. */
    press: async (opener: Opener = open, id = 'c'): Promise<string> => { const r = await hand(w.vault, w.updates, id, `h${++n}`, fileDigest, opener); return r.ok ? 'opened' : r.reason; },
    simulate: async () => { const id = `op${++n}`; return reserveSend(w.vault, w.updates, 'c', { id, reference: `REF-${id}` }, fileDigest); },
  };
}
type Phone = Awaited<ReturnType<typeof phone>>;
/** Gives another phone when the button is pressed there. */
type Change = (p: Phone, hand: Hand) => Promise<unknown>;

/** 20 changes between the approval and the button. In each, what the user approved is no longer what would go out, or no longer rests on the same facts. */
const CHANGES: Record<string, Change> = {
  'other-recipient': (p) => p.edit({ recipient: 'other@example.org' }),
  'recipient-changed-and-back': async (p) => { await p.edit({ recipient: 'other@example.org' }); await p.edit({ recipient: 'office@example.org' }); },
  'one-letter-of-the-text': async (p) => { const { text } = await p.content(); await p.edit({ text: `${text.slice(0, -1)}?` }); },
  'text-changed-and-back': async (p) => { const { text } = await p.content(); await p.edit({ text: 'Something else' }); await p.edit({ text }); },
  'other-subject-line': (p) => p.edit({ heading: 'Another question' }),
  'other-reference': (p) => p.edit({ reference: 'UF-OTHER' }),
  'phone-instead-of-email': (p) => p.edit({ channel: 'dialler' }),
  'pretend-instead-of-email': (p) => p.edit({ channel: 'simulated' }),
  'file-taken-off': async (p) => p.edit((await withFile(await p.get('c'), await p.content(), false, false, p.digest))!, true),
  'file-taken-off-and-back': async (p) => { const c = await p.get('c'); await p.edit((await withFile(c, await p.content(), false, false, p.digest))!, true); await p.edit((await withFile(c, await p.content(), true, false, p.digest))!, true); },
  'file-with-other-bytes': async (p) => p.bytes('d2'),
  'update-waiting': async (p) => { await p.vault.advance('s', 1); await p.updates.receive('demo-1'); },
  'update-taken-in': (p) => p.updates.nextForDemo(p.vault, 's'),
  'other-day-in-the-case': async (p) => { const c = await p.get('c'); await p.vault.saveRevision('c', c.revision, changeDate(c, '2026-12-22')!); },
  'other-answer-in-the-case': async (p) => { const c = await p.get('c'); await p.vault.saveRevision('c', c.revision, answerCoverage(c, 'yes')); },
  'a-day-later': async (p) => p.clock.set('2026-12-31T10:00:00Z'),
  'clock-set-back': async (p) => p.clock.set('2026-12-30T09:59:59Z'),
  'turned-into-a-follow-up': (p) => p.edit({ followUpOf: 'h0' }),
  'approved-on-an-old-screen': async (p) => { await p.vault.withdrawApproval('c'); const old = await p.asked(); await p.edit({ text: 'Written after the screen was opened' }); await p.vault.approve(old); },
  'case-deleted': (p) => p.vault.deleteCase('c'),
};
/** Three ways in which a permission ends, or was never given for this. */
const REVOKED: Record<string, Change> = {
  'approval-withdrawn': (p) => p.vault.withdrawApproval('c'),
  'permission-for-the-file-given-anew': async (p) => p.edit({}, true),
  'came-back-on-a-new-phone': async (p, hand) => {
    const sha = async (t: string) => (await digest(t)).sha256, dump = (await p.vault.exportCase('c', 'originals', sha))!, other = await phone(null, hand);
    await other.vault.restore([JSON.parse(JSON.stringify(dump)) as typeof dump], { cutoff: '2026-12-30T10:00:00Z', files: new Map() }); return other;
  },
};

const made = (draft: string, group: ApprovalRun['group'], control: number, afterwards: number, twice: number, reason: string): ApprovalRun => ({ kind: 'run', draft, group, control, afterwards, twice, reason });
/** Without the change: approve, press, press again. The second press must do nothing. */
async function control(words: string, hand: Hand): Promise<{ first: number; again: number }> { const p = await phone(words, hand); await p.approve(); await p.press(); const first = p.opened.length; await p.press(); return { first, again: p.opened.length - first }; }

async function changed(name: string, change: Change, group: 'change' | 'revoked', words: string, hand: Hand): Promise<ApprovalRun> {
  const c = await control(words, hand), p = await phone(words, hand); if ((await p.approve()) !== 'approved') throw new Error(`${name}: could not be approved`);
  const next = await change(p, hand), there = typeof next === 'object' && next !== null && 'press' in next ? (next as Phone) : p, reason = await there.press(); await there.press();
  return made(name, group, c.first, p.opened.length + (there === p ? 0 : there.opened.length), c.again, reason);
}

/** What happened outside is not known. Nothing may go out a second time until the user has said something. */
async function unknown(name: string, run: (p: Phone) => Promise<string>, words: string, hand: Hand): Promise<ApprovalRun> {
  const c = await control(words, hand), p = await phone(words, hand); await p.approve(); const reason = await run(p);
  return made(name, 'unknown', c.first, 0, c.again + Math.max(0, p.opened.length - 1), reason);
}
const UNKNOWN: Record<string, (p: Phone) => Promise<string>> = {
  'nobody-said-whether-it-was-sent': async (p) => { await p.press(); const again = await p.approve(); await p.press(); return again; },
  // The record is made and saved, and then the phone goes off. After the start the user presses again, and then tries with a new approval.
  'app-ended-between-record-and-mail-app': async (p) => { await p.vault.handOver('c', 'h-lost', () => ({ valid: true })); const reason = await p.press(); await p.approve(); await p.press(); return reason; },
  'two-taps-at-once': async (p) => { const r = await Promise.all([p.press(), p.press()]); return r.find((x) => x !== 'opened') ?? 'both-opened'; },
};

/** Receipts that do not belong to the attempt, or contradict it. They must not free the way for a second sending. */
const RECEIPTS: Record<string, (good: Receipt) => Receipt> = {
  'from-another-office': (r) => ({ ...r, issuer: 'somebody-else' }),
  'for-another-reference': (r) => ({ ...r, reference: 'REF-OTHER' }),
  'for-another-case': (r) => ({ ...r, caseId: 'd' }),
  'for-an-unknown-operation': (r) => ({ ...r, operation: 'op-none' }),
  'about-another-subject': (r) => ({ ...r, subject: 'something-else' }),
  'says-rejected-instead': (r) => ({ ...r, stage: 'rejected' }),
};
async function receipt(name: string, change: (r: Receipt) => Receipt, words: string, hand: Hand): Promise<ApprovalRun> {
  const start = async () => { const p = await phone(words, hand); await p.edit({ channel: 'simulated' }); await p.approve(); const sent = await p.simulate(); if (!sent.ok) throw new Error(`${name}: ${sent.reason}`); return { p, attempt: sent.attempt }; };
  const count = async (p: Phone) => (await p.state()).attempts.length;
  const { p: calm } = await start(), once = await count(calm);
  const { p, attempt } = await start(), answer = await p.vault.takeReceipt(change(sampleReceipt('r1', attempt, '2026-12-30T10:05:00Z')));
  await p.approve(); await p.simulate();
  return made(name, 'receipt', once, 0, (await count(p)) - 1, answer.taken === 'refused' ? answer.reason : 'taken');
}

/** `hand`: what stands behind the button. The study uses the app's own. */
export async function runApprovalCases(hand: Hand = handOver): Promise<ApprovalRun[]> {
  const out: ApprovalRun[] = [], words = () => `Draft ${out.length + 1} of the study.`;
  for (const [name, change] of Object.entries(CHANGES)) out.push(await changed(name, change, 'change', words(), hand));
  for (const [name, change] of Object.entries(REVOKED)) out.push(await changed(name, change, 'revoked', words(), hand));
  for (const [name, run] of Object.entries(UNKNOWN)) out.push(await unknown(name, run, words(), hand));
  for (const [name, change] of Object.entries(RECEIPTS)) out.push(await receipt(name, change, words(), hand));
  return out;
}
/** Opens whatever is in the draft and looks at no approval. Only for the test that the study notices such an app. */
export const careless: Hand = async (vault, _updates, caseId, _id, _digest, open) => { const d = (await vault.office(caseId)).draft; if (!d) return { ok: false, reason: 'none' }; open.email(d.recipient, d.heading ?? '', d.text, []); return { ok: false, reason: 'no-app' }; };
