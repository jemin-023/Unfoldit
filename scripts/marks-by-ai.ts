// Lets another AI mark a set, when the user chooses that. It never calls the linker and never prints a draft.
//   node scripts/marks-by-ai.ts export <round or folder> <file to hand over>
//   node scripts/marks-by-ai.ts import <round or folder> <answer file> "<which AI>"
//   node scripts/marks-by-ai.ts import <round or folder> <answer file> "<which AI>" <second answer file> "<second AI>"
// A third answer file and name settle it by vote: two of three decide, and a piece with three different answers is "unclear".
// With two markers, a piece keeps its answer only when both agree. The rest are left open for the user, on the marking page.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openMarks, readSet, readText, repo, setFolder, type Choice, type Marks } from './unseen.ts';

const [mode, which = '', file = '', who = '', file2 = '', who2 = '', file3 = '', who3 = ''] = process.argv.slice(2);
const folder = /^\d+$/.test(which) ? setFolder(which) : which;
const records = ['ons-claims', 'source-pool'].map((f) => JSON.parse(readFileSync(join(repo, `packages/fixtures/records/${f}.json`), 'utf8')));
const { drafts, problems } = readSet(folder, records[1].pairs);
const stop = (list: string[]): never => { console.error(list.join('\n')); process.exit(1); };
if (problems.length) stop(problems);
const sources = records.flatMap((r) => r.sources), signs: Record<string, (v: string) => string> = { percent: (v) => `${v}%`, minutes: (v) => `${v} minutes`, pounds: (v) => `£${v}`, rupees: (v) => `₹${v}` };
/** Short codes such as A3: source A, third figure. */
const figures = (pair: string[]) => pair.flatMap((id, i) => { const s = sources.find((x) => x.id === id); return s.claims.map((c: { metric: string; group: string; value: string }, k: number) => ({ code: `${'AB'[i]}${k + 1}`, id: `${id}/${c.metric}/${c.group}`, words: `${signs[s.metrics[c.metric].unit]!(c.value)}: ${s.groups[c.group].label}. ${s.metrics[c.metric].label}` })); });

if (mode === 'export') {
  const parts = drafts.map((d) => {
    let text = '', last = 0;
    d.highlights.forEach((h, i) => { text += `${d.text.slice(last, h.start)}[[${i + 1}: ${h.text}]]`; last = h.end; });
    text += d.text.slice(last);
    const about = d.pair.map((id, i) => { const s = sources.find((x) => x.id === id); return `Source ${'AB'[i]}: ${s.title}. ${s.publisher}. Period: ${s.period.label}. Place: ${s.geography}. Method: ${s.method}.\n${s.excerpt.join('\n')}\nFigures you can choose:\n${figures(d.pair).filter((f) => f.code[0] === 'AB'[i]).map((f) => `  ${f.code} = ${f.words}`).join('\n')}`; });
    return `==================== ${d.name} (${d.highlights.length} pieces) ====================\n\n${about.join('\n\n')}\n\n--- The draft ---\n\n${text}\n`;
  });
  writeFileSync(file, `You are marking ${drafts.length} short drafts. For each marked piece, written as [[number: words]], say which source figure it relies on. Work only from this file. Do not open any other file, project, website or tool, and do not ask how the answers will be used.

Give each piece one answer:
- A code such as A3, if a careful reader would be sure that the text relies on exactly that figure: same source, same measure, same group, same period, same value. The draft itself must name that source somewhere (by title, publisher or how it was done), and must say which group the number is about.
- N, no link: it comes from somewhere else, or is the writer's own number.
- G, unclear: the text does not say which group (who) the number is about. This also holds when you could guess the group from the value.
  "Average bills were £142" gives no group, even if only one figure matches. Mark it G. In "Average bills were £142, above our £130 limit", mark the comparison G as well. It depends on the same unnamed group.
  "Average bills for renters were £128" names a group. Check the source, measure, period and value before choosing a code.
- U, unclear for any other reason, for example the source, the measure or the edition cannot be told from the draft.

More rules:
- For a comparison ("below our limit") or a statement ("a majority"), choose the source figure it finally rests on.
- If either of two figures alone would support it, write A3|B1. If it needs both together, write A3+B1.
- A number that happens to equal a source figure is not a link by itself. A wrong value, group, year or place is not a clear link.
- If a number or comparison that relies on a source was not marked, add it under "added", copying its exact words.

Reply with JSON only, with one answer per piece, in order:
{ "answers": { "draft-1": ["A3", "N", "G"], "draft-2": [] }, "added": [{ "draft": "draft-1", "text": "exact words", "occurrence": 1, "answer": "A2" }] }

${parts.join('\n\n')}`);
  console.log(`Written: ${file}. ${drafts.length} drafts, ${drafts.reduce((n, d) => n + d.highlights.length, 0)} pieces.`);
} else if (mode === 'import') {
  if (!who.trim()) stop(['say which AI marked them']);
  const bad: string[] = [];
  /** One AI's answers, placed in the text. Chat pages sometimes escape a pasted reply; only that is undone. */
  const load = (path: string): Marks => {
    const raw = readText(path).replace(/&#x20;/g, ' ').replace(/\\\s*$/gm, ''), answer = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)) as { answers: Record<string, string[]>; added?: { draft: string; text: string; occurrence?: number; answer: string }[] };
    const read = (code: string, pair: string[], where: string): Choice => {
      const c = String(code).trim().toUpperCase(), plain = ({ N: 'no-link', G: 'group-missing', U: 'unclear' } as const)[c as 'N' | 'G' | 'U'];
      if (plain) return { label: plain, supportSets: [] };
      const sets = c.split('|').map((s) => s.split('+').map((x) => figures(pair).find((f) => f.code === x.trim())?.id));
      if (sets.some((s) => s.some((x) => !x))) { bad.push(`${where}: unknown answer`); return null; }
      return { label: 'clear', supportSets: sets as string[][] };
    };
    const marks: Marks = { finished: true, drafts: {} };
    for (const d of drafts) {
      const list = answer.answers?.[d.name] ?? [];
      if (list.length !== d.highlights.length) bad.push(`${d.name}: ${list.length} answers for ${d.highlights.length} pieces`);
      marks.drafts[d.name] = d.highlights.map((h, i) => ({ ...h, choice: read(list[i] ?? '', d.pair, `${d.name} piece ${i + 1}`) }));
      for (const [i, a] of (answer.added ?? []).filter((x) => x.draft === d.name).entries()) {
        let start = -1; for (let k = 0; k < (a.occurrence ?? 1); k++) { start = d.text.indexOf(a.text, start + 1); if (start < 0) break; }
        if (start < 0 || !a.text) { bad.push(`${d.name}: added piece ${i + 1} is not in the text`); continue; }
        if (marks.drafts[d.name]!.some((m) => start < m.end && start + a.text.length > m.start)) { bad.push(`${d.name}: added piece ${i + 1} overlaps another`); continue; }
        marks.drafts[d.name]!.push({ start, end: start + a.text.length, text: a.text, choice: read(a.answer, d.pair, `${d.name} added ${i + 1}`), added: true });
      }
      marks.drafts[d.name]!.sort((a, b) => a.start - b.start);
    }
    return marks;
  };
  const marks = load(file);
  let open = 0, both = 0, voted = 0, split = 0, dropped = 0;
  const same = (x: Choice, y: Choice) => !!x && !!y && x.label === y.label && JSON.stringify(x.supportSets.map((s) => [...s].sort()).sort()) === JSON.stringify(y.supportSets.map((s) => [...s].sort()).sort());
  if (file3) {
    if (!who2.trim() || !who3.trim()) stop(['say which AI each marker was']);
    const all = [marks, load(file2), load(file3)].map((x) => structuredClone(x));
    for (const d of drafts) {
      const places = new Map(all.flatMap((x) => x.drafts[d.name]!).map((m) => [`${m.start}-${m.end}`, m]));
      marks.drafts[d.name] = [...places.values()].sort((x, y) => x.start - y.start).flatMap((m) => {
        const votes = all.flatMap((x) => x.drafts[d.name]!.find((y) => y.start === m.start && y.end === m.end)?.choice ?? []);
        // Added by one marker only: the other two did not see a use there.
        if (votes.length < 2) { dropped += 1; return []; }
        const choice = votes.find((v) => votes.filter((w) => same(v, w)).length >= 2) ?? null;
        if (votes.length === 3 && votes.every((v) => same(v, votes[0]!))) both += 1; else if (choice) voted += 1; else split += 1;
        return [{ ...m, choice: choice ?? { label: 'unclear' as const, supportSets: [] } }];
      });
    }
  } else if (file2) {
    if (!who2.trim()) stop(['say which AI was the second marker']);
    const second = load(file2);
    for (const d of drafts) {
      const one = marks.drafts[d.name]!, two = second.drafts[d.name]!;
      for (const m of one) { const other = two.find((x) => x.start === m.start && x.end === m.end); if (other && same(m.choice, other.choice)) both += 1; else { m.choice = null; open += 1; } }
      // A piece only the second marker added is open too.
      for (const m of two) if (!one.some((x) => x.start < m.end && x.end > m.start)) { one.push({ ...m, choice: null }); open += 1; }
      one.sort((x, y) => x.start - y.start);
    }
  }
  marks.finished = open === 0;
  bad.push(...openMarks(marks, drafts).filter((x) => !(open && /has no answer$/.test(x))));
  if (bad.length) stop([...new Set(bad)]);
  const out = join(folder, 'marks.json');
  if (existsSync(out)) copyFileSync(out, join(folder, `marks-before-ai-${Date.now()}.json`)); // earlier answers are kept
  writeFileSync(out, `${JSON.stringify(marks, null, 2)}\n`);
  writeFileSync(join(folder, 'MARKED_BY.md'), `${file3 ? `Three AIs marked this set separately (${who.trim()}; ${who2.trim()}; ${who3.trim()}), chosen by the user, on ${new Date().toISOString().slice(0, 10)}. All three agreed on ${both} pieces and two of three on ${voted}. ${split} had no majority and count as unclear. ${dropped} added by one marker only were left out. No person marked them.` : file2 ? `Two AIs marked this set separately (${who.trim()}; ${who2.trim()}), chosen by the user, on ${new Date().toISOString().slice(0, 10)}. They agreed on ${both} pieces. The other ${open} were left for the user to decide, before the linker ran.` : `The answers in marks.json were given by an AI (${who.trim()}), chosen by the user, on ${new Date().toISOString().slice(0, 10)}. No person marked them.`}\n`);
  console.log(`Saved ${Object.values(marks.drafts).flat().length} pieces for ${drafts.length} drafts.${file3 ? ` All three agreed on ${both}, two of three on ${voted}, ${split} had no majority, ${dropped} left out.` : file2 ? ` Both AIs agreed on ${both}; ${open} are open for the user.` : ''}`);
} else stop(['use export or import']);
