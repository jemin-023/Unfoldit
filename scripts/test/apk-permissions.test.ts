import assert from 'node:assert/strict';
import { test } from 'node:test';
import { permissionProblems } from '../apk-rules.ts';

const APP = 'com.unfoldit.app.selftest';
const problems = (names: string[]): string[] => permissionProblems(names, APP);
const valid = ['android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS', 'android.permission.USE_BIOMETRIC', `${APP}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`];

test('a build that can lock passes', () => assert.deepEqual(problems(valid), []));
test('a build without the biometric permission is refused', () => assert.deepEqual(problems(valid.filter((p) => !p.endsWith('BIOMETRIC'))), ['missing permission android.permission.USE_BIOMETRIC']));
test('anything unexpected is still refused', () => assert.deepEqual(problems([...valid, 'android.permission.USE_FINGERPRINT', 'android.permission.READ_CONTACTS']), ['unexpected permission android.permission.USE_FINGERPRINT', 'unexpected permission android.permission.READ_CONTACTS']));
