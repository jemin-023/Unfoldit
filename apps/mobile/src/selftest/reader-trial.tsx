/** Self-test app only: public and made-up pages through the real reader process, and what that process may not do. */
import { useState } from 'react';
import { readerCheck } from '../../modules/vault/src/capture';
import { Body, Button, Card } from '../ui';

const PAGES = ['probe', '2026-11-16_extension.pdf', '2026-11-27_extension.pdf', '2026-12-15_extension.pdf', 'hindi-notice.png', 'demo-notice.pdf'];

export function ReaderTrialCard() {
  const [said, setSaid] = useState('Not run');
  const run = async () => {
    const lines: string[] = [];
    for (const asset of PAGES) {
      setSaid([...lines, `${asset} …`].join('\n'));
      const r = JSON.parse(await readerCheck(asset)) as { error?: string; ms: number; pages?: { latin: { state: string; lines?: { text: string }[] }; devanagari: { state: string; lines?: { text: string }[] } }[]; reader?: Record<string, unknown> };
      if (r.error) lines.push(`${asset}: FAILED ${r.error}`);
      else if (r.reader) lines.push(`reader: socket ${String(r.reader['socket']).slice(0, 60)}; files ${String(r.reader['readMarker']).slice(0, 60)}`);
      else for (const p of r.pages ?? []) lines.push(`${asset}: ${r.ms} ms, latin ${p.latin.state} ${p.latin.lines?.length ?? 0}, hindi ${p.devanagari.state} ${p.devanagari.lines?.length ?? 0}`);
    }
    setSaid([...lines, 'READER CHECK DONE'].join('\n'));
  };
  return (
    <Card title="Self-test: reader">
      <Button id="reader-check" label="Read the test pages" onPress={() => { run().catch((e: unknown) => setSaid(`FAILED: ${String(e)}`)); }} />
      <Body id="reader-check-result">{said}</Body>
    </Card>
  );
}
