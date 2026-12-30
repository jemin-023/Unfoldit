/** Everything that is saved, for a person or another program to read. Nothing is left out but the files themselves, and those are named. */
import type { CaseDump, Vault } from '@unfoldit/store';

export interface Readable { app: 'UnfoldIt'; made: string; about: string; cases: { title: string; changed: string; texts: { title: string; text: string }[]; filesNotIncluded: string[]; data: Record<string, Record<string, unknown>[]> }[] }
/** Columns that hold JSON are opened, so nobody has to read text inside text. */
const opened = (v: unknown): unknown => { if (typeof v !== 'string' || !/^[[{]/.test(v)) return v; try { return JSON.parse(v) as unknown; } catch { return v; } };
const rows = (t: CaseDump['tables'][string]) => t.rows.map((r) => Object.fromEntries(t.columns.map((c, i) => [c, opened(r[i])])));
export async function readable(vault: Vault, made: string, digest: (text: string) => Promise<string>): Promise<Readable> {
  const cases: Readable['cases'] = [];
  for (const row of await vault.listCases()) {
    const d = await vault.exportCase(row.id, 'originals', digest), c = await vault.openCase(row.id);
    if (!d || !c) continue;
    cases.push({
      title: row.title, changed: row.updatedAt, texts: c.documents.map((x) => ({ title: x.title, text: x.lines.map((l) => l.text ?? '[not read]').join('\n') })),
      filesNotIncluded: [...c.files.map((f) => f.name), ...d.files.filter((f) => f.place === 'sealed').map((f) => f.id)], data: Object.fromEntries(Object.entries(d.tables).map(([name, t]) => [name, rows(t)])),
    });
  }
  return { app: 'UnfoldIt', made, about: 'Everything UnfoldIt had saved on this phone. "texts" are the current texts, "data" is every record of the case. This file is not encrypted.', cases };
}
