/** Acceptance logic for the Phase 0 proofs. Trial outcome, proof status and sign-off are three separate things. */

export type TrialOutcome = 'pending' | 'passed' | 'interrupted' | 'blocked';
export type ProofStatus = 'pass' | 'pending' | 'blocked' | 'unavailable';
export type TrialKind = 'background' | 'process-death' | 'force-stop';

/** Milliseconds on the phone's elapsed clock, with the boot it belongs to. */
export interface Moment { at: number; boot: number }

export interface Trial {
  workId: string;
  kind: TrialKind;
  appId: string;
  settings: 'default' | 'changed';
  queued: Moment;
  left?: Moment;
  started?: Moment;
  finished?: Moment;
  /** First time the app was opened again after leaving. Written once, never replaced. */
  firstReturn?: Moment;
  /** When the process that showed the screen again was started. */
  returnProcessStart?: Moment;
  queuedProcess: string;
  workerProcess?: string;
  error?: string;
}

export interface TrialResult { outcome: TrialOutcome; reason: string }

export const MIN_DELAY_MS = 30_000;
/** Our own test limit. Android does not promise any delivery time. */
export const OBSERVATION_LIMIT_MS = 15 * 60_000;

/** A process shown on screen this soon after it started was started by the opening. */
const OPENING_MS = 10_000;

export function evaluateTrial(t: Trial, now?: Moment): TrialResult {
  const result = (outcome: TrialOutcome, reason: string): TrialResult => ({ outcome, reason });
  const { queued, left, started, finished, returnProcessStart } = t;
  // Opening the app can also set off a waiting job, moments before the screen appears.
  // So when the opening started the process, the return counts from there.
  const byOpening = t.firstReturn && returnProcessStart && t.firstReturn.at - returnProcessStart.at < OPENING_MS;
  const firstReturn = byOpening ? returnProcessStart : t.firstReturn;

  const moments = [left, started, finished, t.firstReturn, returnProcessStart].filter((m) => m !== undefined);
  if (moments.some((m) => m.boot !== queued.boot)) return result('interrupted', 'restarted');
  if (!firstReturn && now && now.boot !== queued.boot) return result('interrupted', 'restarted');
  if (t.error) return result('blocked', 'worker-error');
  if (!left) return started ? result('interrupted', 'started-before-leaving') : result('pending', 'not-left-yet');
  if (left.at < queued.at) return result('interrupted', 'left-before-queueing');
  if (started && started.at <= left.at) return result('interrupted', 'started-before-leaving');

  if (firstReturn && !returnProcessStart) return result('blocked', 'return-process-unknown');

  const limit = left.at + OBSERVATION_LIMIT_MS;
  if (firstReturn && (!finished || finished.at >= firstReturn.at)) {
    return firstReturn.at >= limit ? result('blocked', 'limit-expired') : result('interrupted', finished && t.firstReturn && finished.at < t.firstReturn.at ? 'started-by-opening' : 'returned-early');
  }
  if (finished && finished.at > limit) return result('blocked', 'limit-expired');
  if (!finished) return now && now.at >= limit ? result('blocked', 'limit-expired') : result('pending', 'waiting-for-job');
  if (!started || started.at > finished.at) return result('blocked', 'start-not-recorded');
  if (started.at - queued.at < MIN_DELAY_MS) return result('blocked', 'started-too-soon');
  if (t.kind === 'process-death' && (!t.workerProcess || t.workerProcess === t.queuedProcess)) {
    return result('interrupted', 'process-survived');
  }
  if (!firstReturn) return result('pending', 'not-reopened-yet');
  return result('passed', 'ordered');
}

export interface BackgroundResult {
  status: ProofStatus;
  outstanding: TrialKind[];
  neededChangedSettings: boolean;
  history: ({ workId: string; kind: TrialKind } & TrialResult)[];
}

const REQUIRED: TrialKind[] = ['background', 'process-death'];

export function backgroundStatus(all: Trial[], appId: string, now?: Moment): BackgroundResult {
  const trials = all.filter((t) => t.appId === appId);
  const history = trials.map((t) => ({ workId: t.workId, kind: t.kind, ...evaluateTrial(t, now) }));
  const passes = (kind: TrialKind) => trials.filter((_, i) => history[i]?.kind === kind && history[i]?.outcome === 'passed');
  const outstanding = REQUIRED.filter((kind) => passes(kind).length === 0);
  const neededChangedSettings = REQUIRED.some((k) => passes(k).length > 0 && passes(k).every((t) => t.settings === 'changed'));
  const duplicated = new Set(trials.map((t) => t.workId)).size !== trials.length;
  const blocked = outstanding.some((kind) => history.findLast((h) => h.kind === kind)?.outcome === 'blocked');
  const status: ProofStatus = duplicated || blocked ? 'blocked' : outstanding.length > 0 ? 'pending' : 'pass';
  return { status, outstanding, neededChangedSettings, history };
}

export interface VoiceEvidence {
  localVoiceFound: boolean;
  airplaneMode: boolean;
  playback: 'not-run' | 'completed' | 'failed';
  fallbackReadable: boolean;
  /** Only a person can answer this. A finished playback event is not a listener. */
  listener: 'not-asked' | 'heard' | 'not-heard';
  language: string | null;
}

export function voiceStatus(v: VoiceEvidence): { status: ProofStatus; reason: string } {
  if (v.playback === 'failed') return { status: 'blocked', reason: 'playback-failed' };
  if (!v.fallbackReadable) return { status: 'blocked', reason: 'no-readable-fallback' };
  if (!v.localVoiceFound) return { status: 'unavailable', reason: 'no-local-voice' };
  if (v.playback === 'not-run') return { status: 'pending', reason: 'not-played' };
  if (!v.airplaneMode) return { status: 'pending', reason: 'not-in-airplane-mode' };
  if (v.listener === 'not-heard') return { status: 'blocked', reason: 'not-heard' };
  if (v.listener === 'not-asked') return { status: 'pending', reason: 'listener-outstanding' };
  return { status: 'pass', reason: 'heard' };
}
