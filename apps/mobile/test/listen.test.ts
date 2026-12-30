import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Listener, type HeardLine, type Queue, type SoundEvent, type Way } from '../src/listen-core.ts';

/** Behaves like Audio.kt: one sound, a new ID on every start and stop, and a next line only straight after the last one. */
class Phone {
  id = 0; on: Way | null = null; front = true; heard: string[] = []; private: string[] = []; out: SoundEvent[] = []; to: Listener | null = null;
  play(after: number, way: Way, _speed: number): number { if (!this.front || (after !== 0 && after !== this.id)) return -1; this.on = way; return ++this.id; }
  silence() { this.stop('asked'); }
  stop(reason: string) { const old = this.id++; this.on = null; this.out.push({ id: old, type: 'stopped', reason }); }
  start() { if (this.on) { this.heard.push(this.on.kind === 'phone' ? this.on.text : this.on.file); this.out.push({ id: this.id, type: 'started' }); } }
  finish() { if (this.on) { this.on = null; this.out.push({ id: this.id, type: 'finished' }); } }
  /** JavaScript hears about things later, in order. */
  flush() { while (this.out.length) this.to!.event(this.out.shift()!); }
}
const rec = (id: string): HeardLine => ({ id, shown: id, language: 'en', way: { kind: 'recording', file: `${id}.mp3`, soundDigest: id } });
const voice = (id: string): HeardLine => ({ id, shown: id, language: 'en', way: { kind: 'phone', text: id, language: 'en' } });
const queue = (key: string, lines: HeardLine[], still: Queue['still'] = () => true): Queue => ({ key, lines, still });
function set(q = queue('a', [rec('a1'), voice('a2'), rec('a3')])) { const phone = new Phone(), l = new Listener(phone); phone.to = l; l.open(q); phone.flush(); return { phone, l }; }

test('nothing sounds by itself; a line is marked only once it is heard; then the next', () => {
  const { phone, l } = set();
  assert.deepEqual([l.state, phone.on, l.heard], ['ready', null, null]);
  l.play(); assert.deepEqual([l.state, l.heard], ['starting', null]);
  phone.start(); phone.flush(); assert.equal(l.heard, 'a1');
  phone.finish(); phone.flush(); assert.deepEqual([l.state, l.heard, l.line!.id], ['starting', null, 'a2']);
  phone.start(); phone.finish(); phone.flush(); phone.start(); phone.flush(); assert.equal(l.heard, 'a3');
  phone.finish(); phone.flush(); assert.deepEqual([l.state, phone.heard], ['ended', ['a1.mp3', 'a2', 'a3.mp3']]);
  l.play(); assert.equal(l.line!.id, 'a1');
});
for (const reason of ['locked', 'left', 'sound-taken', 'headphones']) for (const moment of ['starting', 'playing', 'between'] as const) test(`${reason} while ${moment}: silence, and nothing goes on by itself`, () => {
  const { phone, l } = set();
  l.play();
  if (moment !== 'starting') { phone.start(); phone.flush(); }
  if (moment === 'between') phone.finish(); // its message is still on the way when the stop comes
  phone.front = reason === 'headphones' || reason === 'sound-taken'; phone.stop(reason); phone.front = true;
  phone.flush(); phone.start(); phone.flush();
  assert.equal(phone.on, null); assert.equal(l.heard, null); assert.equal(l.state, 'stopped');
  l.play(); phone.start(); phone.flush(); assert.equal(l.state, 'playing'); // only after a press
});
test('late messages with an old ID are dropped', () => {
  const { phone, l } = set();
  l.play(); const old = phone.id; l.pause(); phone.out = [];
  for (const type of ['started', 'finished', 'failed', 'stopped'] as const) l.event({ id: old, type });
  assert.deepEqual([l.state, l.why, l.index, phone.on], ['stopped', 'pause', 0, null]);
});
test('from the clear to the covered page while the clear recording is being prepared', () => {
  const { phone, l } = set(queue('page@clear', [rec('clear')]));
  l.play(); const old = phone.id;
  l.open(queue('page@clear+cover', [rec('covered')]));
  phone.flush(); l.event({ id: old, type: 'started' }); l.event({ id: old, type: 'finished' });
  assert.deepEqual([l.state, l.heard, phone.on, phone.heard], ['ready', null, null, []]);
  l.next(); l.previous(); l.setSpeed(1.25); assert.equal(phone.on, null);
  l.play(); phone.start(); phone.flush(); assert.deepEqual(phone.heard, ['covered.mp3']);
});
test('fast tapping leaves exactly one sound', () => {
  const { phone, l } = set();
  l.play(); l.next(); l.next(); l.next(); l.previous(); l.play(); l.pause(); l.play(); phone.flush(); phone.start(); phone.flush();
  assert.deepEqual([phone.heard, l.heard], [['a2'], 'a2']);
});
test('before each line the source is asked again', () => {
  let ok = true; const { phone, l } = set(queue('a', [rec('a1'), rec('a2')], () => ok));
  l.play(); phone.start(); phone.flush(); ok = false; phone.finish(); phone.flush();
  assert.deepEqual([l.state, l.why, phone.on], ['stopped', 'changed', null]);
  l.play(); assert.equal(phone.on, null);
});
test('an update or a new version of the case stops it', () => {
  const { phone, l } = set(); l.play(); phone.start(); phone.flush();
  l.interrupt('changed'); assert.deepEqual([l.state, l.why, phone.on], ['stopped', 'changed', null]);
  l.play(); l.open(queue('case@2', [voice('b')])); assert.deepEqual([l.state, phone.on, l.line!.id], ['ready', null, 'b']);
  l.play(); l.close('another'); assert.ok(phone.on); l.close('case@2'); assert.equal(phone.on, null); assert.equal(l.queue, null);
});
test('lines that are only shown are passed over, and a queue without sound never starts', () => {
  const silent: HeardLine = { id: 's', shown: 's', language: 'en', way: 'not-spoken' };
  const { phone, l } = set(queue('a', [silent, rec('a1'), silent, rec('a2'), silent]));
  assert.equal(l.line!.id, 'a1'); l.play(); phone.start(); phone.finish(); phone.flush(); assert.equal(l.line!.id, 'a2'); assert.equal(l.canStep(1), false);
  const none = set(queue('b', [silent])); none.l.play(); assert.equal(none.phone.on, null);
});
test('a failure says so and does not try another voice', () => {
  const { phone, l } = set(); l.play(); l.event({ id: phone.id, type: 'failed', reason: 'digest' }); phone.flush();
  assert.deepEqual([l.state, phone.on, l.index], ['failed', null, 0]);
});
test('speed starts the line again only when it is being heard', () => {
  const { phone, l } = set(); l.setSpeed(1.25); assert.equal(phone.on, null); l.play(); phone.start(); phone.flush(); l.setSpeed(0.75); assert.equal(l.state, 'starting');
});
