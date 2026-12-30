/** Only in the self-test app. Speaks made-up lines, so that the PC can watch what the speech app sends. No case text comes near it. */
import { useState } from 'react';
import vault, { type VoiceApproval, type VoiceFacts } from '../../modules/vault/src';
import { Body, Button, Card } from '../ui';

/** About as many lines as one long case, with the kinds of words a case has. */
const MADE_UP = {
  en: ['This is a made-up line for a voice test.', 'If you withdraw on third March twenty thirty, the made-up answer is forty percent or ninety percent.', 'Forty percent if the first date applies.', 'Ninety percent if the second date applies.', 'It is not known which date applies.', 'The made-up fee is twelve thousand three hundred rupees.', 'A made-up office can confirm this.', 'Nothing in this test belongs to a real person.', 'Seven of the eleven made-up rows agree.', 'The blue kettle stands beside the wooden boat.', 'Please check the list again on Monday.', 'This was the last made-up line.'],
  hi: ['यह आवाज़ की जाँच के लिए बनाई गई एक पंक्ति है।', 'अगर आप तीन मार्च दो हज़ार तीस को वापस लें, तो बनावटी जवाब चालीस प्रतिशत या नब्बे प्रतिशत है।', 'चालीस प्रतिशत, अगर पहली तारीख लागू होती है।', 'नब्बे प्रतिशत, अगर दूसरी तारीख लागू होती है।', 'यह पता नहीं है कि कौन सी तारीख लागू है।', 'बनावटी फ़ीस बारह हज़ार तीन सौ रुपये है।', 'एक बनावटी कार्यालय इसकी पुष्टि कर सकता है।', 'इस जाँच में किसी असली व्यक्ति की कोई बात नहीं है।', 'ग्यारह में से सात बनावटी पंक्तियाँ मेल खाती हैं।', 'नीली केतली लकड़ी की नाव के पास रखी है।', 'कृपया सोमवार को सूची फिर से देखें।', 'यह आख़िरी बनावटी पंक्ति थी।'],
} as const;
type L = keyof typeof MADE_UP;

const say = (text: string, voice: string, start = (t: string) => vault.voiceTrial(t, voice)) => new Promise<string>((done) => {
  const early: { id: number; type: string; reason?: string | null }[] = []; let id = 0;
  const over = (e: { type: string; reason?: string | null }) => { if (e.type === 'started') return; off.remove(); clearTimeout(timer); done(e.type === 'finished' ? 'finished' : `${e.type} ${e.reason ?? ''}`); };
  const off = vault.addListener('onSound', (e) => { if (!id) early.push(e); else if (e.id === id) over(e); });
  const timer = setTimeout(() => { off.remove(); done('timeout'); }, 40000);
  id = start(text);
  if (id <= 0) over({ type: 'failed', reason: 'refused' }); else early.filter((e) => e.id === id).forEach(over);
});
const pick = (f: VoiceFacts, l: L, network: boolean) => f.voices.filter((v) => v.language.startsWith(l) && v.network === network && (network || (v.installed && v.name.endsWith('-local')))).sort((a, b) => b.quality - a.quality || (a.name < b.name ? -1 : 1))[0];

export function VoiceTrial() {
  const [out, setOut] = useState('Not run');
  const run = (work: () => Promise<string>) => () => { setOut('Running'); work().then(setOut, (e: unknown) => setOut(`FAILED: ${e instanceof Error ? e.message : String(e)}`)); };
  const lines = (l: L, network: boolean, count: number) => run(async () => {
    const v = pick(await vault.voiceFacts(), l, network);
    if (!v) return `NO VOICE ${l} ${network ? 'online' : 'offline'}`;
    let good = 0, last = '';
    for (const text of MADE_UP[l].slice(0, count)) { last = await say(text, v.name); if (last === 'finished') good++; }
    return `DONE ${v.name} ${good} of ${count}${good === count ? '' : ` last: ${last}`}`;
  });
  /** The approval that this phone would have, so that only the thing under test can be the reason for a refusal. */
  const here = async (): Promise<VoiceApproval> => { const f = await vault.voiceFacts(), v = pick(f, 'en', false); if (!v) throw new Error('no offline voice'); return { language: 'en', voice: v.name, versionCode: f.versionCode, signer: f.signers.at(-1)!, phone: f.phone }; };
  const checked = (n: number, a: VoiceApproval) => say(MADE_UP.en[n]!, a.voice, (t) => vault.voiceChecked(t, a));
  const refuse = run(async () => {
    vault.voiceOther(false);
    const a = await here(), r: Record<string, unknown> = {}, ok = (k: string, got: string, want: string) => { r[k] = got.startsWith(want) ? 'ok' : `WRONG: ${got}`; };
    ok('works', await checked(0, a), 'finished');
    for (const [k, bad] of Object.entries({ version: { versionCode: a.versionCode - 1 }, signer: { signer: 'ab'.repeat(32) }, phone: { phone: `${a.phone}x` }, voice: { voice: 'en-in-x-none-local' }, language: { language: 'hi' } })) ok(k, await checked(1, { ...a, ...bad }), 'failed not-verified');
    const online = pick(await vault.voiceFacts(), 'en', true);
    if (online) ok('network voice', await checked(1, { ...a, voice: online.name }), 'failed not-verified');
    ok('works again', await checked(0, a), 'finished');
    const before = vault.voiceOtherHeard();
    vault.voiceOther(true); await new Promise((d) => setTimeout(d, 1500));
    ok('second app while connected', await checked(2, a), 'failed not-verified'); // was connected a moment ago
    ok('second app at the start', await checked(3, a), 'failed not-verified'); // now it would have to connect anew
    r['given to the second app'] = vault.voiceOtherHeard() === before ? 'ok' : 'WRONG';
    await vault.voiceOtherTalk(MADE_UP.en[4]); await new Promise((d) => setTimeout(d, 2500));
    r['control: it does count'] = vault.voiceOtherHeard() === before + 1 ? 'ok' : 'WRONG';
    vault.voiceOther(false); await new Promise((d) => setTimeout(d, 1500));
    ok('works when it is gone', await checked(0, a), 'finished');
    return `REFUSE ${Object.values(r).every((x) => x === 'ok') ? 'ok' : 'FAILED'} ${JSON.stringify(r)}`;
  });
  const hold = run(async () => { vault.voiceOther(false); const a = await here(), first = await checked(0, a); vault.voiceOther(true); return `HOLD ${first}`; });
  /** After the PC stopped the speech app: Android wants to connect again, and now there is a choice. */
  const held = run(async () => {
    const before = vault.voiceOtherHeard(), a = { ...(await vault.voiceFacts()) }, v = { language: 'en', voice: 'en-in-x-any-local', versionCode: a.versionCode, signer: a.signers.at(-1)!, phone: a.phone };
    const no = await checked(5, v), again = await checked(5, v), heard = vault.voiceOtherHeard() - before;
    vault.voiceOther(false); await new Promise((d) => setTimeout(d, 1500));
    const yes = await checked(0, await here());
    return `HELD ${no === 'failed not-verified' && again === no && heard === 0 && yes === 'finished' ? 'ok' : 'FAILED'} ${JSON.stringify({ no, again, heard, yes, apps: a.apps })}`;
  });
  return (
    <Card title="Self-test: phone voice" tone="attention">
      <Button id="voice-facts" label="Show the speech app and its voices" onPress={run(async () => `FACTS ${JSON.stringify(await vault.voiceFacts())}`)} />
      <Button id="voice-refuse" quiet label="Refuse another speech app" onPress={refuse} />
      <Button id="voice-hold" quiet label="Connect, then switch the second speech app on" onPress={hold} />
      <Button id="voice-held" quiet label="Look after the reconnect, then switch it off" onPress={held} />
      {(['en', 'hi'] as const).map((l) => <Button key={l} id={`voice-offline-${l}`} quiet label={`12 made-up lines, offline voice, ${l}`} onPress={lines(l, false, 12)} />)}
      {(['en', 'hi'] as const).map((l) => <Button key={l} id={`voice-online-${l}`} quiet label={`3 made-up lines, online voice, ${l}`} onPress={lines(l, true, 3)} />)}
      <Body id="voice-result">{out}</Body>
    </Card>
  );
}
