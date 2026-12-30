/** The lines of each screen, with the app's own sentences, and the public script that comes with the app. */
import type { PageAsked, Recording, ScriptEntry, SpeechLanguage, Wording } from '@unfoldit/core';
import recordingsFile from '@unfoldit/fixtures/speech/recordings.json' with { type: 'json' };
import scriptFile from '@unfoldit/fixtures/speech/public-script.json' with { type: 'json' };
import type { PageRecord } from './case/example.ts';
import { sayDate, translate, type Key } from './i18n/index.ts';

export const SCRIPT = scriptFile.entries as readonly ScriptEntry[], RECORDINGS = recordingsFile.recordings as readonly Recording[];
export const wording = (language: SpeechLanguage): Wording => ({ language, t: (key, values) => translate(language, key as Key, values), date: (iso) => sayDate(language, iso) });
export const asked = (p: PageRecord): PageAsked => ({ source: p.id, version: p.digest, covered: p.covered, meanings: p.meanings });
