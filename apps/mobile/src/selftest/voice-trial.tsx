/** Only in the self-test app. Speaks made-up lines, so that the PC can watch what the speech app sends. No case text comes near it. */
import { useState } from 'react';
import vault, { type VoiceFacts } from '../../modules/vault/src';
import { Body, Button, Card } from '../ui';

/** About as many lines as one long case, with the kinds of words a case has. */
const MADE_UP = {
  en: ['This is a made-up line for a voice test.', 'If you withdraw on third March twenty thirty, the made-up answer is forty percent or ninety percent.', 'Forty percent if the first date applies.', 'Ninety percent if the second date applies.', 'It is not known which date applies.', 'The made-up fee is twelve thousand three hundred rupees.', 'A made-up office can confirm this.', 'Nothing in this test belongs to a real person.', 'Seven of the eleven made-up rows agree.', 'The blue kettle stands beside the wooden boat.', 'Please check the list again on Monday.', 'This was the last made-up line.'],
  hi: ['यह आवाज़ की जाँच के लिए बनाई गई एक पंक्ति है।', 'अगर आप तीन मार्च दो हज़ार तीस को वापस लें, तो बनावटी जवाब चालीस प्रतिशत या नब्बे प्रतिशत है।', 'चालीस प्रतिशत, अगर पहली तारीख लागू होती है।', 'नब्बे प्रतिशत, अगर दूसरी तारीख लागू होती है।', 'यह पता नहीं है कि कौन सी तारीख लागू है।', 'बनावटी फ़ीस बारह हज़ार तीन सौ रुपये है।', 'एक बनावटी कार्यालय इसकी पुष्टि कर सकता है।', 'इस जाँच में किसी असली व्यक्ति की कोई बात नहीं है।', 'ग्यारह में से सात बनावटी पंक्तियाँ मेल खाती हैं।', 'नीली केतली लकड़ी की नाव के पास रखी है।', 'कृपया सोमवार को सूची फिर से देखें।', 'यह आख़िरी बनावटी पंक्ति थी।'],
} as const;
type L = keyof typeof MADE_UP;

const say = (text: string, voice: string) => new Promise<string>((done) => {
  const early: { id: number; type: string; reason?: string | null }[] = []; let id = 0;
  const over = (e: { type: string; reason?: string | null }) => { if (e.type === 'started') return; off.remove(); clearTimeout(timer); done(e.type === 'finished' ? 'finished' : `${e.type} ${e.reason ?? ''}`); };
  const off = vault.addListener('onSound', (e) => { if (!id) early.push(e); else if (e.id === id) over(e); });
  const timer = setTimeout(() => { off.remove(); done('timeout'); }, 40000);
  id = vault.voiceTrial(text, voice);
  if (id <= 0) over({ type: 'failed', reason: 'refused' }); else early.filter((e) => e.id === id).forEach(over);
});
const pick = (f: VoiceFacts, l: L, network: boolean) => f.voices.filter((v) => v.language.startsWith(l) && v.network === network && (network || v.installed)).sort((a, b) => b.quality - a.quality || (a.name < b.name ? -1 : 1))[0];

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
  const refuse = run(async () => {
    const v = pick(await vault.voiceFacts(), 'en', false);
    if (!v) return 'NO VOICE en offline';
    vault.voiceRestart(); vault.voiceRefuse(true);
    const no = await say(MADE_UP.en[0], v.name), g = vault.voiceGate();
    vault.voiceRefuse(false); vault.voiceRestart();
    const yes = await say(MADE_UP.en[0], v.name), after = vault.voiceGate();
    return `REFUSE ${no.startsWith('failed') && g.connected === null && g.refused.length > 0 && yes === 'finished' && after.connected === 'com.google.android.tts' ? 'ok' : 'FAILED'} ${JSON.stringify({ no, g, yes, after })}`;
  });
  return (
    <Card title="Self-test: phone voice" tone="attention">
      <Button id="voice-facts" label="Show the speech app and its voices" onPress={run(async () => `FACTS ${JSON.stringify(await vault.voiceFacts())}`)} />
      <Button id="voice-refuse" quiet label="Refuse another speech app" onPress={refuse} />
      <Button id="voice-hold" quiet label="Connect, then allow no speech app" onPress={run(async () => { await say(MADE_UP.en[0], pick(await vault.voiceFacts(), 'en', false)?.name ?? ''); const before = vault.voiceGate(); vault.voiceRefuse(true); return `HOLD ${JSON.stringify(before)}`; })} />
      <Button id="voice-held" quiet label="Look after the reconnect, then allow it again" onPress={run(async () => { const g = vault.voiceGate(), v = 'en-in-x-end-local', no = await say(MADE_UP.en[1], v), after = vault.voiceGate(); vault.voiceRefuse(false); vault.voiceRestart(); return `HELD ${JSON.stringify({ g, no, after })}`; })} />
      {(['en', 'hi'] as const).map((l) => <Button key={l} id={`voice-offline-${l}`} quiet label={`12 made-up lines, offline voice, ${l}`} onPress={lines(l, false, 12)} />)}
      {(['en', 'hi'] as const).map((l) => <Button key={l} id={`voice-online-${l}`} quiet label={`3 made-up lines, online voice, ${l}`} onPress={lines(l, true, 3)} />)}
      <Body id="voice-result">{out}</Body>
    </Card>
  );
}
