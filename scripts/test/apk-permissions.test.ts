import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const file = join(import.meta.dirname, '../apk-permissions.ps1'), APP = 'com.unfoldit.app.selftest';
function problems(names: string[]): string[] {
  const list = names.map((n) => `'${n}'`).join(',');
  const out = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', `. '${file}'; Find-PermissionProblems -Permissions @(${list}) -AppId '${APP}'`], { encoding: 'utf8' });
  return out.split(/\r?\n/).filter(Boolean);
}
const valid = ['android.permission.INTERNET', 'android.permission.USE_BIOMETRIC', `${APP}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`];

test('a build that can lock passes', () => assert.deepEqual(problems(valid), []));
test('a build without the biometric permission is refused', () => assert.deepEqual(problems(valid.filter((p) => !p.endsWith('BIOMETRIC'))), ['missing permission android.permission.USE_BIOMETRIC']));
test('anything unexpected is still refused', () => assert.deepEqual(problems([...valid, 'android.permission.USE_FINGERPRINT', 'android.permission.CAMERA']), ['unexpected permission android.permission.USE_FINGERPRINT', 'unexpected permission android.permission.CAMERA']));
