/** Phase 5 Task 1: the reading trial. Self-test app only, made-up and public pages only. Throwaway: it goes when the real reader is built. */
import { useState } from 'react';
import capture from '../../modules/vault/src/capture';
import { Body, Button, Card } from '../ui';

const OPS: { id: string; label: string; op: string; arg: object }[] = [
  { id: 'rt-init', label: 'Start the reader and the text engine', op: 'init', arg: {} },
  { id: 'rt-probe', label: 'Controls: process, network, files, keys', op: 'probe', arg: {} },
  { id: 'rt-du-1215', label: 'Read the 15 December notice', op: 'notice', arg: { asset: '2026-12-15_extension.pdf', log: true } },
  { id: 'rt-du-1116', label: 'Read the 16 November notice', op: 'notice', arg: { asset: '2026-11-16_extension.pdf', log: true } },
  { id: 'rt-du-1127', label: 'Read the 27 November notice', op: 'notice', arg: { asset: '2026-11-27_extension.pdf', log: true } },
  { id: 'rt-hindi', label: 'Read the made-up Hindi page', op: 'read', arg: { asset: 'hindi-notice.png', log: true } },
  { id: 'rt-hindi-pdf', label: 'Read the made-up Hindi page (PDF)', op: 'read', arg: { asset: 'hindi-notice.pdf', log: true } },
  { id: 'rt-pdf25', label: 'A 25 MB PDF from memory', op: 'pdf25', arg: {} },
  { id: 'rt-memory', label: 'Memory: 12 pages, tall page, huge photos', op: 'memory', arg: {} },
  { id: 'rt-runs', label: '20 readings in a row', op: 'runs', arg: { n: 20 } },
  { id: 'rt-fail', label: 'One reading that fails', op: 'fail', arg: {} },
  { id: 'rt-camera', label: 'One picture into memory', op: 'camera', arg: {} },
  { id: 'rt-tree', label: 'List the app’s own files', op: 'tree', arg: {} },
  { id: 'rt-close', label: 'Stop the reader process', op: 'close', arg: {} },
];

export function ReaderTrialCard() {
  const [out, setOut] = useState('Not run');
  const go = (op: string, arg: object) => () => {
    arg = { ...arg, log: true };
    setOut(`Running ${op}`);
    capture.trial(op, JSON.stringify(arg)).then(
      // The screen shows the start of the answer. The full text is in the log under the tag UnfoldItTrial.
      (text) => setOut(`DONE ${op} ${(text.length > 1500 ? `${text.slice(0, 1500)} …(${text.length} chars)` : text).replaceAll('"', "'")}`),
      (e: unknown) => setOut(`FAILED ${op}: ${e instanceof Error ? e.message : String(e)}`),
    );
  };
  return (
    <Card title="Self-test: reading trial" tone="attention">
      <Body>Made-up and public pages only. Answers are JSON.</Body>
      {OPS.map((o) => <Button key={o.id} id={o.id} quiet label={o.label} onPress={go(o.op, o.arg)} />)}
      <Body id="rt-result">{out}</Body>
    </Card>
  );
}
