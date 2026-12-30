/** Raw OCR output from the reader process and the fused page that every later reading step works on. */

/** left, top, width, height, as parts of the upright original, 0 to 1. A crop or turn never changes it. */
export type PageBox = readonly [number, number, number, number];
export interface PageTransform { turn: 0 | 90 | 180 | 270; corners: readonly (readonly [number, number])[] | null }
export type Engine = 'latin' | 'devanagari';
export interface RawWord { text: string; box: PageBox; confidence: number | null }
export interface RawLine { text: string; box: PageBox; angle: number; words: RawWord[] }
export type Reading = { state: 'done'; lines: RawLine[] } | { state: 'failed' | 'too-much-text' };
export type HiddenText =
  | { state: 'none' }
  | { state: 'not-available' }
  | { state: 'found'; text: string; spans: { text: string; box: PageBox }[] | null };
export interface PageMeasures {
  sharpness: number;
  glare: number;
  dark: number;
  textHeight: number | null;
  tiles: { columns: number; rows: number; light: number[]; ink: number[] };
}
export interface RawPage {
  pageId: string;            // random, lasts as long as the page, whatever its position
  reading: number;           // goes up on every new crop, turn or retake
  transform: PageTransform;
  width: number;
  height: number;
  latin: Reading;
  devanagari: Reading;
  hidden: HiddenText;
  measures: PageMeasures;
}

export type LineRef = string;
export type Doubt = 'readings-differ' | 'hidden-text-differs' | 'low-confidence' | 'cut-off' | 'unknown-script' | 'one-reading-only';
export interface ReadLine {
  id: LineRef;               // `${pageId}/${reading}/${number}`, never reused
  number: number;
  box: PageBox;
  words: RawWord[];
  source: 'page' | 'user';
  state: 'read' | 'uncertain' | 'unread';
  text: string | null;       // null only when unread
  doubts: { kind: Doubt; at: PageBox | null }[];
  readings: { from: Engine | 'hidden'; text: string }[];
}
export interface Gap { box: PageBox; why: 'edge' | 'covered' | 'failed' }
export interface ReadPage {
  pageId: string;
  reading: number;
  lines: ReadLine[];
  gaps: Gap[];
  hidden: 'compared' | 'compared-page-only' | 'page-differs' | 'none' | 'not-available';
}
