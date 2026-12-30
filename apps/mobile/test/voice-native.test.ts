import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const vault = join(import.meta.dirname, '../modules/vault/android'), read = (p: string) => readFileSync(join(vault, p), 'utf8').replaceAll('\r\n', '\n');
test('the self-test build adds only the second speech app, switched off, and only that build has it', () => {
  const main = read('src/main/AndroidManifest.xml').trim(), selftest = read('src/selftest/AndroidManifest.xml');
  assert.ok(selftest.startsWith(main.slice(0, main.lastIndexOf('  </application>'))), 'the shared part is the same');
  for (const m of [main, selftest]) assert.match(m, /ReaderService" android:process=":reader" android:isolatedProcess="true" android:exported="false"/, 'papers are read apart from the network in every build');
  assert.match(selftest, /OtherSpeech" android:enabled="false"/);
  assert.match(read('build.gradle'), /if \(rootProject\.findProperty\('unfoldit\.variant'\) == 'selftest'\) \{[^}]*src\/selftest\/java[^}]*src\/selftest\/AndroidManifest\.xml[^}]*\}/);
});
test('private text reaches the speech app at one place only, after every check', () => {
  const v = read('src/main/java/com/unfoldit/vault/Voice.kt'), hand = v.slice(v.indexOf('private fun hand('), v.indexOf('private fun say('));
  assert.equal(v.match(/\.speak\(/g)?.length, 1);
  for (const check of ['audio.current(id)', '!alone()', '!same(a)', 'usable(it)', 'tts.voice?.name != a.voice']) assert.ok(hand.indexOf(check) >= 0 && hand.indexOf(check) < hand.indexOf('say(id'), check);
  assert.doesNotMatch(v, /Log\.|println/);
});
