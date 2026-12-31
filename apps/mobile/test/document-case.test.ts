import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readDocument, type DocumentView, type PageTransform, type RawLine, type RawPage, type RawWord } from '@unfoldit/core';
import type { EventRecord, StoredFile } from '@unfoldit/store';
import { openVault } from '../../../packages/store/test/node-db.ts';
import { newDocumentCase, openPaper, paperTitle, typeLine } from '../src/case/document.ts';
import { approvalFor, firstDraft, newContent, reserveSend, withFile } from '../src/case/office.ts';
import { editText, relinkFor, stateOf, takeIn, textOf } from '../src/case/text.ts';
import { Updates } from '../src/updates-core.ts';

const box = (y: number, h = 0.04, x = 0.1, w = 0.8) => [x, y, w, h] as const;
const makeWords = (text: string, y: number, h = 0.04, x = 0.1, w = 0.8): RawWord[] => {
  const parts = text.split(/\s+/).filter(Boolean);
  const step = parts.length ? w / parts.length : w;
  return parts.map((word, i) => ({
    text: word,
    box: [x + i * step, y, Math.max(0.01, step - 0.005), h] as const,
    confidence: 0.95,
  }));
};
const makeLine = (text: string, y: number): RawLine => ({
  text,
  box: box(y),
  angle: 0,
  words: makeWords(text, y),
});
const makeRawPage = (
  pageId: string,
  latinLines: string[],
  devanagariLines: string[] = latinLines,
  transform: PageTransform = { turn: 0, corners: null },
): RawPage => ({
  pageId,
  reading: 1,
  transform,
  width: 1000,
  height: 1400,
  latin: { state: 'done', lines: latinLines.map((t, i) => makeLine(t, 0.15 + i * 0.08)) },
  devanagari: { state: 'done', lines: devanagariLines.map((t, i) => makeLine(t, 0.15 + i * 0.08)) },
  hidden: { state: 'none' },
  measures: {
    sharpness: 0.9,
    glare: 0,
    dark: 0,
    textHeight: 20,
    tiles: { columns: 1, rows: 1, light: [0.95], ink: [0.1] },
  },
});

const readyFile = (id: string, kind: 'original' | 'page', pageId: string | null): StoredFile => ({
  id,
  kind,
  mime: kind === 'original' ? 'application/pdf' : 'image/webp',
  bytes: 1024 + id.length,
  sha256: `sha-${id}`,
  pageId,
});

const sampleRead = () =>
  readDocument({
    pages: [
      makeRawPage('p1', ['Public Notice', 'Please read all three pages carefully.']),
      makeRawPage(
        'p2',
        ['Late fee is 500 rupees for applicants.'],
        ['Late fee is 600 rupees for applicants.'],
      ),
      makeRawPage('p3', ['Registration fee: ₹750 for students in 2026.']),
    ],
    typed: [],
    checkedOn: '2026-12-30',
  });

test('a line that only says when or which number is not the title', () => {
  const title = (...texts: string[]) => {
    const lines = texts.map((text, i) => makeLine(text, 0.05 + i * 0.18)); // as far apart as on a real receipt, so each is a block of its own
    return paperTitle(readDocument({ pages: [{ ...makeRawPage('p1', []), latin: { state: 'done', lines }, devanagari: { state: 'done', lines } }], typed: [], checkedOn: '2026-12-31' }));
  };
  assert.equal(title('Lakeview Cafe', 'Date 28-12-2026', 'Idli Rs 80.00', 'Tea Rs 40.00', 'Total Rs 140.00'), 'Lakeview Cafe');
  for (const line of ['Date 28-12-2026', 'Bill No. 47/2026', 'Notice number 12']) assert.equal(title(line, 'Total Rs 140.00'), 'Paper of 31 December 2026', line);
  assert.equal(title('Date Palm Traders', 'Total Rs 140.00'), 'Date Palm Traders');
});

test('title uses first heading or Paper of date, never a file name', () => {
  const withHeading = sampleRead();
  assert.equal(paperTitle(withHeading), 'Public Notice');
  const caseFromFileName = newDocumentCase({
    id: 'c1',
    goal: 'explain',
    title: 'scan_2026_12_30.pdf',
    stagingId: 's1',
    read: withHeading,
    files: [],
    keep: 'words',
  });
  assert.equal(caseFromFileName.title, 'Public Notice');

  const withoutHeading = readDocument({
    pages: [makeRawPage('p1', ['Students must submit the form by 18 December 2026.'])],
    typed: [],
    checkedOn: '2026-12-30',
  });
  assert.equal(paperTitle(withoutHeading), 'Paper of 30 December 2026');
  const fallback = newDocumentCase({
    id: 'c2',
    goal: 'check',
    title: 'IMG_0012.jpg',
    stagingId: 's2',
    read: withoutHeading,
    files: [],
    keep: 'words',
  });
  assert.equal(fallback.title, 'Paper of 30 December 2026');
});

test('3-page paper round-trips through an in-memory vault with page 3 claim, typed line, history and delete', async () => {
  const { vault } = await openVault();
  try {
    await vault.stage('d1', { note: 'draft' });
    for (const p of ['p1', 'p2', 'p3']) await vault.changePages('d1', { add: p });
    const orig = readyFile('orig-1', 'original', null);
    await vault.beginFile({ stagingId: 'd1' }, { id: orig.id, kind: orig.kind, mime: orig.mime, pageId: orig.pageId });
    assert.equal(await vault.fileReady(orig), true);

    const read = sampleRead();
    const transforms: Record<string, PageTransform> = {
      p1: { turn: 90, corners: null },
      p2: { turn: 0, corners: null },
      p3: { turn: 180, corners: null },
    };
    const made = newDocumentCase({
      id: 'paper-1',
      goal: 'explain',
      title: 'notice.pdf',
      stagingId: 'd1',
      read,
      files: [orig],
      keep: 'original',
      transforms,
    });
    assert.equal(made.form, 'document');
    assert.equal(made.title, 'Public Notice');
    assert.deepEqual(await vault.createCase(made), { ok: true, revision: 1 });

    // Listed and searchable including page 3.
    const listed = await vault.listCases();
    assert.equal(listed.length, 1);
    assert.equal(listed[0]!.form, 'document');
    assert.equal((await vault.search('Registration')).length, 1);
    assert.deepEqual((await vault.filesOf('paper-1')).map((f) => f.id), ['orig-1']);

    const openedCase = await vault.openCase('paper-1');
    assert.ok(openedCase);
    const paper = openPaper(openedCase);
    assert.equal(paper.pages.length, 3);
    assert.deepEqual(paper.pages.map((p) => p.fileId), ['orig-1', 'orig-1', 'orig-1']);
    assert.deepEqual(paper.pages.map((p) => p.filePage), [1, 2, 3]);
    assert.deepEqual(paper.pages[0]!.transform, { turn: 90, corners: null });
    assert.deepEqual(paper.pages[2]!.transform, { turn: 180, corners: null });

    // Page 2 uncertain line stored safely with text = null in the DB.
    const p2RawDoc = openedCase.documents[1]!;
    assert.equal(p2RawDoc.lines[0]!.text, null);
    assert.equal(p2RawDoc.lines[0]!.state, 'uncertain');
    const p2Line = paper.pages[1]!.page.lines[0]!;
    assert.equal(p2Line.state, 'uncertain');
    assert.ok(p2Line.readings.length >= 2);

    // Page 3 claim survives the SQLite round trip with exact block and occurrence.
    const p3Claims = paper.pages[2]!.claims;
    assert.ok(p3Claims.length >= 1, 'expected a claim on page 3');
    const origClaim = read.view.claims.find((c) => c.lines.some((l) => l.startsWith('p3/')));
    assert.ok(origClaim);
    const savedClaim = p3Claims.find((c) => c.id === origClaim.id);
    assert.ok(savedClaim);
    assert.equal(savedClaim.raw, origClaim.raw);
    assert.equal(savedClaim.block, origClaim.block);
    assert.equal(savedClaim.occurrence, origClaim.occurrence);

    // Typing a line produces args for only the changed page and keeps revision 1 intact.
    const args = typeLine(openedCase, {
      line: p2Line.id,
      pageId: 'p2',
      box: p2Line.box,
      text: 'Late fee is 550 rupees for applicants.',
    });
    assert.equal(args.expected, 1);
    assert.equal(args.changed.length, 1);
    assert.equal(args.changed[0]!.pageId, 'p2');
    assert.deepEqual(
      await vault.savePages(args.caseId, args.expected, args.changed, args.change),
      { ok: true, revision: 2 },
    );

    const rev2Case = await vault.openCase('paper-1');
    assert.ok(rev2Case);
    const rev2Paper = openPaper(rev2Case);
    const typed = rev2Paper.pages[1]!.page.lines[0]!;
    assert.equal(typed.source, 'user');
    assert.equal(typed.state, 'read');
    assert.equal(typed.text, 'Late fee is 550 rupees for applicants.');
    assert.equal((await vault.search('550')).length, 1);

    // Older revision still shows the line as uncertain with text = null.
    const hist = await vault.history('paper-1');
    assert.equal(hist.length, 2);
    const rev1Docs = await vault.documentsAt('paper-1', 1);
    const rev1View = hist.find((h) => h.revision === 1)!.evaluation.result as DocumentView;
    const rev1Paper = openPaper(rev2Case, { view: rev1View, documents: rev1Docs });
    assert.equal(rev1Docs[1]!.lines[0]!.text, null);
    assert.equal(rev1Paper.pages[1]!.page.lines[0]!.state, 'uncertain');

    // Deleting removes the case and queues its file for removal.
    assert.equal(await vault.deleteCase('paper-1'), true);
    assert.deepEqual(await vault.removals(), ['orig-1']);
  } finally {
    await vault.close();
  }
});

test('keep = pages and keep = words keep only the requested files', async () => {
  const { vault } = await openVault();
  try {
    for (const [id, keep] of [['d-pages', 'pages'], ['d-words', 'words']] as const) {
      await vault.stage(id, { note: 'draft' });
      await vault.changePages(id, { add: `p-${keep}` });
      const orig = readyFile(`${id}-orig`, 'original', null);
      const page = readyFile(`${id}-p1`, 'page', `p-${keep}`);
      for (const f of [orig, page]) {
        await vault.beginFile({ stagingId: id }, { id: f.id, kind: f.kind, mime: f.mime, pageId: f.pageId });
        await vault.fileReady(f);
      }
      const made = newDocumentCase({
        id: `c-${keep}`,
        goal: 'explain',
        title: '',
        stagingId: id,
        read: readDocument({ pages: [makeRawPage(`p-${keep}`, ['Simple notice'])], typed: [], checkedOn: '2026-12-30' }),
        files: [orig, page],
        keep,
      });
      assert.deepEqual(await vault.createCase(made), { ok: true, revision: 1 });
      const c = (await vault.openCase(`c-${keep}`))!;
      const opened = openPaper(c);
      if (keep === 'pages') {
        assert.deepEqual((await vault.filesOf(`c-${keep}`)).map((f) => f.id), [page.id]);
        assert.equal(opened.pages[0]!.fileId, page.id);
        assert.equal(opened.pages[0]!.filePage, 1);
      } else {
        assert.deepEqual(await vault.filesOf(`c-${keep}`), []);
        assert.equal(opened.pages[0]!.fileId, null);
      }
    }
  } finally {
    await vault.close();
  }
});

test('text and office paths refuse a document case loudly', async () => {
  const { vault } = await openVault();
  try {
    const made = newDocumentCase({
      id: 'paper-refuse',
      goal: 'explain',
      title: 'Refusal test',
      read: sampleRead(),
      files: [],
      keep: 'words',
    });
    assert.deepEqual(await vault.createCase(made), { ok: true, revision: 1 });
    const c = (await vault.openCase('paper-refuse'))!;
    const fakeEvent = {} as EventRecord;
    const fakeDigest = async () => '0'.repeat(64);
    const updates = new Updates({
      get: async () => '',
      digest: async () => ({ sha256: '0'.repeat(64), bytes: 0 }),
      verify: async () => false, now: () => new Date('2026-12-30T10:00:00Z'),
      publicDb: async () => { throw new Error('unused'); },
    });

    assert.throws(() => textOf(c.documents), /document case/);
    assert.throws(() => stateOf(c), /document case/);
    assert.throws(() => relinkFor(c), /document case/);
    assert.throws(() => takeIn(c, fakeEvent), /document case/);
    assert.throws(() => editText(c, 'hello'), /document case/);
    assert.throws(() => firstDraft(c), /document case/);
    await assert.rejects(() => newContent(c, fakeDigest), /document case/);
    await assert.rejects(
      () => withFile(c, { recipient: 'x', text: 'y', attachments: [], revealed: false }, true, true, fakeDigest),
      /document case/,
    );
    assert.throws(
      () => approvalFor('a1', c, { recipient: 'x', text: 'y', attachments: [], revealed: false, generation: 1, consent: 1 }),
      /document case/,
    );
    await assert.rejects(
      () => reserveSend(vault, updates, c.id, { id: 'op1', reference: 'SIM-1' }, fakeDigest),
      /document case/,
    );
  } finally {
    await vault.close();
  }
});
