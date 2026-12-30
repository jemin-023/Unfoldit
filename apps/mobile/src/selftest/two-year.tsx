/** The Two Year Test on the phone: two drafts that listen to a publisher of their own on the PC. Made-up or replayed, and only in the self-test app. */
import type { Vault } from '@unfoldit/store';
import { useState } from 'react';
import vault from '../../modules/vault/src';
import { newTextCase } from '../case/build';
import { session } from '../session';
import { Body, Button, Card } from '../ui';
import { setBackground, updates } from '../updates';
import { DRAFTS, TEST_BUNDLE, TEST_CASES } from './two-year-drafts';

updates.testBundle = TEST_BUNDLE;
const listen = (on: boolean, bundle: string) => { const c = vault.checks(); setBackground(on && c.on, c.unmeteredOnly, 'Updates available to check.', [bundle]); };

export async function startTest(v: Vault): Promise<string> {
  if ((await v.scenarios()).some((s) => s.id === TEST_CASES)) return 'It is running already';
  await v.createDemo({ id: TEST_CASES, bundle: TEST_BUNDLE, position: 0 }, Object.entries(DRAFTS).map(([id, text]) => newTextCase(`two-year-${id}`, 'text', 'check', `Two Year Test, draft ${id}`, 'Your text', text, undefined, [], TEST_CASES)));
  listen(true, TEST_BUNDLE);
  return 'Two drafts are saved. This phone now listens to the test publisher only.';
}
export async function clearTest(v: Vault): Promise<string> {
  await updates.clearTest(v, TEST_CASES); await vault.clearInbox(TEST_BUNDLE); vault.noteKept(TEST_BUNDLE, 0, '', []);
  listen(true, 'public-1');
  return 'Cleared. This phone listens to the public list again.';
}
/** Five waits. The first two are measured on the PC, by `worker status`. */
async function delays(v: Vault): Promise<string> {
  const db = await updates.db(), rows = await v.delays(), received = new Map((await db.all<{ key: string; at: string }>("SELECT bundle || '#' || event_id AS key, received_at AS at FROM feed_event")).map((r) => [r.key, r.at]));
  const gap = (a: string | null | undefined, b: string | null) => (a && b ? `${Math.round((Date.parse(b) - Date.parse(a)) / 1000)} s` : 'not yet');
  return [`General notices: ${vault.checks().announced}. Alerts in papers: ${rows.filter((r) => r.alertAt).length}.`, ...rows.map((r) => `${r.key.split('#')[1]}: here ${received.get(r.key)?.slice(0, 19) ?? '?'}, compared after ${gap(received.get(r.key), r.appliedAt)}, seen after ${gap(r.alertAt, r.seenAt)}`)].join('\n');
}

export function TwoYearCard() {
  const [said, say] = useState('Not run'), run = (f: (v: Vault) => Promise<string>) => () => { say('Running'); session.run(f).then(say, (e: unknown) => say(`FAILED: ${e instanceof Error ? e.message : String(e)}`)); };
  return (
    <Card title="Self-test: Two Year Test" tone="attention">
      <Button id="two-year-start" label="Start the Two Year Test" onPress={run(startTest)} />
      <Button id="two-year-clear" quiet label="Clear the Two Year Test" onPress={run(clearTest)} />
      <Button id="look-now" quiet label="Look in the background in 20 seconds" onPress={() => { vault.checkSoon(20); say('Leave the app now'); }} />
      <Button id="delays" quiet label="Show the waits" onPress={run(delays)} />
      <Body id="two-year-result">{said}</Body>
    </Card>
  );
}
