/** The proof report a signed app exports, and the check made on the PC. */
import { backgroundStatus, voiceStatus, type Moment, type ProofStatus, type Trial, type VoiceEvidence } from './proof.ts';

export const REQUIRED_SUBTESTS = {
  database: ['cipher-present', 'marker-read-back', 'wrong-key-rejected', 'marker-not-in-files', 'scanner-works'],
  pdf: ['source-hash', 'not-blank', 'heading-matches', 'date-matches', 'page-matches', 'other-notice-rejected'],
  share: ['cold-share', 'warm-share', 'cancel-leaves-nothing'],
} as const;

export interface Subtest { ok: boolean; reason: string }
export type SubtestGroup = Record<string, Subtest>;

export interface ProofReport {
  schema: 1;
  runId: string;
  sessionCode: string | null;
  appId: string;
  buildId: string;
  versionCode: number;
  apkSha256: string;
  createdAt: string;
  now: Moment;
  subtests: { database: SubtestGroup; pdf: SubtestGroup; share: SubtestGroup };
  trials: Trial[];
  voice: VoiceEvidence;
}

/** Written on the PC before the app is installed. */
export interface InstallManifest {
  sessionCode: string;
  appId: string;
  buildId: string;
  versionCode: number;
  apkSha256: string;
  certSha256: string;
  installedAt: string;
}

export interface CheckOptions { usedRunIds: readonly string[]; expectedRunId?: string; allowMissingListener?: boolean }
export type ProofName = 'database' | 'pdf' | 'share' | 'background' | 'voice';
export interface ReportCheck { accepted: boolean; errors: string[]; status: Record<ProofName, ProofStatus>; notes: string[] }

const FIELDS = ['schema', 'runId', 'sessionCode', 'appId', 'buildId', 'versionCode', 'apkSha256', 'createdAt', 'now', 'subtests', 'trials', 'voice'];

export function subtestStatus(names: readonly string[], group: SubtestGroup): ProofStatus {
  if (names.some((n) => group[n]?.ok === false)) return 'blocked';
  return names.every((n) => group[n]?.ok === true) ? 'pass' : 'pending';
}

/** Statuses are worked out again here. The report's own opinion is never trusted. */
export function checkReport(r: ProofReport, m: InstallManifest, o: CheckOptions): ReportCheck {
  const errors: string[] = [], notes: string[] = [];
  const need = (good: boolean, message: string) => { if (!good) errors.push(message); };

  need(r.schema === 1, 'unknown report version');
  for (const key of Object.keys(r)) need(FIELDS.includes(key), `unexpected field ${key}`);
  need(r.sessionCode === m.sessionCode, 'session code does not match');
  need(!o.usedRunIds.includes(r.runId), 'report already used');
  need(o.expectedRunId === undefined || r.runId === o.expectedRunId, 'run ID is not the one on screen');
  need(r.appId === m.appId, 'different app');
  need(r.buildId === m.buildId, 'different build');
  need(r.versionCode === m.versionCode, 'different version');
  need(r.apkSha256 === m.apkSha256, 'different APK');

  const reasons = [...Object.values(r.subtests).flatMap((g) => Object.values(g).map((s) => s.reason)), ...r.trials.flatMap((x) => x.error ?? [])];
  need(reasons.every((x) => /^[a-z0-9-]{1,40}$/.test(x)), 'a reason is not a short code');

  const group = (name: keyof typeof REQUIRED_SUBTESTS): ProofStatus => {
    const names = REQUIRED_SUBTESTS[name], found = r.subtests[name];
    for (const n of names) {
      const s = found[n];
      if (!s) errors.push(`${name}: ${n} missing`);
      else if (!s.ok) errors.push(`${name}: ${n} failed (${s.reason})`);
    }
    return subtestStatus(names, found);
  };
  const background = backgroundStatus(r.trials, r.appId, r.now);
  for (const kind of background.outstanding) errors.push(`background: ${kind} outstanding`);
  need(background.status !== 'blocked', 'background: blocked');
  if (background.neededChangedSettings) notes.push('background passed only with changed phone settings');
  if (r.trials.some((t) => t.appId !== r.appId)) notes.push('trials from another app were ignored');

  const voice = voiceStatus(r.voice);
  if (voice.reason === 'listener-outstanding' && o.allowMissingListener) notes.push('voice: listener outstanding');
  else need(voice.status === 'pass' || voice.status === 'unavailable', `voice: ${voice.reason}`);

  const status = { database: group('database'), pdf: group('pdf'), share: group('share'), background: background.status, voice: voice.status };
  return { accepted: errors.length === 0, errors, status, notes };
}

export interface UserConfirmation { sawNoticeDate: boolean; voice: 'heard' | 'fallback-readable' | 'no'; said: 'passed' | null }

/** A valid report is only half of the sign-off. The other half is the user's own word. */
export function phaseGate(check: ReportCheck, user: UserConfirmation | null): 'blocked' | 'waiting-for-user' | 'signed-off' {
  if (!check.accepted) return 'blocked';
  const voiceOk = check.status.voice === 'unavailable' ? user?.voice === 'fallback-readable' : user?.voice === 'heard';
  return user?.said === 'passed' && user.sawNoticeDate && voiceOk ? 'signed-off' : 'waiting-for-user';
}
