/** Gives an approved draft to the user's own email or dialler app. Nothing here sends: the user presses send there. */
import { checkApproval, type Ended, type Handoff } from '@unfoldit/core';
import type { OfficeState, Vault } from '@unfoldit/store';
import { actionOf, fileNow, type FileDigest } from './case/office.ts';
import type { Updates } from './updates-core.ts';

export interface Opener {
  /** `assets`: the public notices to attach, by ID. */
  email: (to: string, subject: string, body: string, assets: string[]) => 'opened' | 'no-app';
  dialler: (number: string) => 'opened' | 'no-app';
}
export type HandOver = { ok: true; handoff: Handoff } | { ok: false; reason: Ended | 'none' | 'no-app' };

/** Updates that wait are taken in first. Then the check and the record are one save, and only then is the other app opened. */
export function handOver(vault: Vault, updates: Updates, caseId: string, id: string, digest: FileDigest, open: Opener): Promise<HandOver> {
  return updates.afterWaiting(vault, caseId, async (): Promise<HandOver> => {
    const files = (await vault.office(caseId)).draft?.attachments.length ? [await fileNow(digest)] : [];
    let approved: NonNullable<OfficeState['draft']> | null = null;
    const r = await vault.handOver(caseId, id, ({ office, handoffs, revision, evidence, time }) => {
      approved = office.draft!;
      return checkApproval(office.approval!, { case: { id: caseId, revision }, action: actionOf(office.draft!), draft: office.draft!, attachments: files, evidence, consent: office.draft!.consent, attempts: office.attempts, handoffs, time });
    });
    if (!r.ok) return r;
    const d = approved! as NonNullable<OfficeState['draft']>;
    let opened: 'opened' | 'no-app';
    try { opened = r.handoff.channel === 'email' ? open.email(d.recipient, d.heading ?? '', d.text, d.attachments.map((a) => a.id)) : open.dialler(d.recipient); } catch (e) { console.warn(`no app opened: ${e instanceof Error ? e.name : 'error'}`); opened = 'no-app'; }
    if (opened === 'opened') return r;
    await vault.neverLeft(caseId, id);
    return { ok: false, reason: 'no-app' };
  });
}
