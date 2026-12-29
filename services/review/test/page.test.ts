import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { publicFolder } from '../src/index.ts';

test('the placeholder loads nothing from other sites and has no input', () => {
  const html = readFileSync(join(publicFolder, 'index.html'), 'utf8');
  assert.match(html, /<h1>Source review<\/h1>/);
  assert.doesNotMatch(html, /https?:|<script|<form|<input/);
});
