/**
 * What is known after a draft was given to the user's own email or dialler app. UnfoldIt cannot see whether it was sent,
 * so "handed off", "you say you sent it" and "a reply you added" stay different things. None of them is the office's word.
 */
import type { OfficeAction } from './approval.ts';

export interface Handoff {
  id: string; approvalId: string; caseId: string; subject: string; action: OfficeAction; channel: 'email' | 'dialler'; reference: string;
  /** The versions of the papers it rested on. */
  evidence: Readonly<Record<string, string>>;
  createdAt: string; userSaid: 'sent' | 'not-sent' | null;
}
export type ReplyLabel = 'answered' | 'partial' | 'evasive' | 'unrelated' | 'returned' | 'rejected';
export const REPLY_LABELS: readonly ReplyLabel[] = ['answered', 'partial', 'evasive', 'unrelated', 'returned', 'rejected'];
/** `about`: the handoff it answers. */
export interface Reply { id: string; caseId: string; about: string; text: string; label: ReplyLabel; addedAt: string }

export function stateOf(h: Handoff, replies: readonly Reply[]): 'handed-off' | 'sent' | 'not-sent' | 'replied' {
  return replies.some((r) => r.about === h.id) ? 'replied' : h.userSaid ?? 'handed-off';
}
const sorted = (m: Readonly<Record<string, string>>) => JSON.stringify(Object.entries(m).sort(([a], [b]) => (a < b ? -1 : 1)));
/** The copy that left the app cannot be taken back. This says that something under it has changed since. */
export const isStale = (h: Handoff, evidenceNow: Readonly<Record<string, string>>): boolean => h.userSaid !== 'not-sent' && sorted(h.evidence) !== sorted(evidenceNow);

const RULES: readonly [ReplyLabel, RegExp][] = [
  ['unrelated', /automatic reply|out of office|unsubscribe|स्वतः उत्तर/i],
  ['rejected', /\breject|\bdeclin|not accepted|अस्वीकार/i],
  ['returned', /\breturned\b|incomplete|re-?submit|वापस|अधूरा/i],
  ['evasive', /look into|in due course|will (be )?(inform|notif|publish|get back)|under consideration|विचाराधीन|शीघ्र ही/i],
];
const ABOUT = /departments?|\blist\b|विभाग|सूची/i, GIVEN = /below|attached|enclosed|following|https?:\/\/|नीचे|संलग्न/i;
/** From plain words only. The user decides; with nothing to go by there is no suggestion. */
export function suggestLabel(text: string): ReplyLabel | null {
  return RULES.find(([, words]) => words.test(text))?.[0] ?? (ABOUT.test(text) ? (GIVEN.test(text) ? 'answered' : 'partial') : null);
}

export interface Contact { kind: 'email' | 'phone'; value: string; line: number; quote: string }
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
/** Printed numbers often carry a long dash, U+2013. */
const PHONE = /(?<![\w.-])(?:(?:\+91[\s–-]?)?[6-9]\d{4}[\s–-]?\d{5}|0\d{2,4}[\s–-]\d{6,8})(?![\w–-])/g;
/** Addresses and numbers that a line of a paper prints. Nothing is guessed or completed. */
export function contactsIn(lines: readonly { line: number; text: string | null }[]): Contact[] {
  const seen = new Map<string, Contact>();
  for (const { line, text } of lines) {
    if (!text) continue;
    for (const [kind, pattern] of [['email', EMAIL], ['phone', PHONE]] as const) for (const [printed] of text.matchAll(pattern)) { const value = printed.replace(/–/g, '-'); if (!seen.has(value)) seen.set(value, { kind, value, line, quote: text }); }
  }
  return [...seen.values()];
}
