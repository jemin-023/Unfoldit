/** Keeps test results between openings, so a first run is not lost. Results only, no private data. */
import type { SubtestGroup, VoiceEvidence } from '@unfoldit/core';
import * as SecureStore from 'expo-secure-store';

interface Results { database: SubtestGroup; pdf: SubtestGroup; voice: VoiceEvidence | null; settings: 'default' | 'changed' }
const KEY = 'phase0-results';
const EMPTY: Results = { database: {}, pdf: {}, voice: null, settings: 'default' };

export function loadResults(): Results {
  const text = SecureStore.getItem(KEY);
  return text ? { ...EMPTY, ...(JSON.parse(text) as Partial<Results>) } : EMPTY;
}
export const saveResults = (r: Results) => SecureStore.setItem(KEY, JSON.stringify(r));
