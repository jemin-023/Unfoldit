import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import type { Recording, ScriptEntry } from '../../packages/core/src/index.ts';
import { ListenStore, type Made } from '../listen-store.ts';

const real = join(import.meta.dirname, '../../packages/fixtures/speech');
function world() {
  const root = mkdtempSync(join(tmpdir(), 'listen-')), made = join(root, 'made'), speech = join(root, 'speech');
  mkdirSync(made); mkdirSync(join(speech, 'audio'), { recursive: true }); cpSync(join(real, 'public-script.json'), join(speech, 'public-script.json'));
  const store = new ListenStore(made, speech), list: Record<string, Made> = {};
  const add = (entry: string, language: 'en' | 'hi', text: string, speaker: string, bytes: string) => { const sound = createHash('sha256').update(bytes).digest('hex'), file = `${sound.slice(0, 32)}.mp3`; writeFileSync(join(made, file), bytes); list[bytes] = { file, sound, entry, language, text, speaker, model: 'm', pace: 1 }; writeFileSync(join(made, 'made.json'), JSON.stringify(list)); return sound; };
  return { root, made, speech, store, add, saved: () => (JSON.parse(readFileSync(join(speech, 'recordings.json'), 'utf8')) as { recordings: Recording[] }).recordings };
}
test('one approval is for one entry, one text and one sound', () => {
  const w = world();
  try {
    const e = w.store.entries(), one = e.find((x) => x.id === 'du-2026-11-16.1.en') as ScriptEntry, twin = e.find((x) => x.id === 'du-2026-11-27.1.en') as ScriptEntry;
    assert.equal(w.store.chooseVoice('en', 'v'), false); // nothing to choose from yet
    w.add('sample.v.x', 'en', 'x', 'v', 's1'); w.add('sample.w.x', 'en', 'x', 'w', 's2');
    assert.ok(w.store.chooseVoice('en', 'v')); assert.equal(w.store.chooseVoice('hi', 'v'), false);
    const sound = w.add(one.id, 'en', one.spoken, 'v', 'sound one'), line = () => w.store.view().lines.find((l) => l.id === one.id)!;
    assert.equal(line().state, 'open');
    assert.equal(w.store.mark(one.id, 'other', sound, 'approved', 'd'), false); assert.equal(w.store.mark(one.id, one.scriptDigest, 'other', 'approved', 'd'), false);
    assert.equal(existsSync(join(w.speech, 'recordings.json')), false);
    assert.ok(w.store.mark(one.id, one.scriptDigest, sound, 'approved', '2026-12-30'));
    assert.deepEqual(w.saved(), [{ id: one.id, scriptDigest: one.scriptDigest, file: `${sound.slice(0, 32)}.mp3`, soundDigest: sound, approvedOn: '2026-12-30', model: 'm', speaker: 'v', pace: 1 }]);
    // The same words elsewhere share the file, and still wait for their own approval.
    const other = w.store.view().lines.find((l) => l.id === twin.id)!; assert.deepEqual([other.sound!.digest, other.state], [sound, 'open']);
    assert.ok(w.store.mark(twin.id, twin.scriptDigest, sound, 'approved', 'd')); assert.ok(w.store.mark(one.id, one.scriptDigest, sound, 'wrong', 'd'));
    assert.deepEqual(w.saved().map((r) => r.id), [twin.id]); assert.equal(readdirSync(join(w.speech, 'audio')).length, 1); assert.equal(line().state, 'wrong');
    // A sample in the chosen voice that says exactly these words is the same sound, so it was not bought again.
    const nine = e.find((x) => x.id === 'du-2026-11-16.9.en')!, s = w.add('sample.v.nine', 'en', nine.spoken, 'v', 's9'); assert.equal(w.store.view().lines.find((l) => l.id === nine.id)!.sound!.digest, s);
    // A new sound for the same words is a new question.
    const next = w.add(one.id, 'en', one.spoken, 'v', 'sound two'); assert.equal(line().state, 'open'); assert.equal(w.store.view().lines.find((l) => l.id === twin.id)!.state, 'open');
    assert.ok(w.store.mark(twin.id, twin.scriptDigest, next, 'approved', 'd')); assert.deepEqual(readdirSync(join(w.speech, 'audio')), [`${next.slice(0, 32)}.mp3`]);
    writeFileSync(join(w.made, `${next.slice(0, 32)}.mp3`), 'changed'); assert.notEqual(line().sound?.digest, next);
  } finally { rmSync(w.root, { recursive: true, force: true }); }
});
test('what ships is approved, exact, and nothing else', () => {
  const { recordings } = JSON.parse(readFileSync(join(real, 'recordings.json'), 'utf8')) as { recordings: Recording[] }, entries = new ListenStore('-', real).entries();
  assert.equal(new Set(recordings.map((r) => r.id)).size, recordings.length);
  for (const r of recordings) { const e = entries.find((x) => x.id === r.id); assert.equal(e?.scriptDigest, r.scriptDigest, r.id); assert.equal(createHash('sha256').update(readFileSync(join(real, 'audio', r.file))).digest('hex'), r.soundDigest, r.id); }
  const files = existsSync(join(real, 'audio')) ? readdirSync(join(real, 'audio')).filter((f) => f.endsWith('.mp3')) : [];
  assert.deepEqual(files.sort(), [...new Set(recordings.map((r) => r.file))].sort());
});
test('the page only plays: it has no way to the maker or to Sarvam', () => {
  for (const f of ['listen.mjs', 'listen.html', 'listen-store.ts']) assert.doesNotMatch(readFileSync(join(import.meta.dirname, '..', f), 'utf8'), /child_process|sarvam|make-recordings|api-subscription|https:/i, f);
});
