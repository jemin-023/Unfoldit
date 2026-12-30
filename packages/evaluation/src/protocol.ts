/** The locked definitions, read from protocol/studies.json. Nothing here may be changed after the first result of a study. */
import data from '../protocol/studies.json' with { type: 'json' };

export type StudyId = keyof typeof data.studies;
/** `least` and `most` are counts, `leastPercent` is a share. The gate of the whole case has its own units, see `gate` in score.ts. */
export interface Bar { id: string; text: string; least?: number; most?: number; leastPercent?: number }
export interface Study { title: string; asks: string; size: Readonly<Record<string, unknown>>; bars: readonly Bar[]; noBar?: string; stops: readonly string[]; needs: readonly string[] }

export const PROTOCOL = data;
export const STUDIES = data.studies as unknown as Readonly<Record<StudyId, Study>>;
export const STUDY_IDS = Object.keys(data.studies) as StudyId[];
export const isStudy = (x: string): x is StudyId => Object.hasOwn(data.studies, x);
export function barOf(study: StudyId, id: string): Bar {
  const b = STUDIES[study].bars.find((x) => x.id === id);
  if (!b) throw new RangeError(`${study} has no bar "${id}"`);
  return b;
}
