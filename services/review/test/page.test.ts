import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { publicFolder } from '../src/index.ts';

const read = (name: string) => readFileSync(join(publicFolder, name), 'utf8');
test('the page loads nothing from other sites', () => {
  assert.match(read('index.html'), /<h1>Source review<\/h1>/);
  for (const f of ['index.html', 'review.js', 'review.css']) assert.doesNotMatch(read(f), /https?:|url\(|@import/, f);
});
test('words from a public page are never put in as HTML', () => { assert.doesNotMatch(read('review.js'), /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/); });
