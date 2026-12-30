import type { Hash } from '../manifest.ts';
import { checkPages } from '../reading/checks.ts';
import { groupRows, layoutSections } from '../reading/layout.ts';
import type { LineRef, ReadLine, ReadPage } from '../reading/page.ts';
import { inferDateOrder } from '../reading/parse-value.ts';
import type { AgentCell, AgentRow, Alias } from './types.ts';

export interface AgentPaper {
  rows: AgentRow[];
  refs: ReadonlyMap<Alias, LineRef>;
  words: ReadonlyMap<Alias, ReadLine>;
  positions: ReadonlyMap<Alias, number>;
  dateOrder: 'dmy' | 'mdy' | null;
  unread: number;
  digest: string;
}

const ROWS_PER_PART = 60;
const aliasOf = (page: number, line: ReadLine): Alias => `p${page}.${line.number}`;
const cellOf = (page: number, line: ReadLine): AgentCell => ({
  alias: aliasOf(page, line),
  text: line.state === 'unread' ? '' : line.text ?? '',
  mark: line.state === 'unread' || line.text === null ? '▨' : line.state === 'uncertain' ? '?' : '',
});

/** Converts the existing layout to rows and keeps a local link to every source line. */
export async function toAgentPaper(pages: readonly ReadPage[], hash: Hash): Promise<AgentPaper> {
  const sections = layoutSections(pages);
  const byId = new Map(pages.flatMap((page) => page.lines.map((line) => [line.id, line] as const)));
  const rows: AgentRow[] = [];
  const refs = new Map<Alias, LineRef>();
  const words = new Map<Alias, ReadLine>();
  const positions = new Map<Alias, number>();
  let blockNumber = 0;

  for (const { page, blocks } of sections) {
    const blockOf = new Map<LineRef, string>();
    const lines: ReadLine[] = [];
    for (const block of blocks) {
      const name = `b${++blockNumber}`;
      for (const ref of block.lines) {
        const line = byId.get(ref);
        if (line === undefined || blockOf.has(ref)) continue;
        blockOf.set(ref, name);
        lines.push(line);
      }
    }
    for (const row of groupRows(lines)) {
      const first = row[0];
      if (first === undefined) continue;
      const cells = row.map((line) => {
        const cell = cellOf(page, line);
        positions.set(cell.alias, positions.size);
        refs.set(cell.alias, line.id);
        words.set(cell.alias, line);
        return cell;
      });
      rows.push({ page, block: blockOf.get(first.id)!, cells });
    }
  }

  const gaps = pages.flatMap((page) => page.gaps);
  const missingPages = checkPages(pages, sections.flatMap(({ blocks }) => blocks), [])
    .filter((finding) => finding.kind === 'page-missing' || finding.kind === 'annex-missing');
  const unread = rows.reduce((count, row) => count + unreadCells(row), gaps.length + missingPages.length);
  const revisions = pages.map(({ pageId, reading }) => [pageId, reading]);
  const digest = await hash(JSON.stringify({ revisions, rows, gaps, missingPages }));
  return { rows, refs, words, positions, dateOrder: inferDateOrder(pages), unread, digest };
}

function unreadCells(row: AgentRow): number {
  return row.cells.filter((cell) => cell.mark === '▨').length;
}

/** Gives pasted or extracted Office text the same line addressing as a scanned document. */
export async function pastedPaper(text: string, hash: Hash): Promise<AgentPaper> {
  const lines = text.split(/\r\n?|\n/);
  const rows: AgentRow[] = [];
  const refs = new Map<Alias, LineRef>();
  const words = new Map<Alias, ReadLine>();
  const positions = new Map<Alias, number>();
  let block = 1;
  for (const [index, text] of lines.entries()) {
    if (text.trim() === '') {
      block += 1;
      continue;
    }
    const number = index + 1;
    const line: ReadLine = {
      id: `pasted/1/${number}`, number, text, box: [0, 0, 0, 0], words: [],
      source: 'user', state: 'read', doubts: [], readings: [],
    };
    const cell = cellOf(1, line);
    refs.set(cell.alias, line.id);
    positions.set(cell.alias, positions.size);
    words.set(cell.alias, line);
    rows.push({ page: 1, block: `b${block}`, cells: [cell] });
  }
  const digest = await hash(JSON.stringify(rows));
  const dateOrder = inferDateOrder([{ pageId: 'pasted', reading: 1, lines: [...words.values()], gaps: [], hidden: 'none' }]);
  return { rows, refs, words, positions, dateOrder, unread: 0, digest };
}

/** Limits each Reader request to whole rows while retaining the document's overall coverage. */
export function partsOfPaper(paper: AgentPaper, rowLimit = ROWS_PER_PART): AgentPaper[] {
  if (!Number.isInteger(rowLimit) || rowLimit < 1 || rowLimit > ROWS_PER_PART) {
    throw new RangeError('Invalid agent paper part size');
  }
  if (paper.rows.length <= rowLimit) return [paper];
  const parts: AgentPaper[] = [];
  for (let start = 0; start < paper.rows.length; start += rowLimit) {
    const rows = paper.rows.slice(start, start + rowLimit);
    const refs = new Map<Alias, LineRef>();
    const words = new Map<Alias, ReadLine>();
    for (const row of rows) {
      for (const { alias } of row.cells) {
        const ref = paper.refs.get(alias);
        const line = paper.words.get(alias);
        if (ref !== undefined) refs.set(alias, ref);
        if (line !== undefined) words.set(alias, line);
      }
    }
    parts.push({ ...paper, rows, refs, words });
  }
  return parts;
}
