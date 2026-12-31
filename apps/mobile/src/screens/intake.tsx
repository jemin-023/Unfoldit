/** Adding a case: what, then why, then a look at the pages, then save. Nothing is written before the user has been told where it goes. */
import { DEMO_BUNDLE, cancel, type Job } from '@unfoldit/core';
import type { Goal } from '@unfoldit/store';
import { Fragment, useEffect, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import { acceptResult, newDuCase, newTextCase, onsText, readingState, startJob, surveyText, textProblem, titleFrom, type Choice } from '../case/build';
import type { Paper } from '../case/compare';
import { pages } from '../case/example';
import { tables } from '../i18n';
import { lowSpace, newId, session, useApp, useWork } from '../session';
import { Draft, createUnlessCancelled } from '../session-core';
import { Body, Button, Card, Choices, Field, Notice, Page, Row, Status, Strong, Tap } from '../ui';
import { updates } from '../updates';
import capture from '../../modules/vault/src/capture';
import { waitingFile } from '../office';
import { NewCompare } from './compare';
import { AddPaper } from './add-paper';
import { BackButton, PagePicture } from './page';
import { PaperIntake, type Start } from './paper';
import { LostCard } from './lost';
import { LockOffer } from './unlock';

/** Saved under both names, so a search in either language finds it. */
const both = (key: 'home.example.du' | 'home.example.ons') => `${tables.en[key]} · ${tables.hi[key]}`;
/** One demo set: three labelled cases that share their own position in the made-up updates. */
export async function addDemo(goal: Goal, covered: boolean): Promise<{ ons: string; du: string }> {
  const set = newId(), ons = newId(), du = newId(), make = (id: string, kind: 'ons' | 'text', title: string, text: string) => newTextCase(id, kind, goal, title, 'Demo', text, undefined, [], set);
  await session.run((v) => v.createDemo({ id: set, bundle: DEMO_BUNDLE, position: 0 }, [make(newId(), 'text', `${tables.en['demo.survey']} · ${tables.hi['demo.survey']}`, surveyText), { ...newDuCase(du, both('home.example.du'), goal, covered), scenarioId: set }, make(ons, 'ons', both('home.example.ons'), onsText)]));
  return { ons, du };
}

type Step = 'source' | 'lock' | 'before' | 'text' | 'goal' | 'pages' | 'file' | 'compare';
export function Intake({ back, open, draftId, shared, file, start }: { back: () => void; open: (id: string) => void; draftId?: string; shared?: string; file?: boolean; start?: Start | 'paste' }) {
  const { t, date } = useApp(), { busy, message, work } = useWork();
  const [step, setStep] = useState<Step>(!file ? 'source' : waitingFile()?.for === 'pair' ? 'compare' : 'file'), [after, setAfter] = useState<'text' | 'file' | 'compare'>('text'), [choice, setChoice] = useState<Choice | null>(null), [chosen, setGoal] = useState<Goal | null>(null), goal = chosen;
  const [text, setText] = useState(''), [keep, setKeep] = useState(false), [at, setAt] = useState(0), [clear, setClear] = useState(false);
  const [paper, setPaper] = useState<Start | null>(null), next = useRef<Start | null>(null);
  const draft = useRef<Draft | null>(null), job = useRef<Job | null>(null), timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The draft gets one last save when the app is left or locks, if the user agreed to keep it.
  useEffect(() => { const off = session.beforeLeaving((v) => draft.current?.save(v) ?? Promise.resolve()); return () => { off(); if (timer.current) clearTimeout(timer.current); }; }, []);
  useEffect(() => {
    if (!draftId) return;
    work(async () => {
      const d = (await session.run((v) => v.staged<{ text: string }>())).find((x) => x.id === draftId);
      if (!d) return back();
      draft.current = new Draft(d.id, true); draft.current.text = d.payload.text;
      setKeep(true); setText(d.payload.text); setStep('text');
    });
  }, [draftId]);

  /** Everything staged goes, and nothing that is still on its way may write again. */
  const stop = () => work(async () => {
    if (timer.current) clearTimeout(timer.current);
    if (job.current) job.current = cancel(job.current);
    const d = draft.current;
    draft.current = null; setText('');
    if (d) await session.run((v) => d.cancel(v));
    back();
  });
  useEffect(() => { if (paper) return; const press = BackHandler.addEventListener('hardwareBackPress', () => { stop(); return true; }); return () => press.remove(); }, [paper]);

  const begin = (c: Choice) => { const j = startJob(newId(), c); if ('error' in j) return; job.current = j; setChoice(c); setStep('goal'); };
  /** A paper gets the same offer of a lock first, once. */
  const addPaper = (what: Start) => () => work(async () => {
    if (!(await session.run((v) => v.settings()))['lockOffered'] && !session.lockOn) { next.current = what; return setStep('lock'); }
    setPaper(what);
  });
  useEffect(() => { if (shared) enter('text'); }, [shared]);
  // Chosen on the home screen already, so the list of sources is not shown again.
  useEffect(() => { if (start === 'paste') enter('text'); else if (start) addPaper(start)(); }, []);
  /** The lock is offered once, before the first private paper. */
  const enter = (to: 'text' | 'file' | 'compare') => work(async () => {
    setAfter(to);
    const seen = await session.run((v) => v.settings());
    if (!seen['lockOffered'] && !session.lockOn) return setStep('lock');
    if (to === 'text') beforeText(seen); else setStep(to);
  });
  const saveFile = async (p: Paper) => {
    if (!goal || !p.from) return;
    const id = newId();
    await session.run(async (v) => v.createCase(newTextCase(id, 'text', goal, p.title, p.title, p.text, undefined, await updates.here(), undefined, p.from)));
    await session.run((v) => updates.review(v));
    open(id);
  };
  const beforeText = (seen: Record<string, string>) => {
    if (!seen['keepDrafts']) return setStep('before');
    startText(seen['keepDrafts'] === 'yes');
  };
  const startText = (keeps: boolean) => { draft.current = new Draft(newId(), keeps); setKeep(keeps); setStep('text'); if (shared) work(async () => { const r = await capture.shareText(shared); await capture.letGo(shared); if (r.ok) typed(r.text); }); };
  const typed = (value: string) => {
    setText(value);
    const d = draft.current; if (!d) return;
    d.text = value;
    if (timer.current) clearTimeout(timer.current);
    if (d.keep) timer.current = setTimeout(() => { session.run((v) => d.save(v)).catch(() => undefined); }, 400);
  };

  const save = (covered: boolean, c: Choice | null = choice, goal: Goal | null = chosen) => work(async () => {
    const mine = job.current;
    if (!mine || !c || !goal) return;
    if (timer.current) clearTimeout(timer.current);
    const id = newId(), d = draft.current;
    if (c.from === 'text' && d?.keep) await session.run((v) => d.save(v));
    // The built-in examples are demo cases. Only the user's own text is compared with the updates that everybody has.
    const made = c.from === 'text' ? newTextCase(id, 'text', goal, titleFrom(c.text), t('draft.yourText'), c.text, d?.keep ? d.id : undefined, await updates.here()) : null;
    // Checked at the last moment: a cancel in the meantime means nothing is saved.
    const now = job.current ?? cancel(mine);
    if (!acceptResult(mine, { jobId: mine.id, attempt: 1, caseRevision: '0', sourceVersions: {}, permissionEpoch: 0, versions: mine.versions, operation: 'evaluate' }, { job: now, caseRevision: '0', caseDeleted: false, sourceVersions: {} }).accepted) return;
    if (!made) { const ids = await addDemo(goal, covered); return open(c.from === 'du' ? ids.du : ids.ons); }
    const r = await createUnlessCancelled(session, made, () => !!job.current?.cancelled);
    if (r !== 'saved') return back();
    d?.finish();
    await session.run((v) => updates.review(v));
    open(id);
  });

  const problem = textProblem(text), list = choice?.from === 'du' ? pages(choice.covered && !clear) : [], p = list[at];
  const cancelButton = <Button id="cancel" quiet label={t('common.cancel')} onPress={stop} />;
  const warn = <>{busy && <Body id="working">{t('common.working')}</Body>}{message && <Notice>{t(message)}</Notice>}{lowSpace() && <Notice id="low-space">{t('add.lowSpace')}</Notice>}</>;

  if (paper) return <PaperIntake start={paper} back={back} open={open} />;
  if (step === 'lock') return <LockOffer done={() => work(async () => { await session.run((v) => v.set('lockOffered', '1')); if (next.current) return setPaper(next.current); if (after === 'text') beforeText(await session.run((v) => v.settings())); else setStep(after); })} />;
  if (step === 'compare') return <NewCompare back={stop} open={open} />;
  if (step === 'file') return (
    <AddPaper eyebrow={t('add.eyebrow')} title={t('file.title')} purpose={{ for: 'case' }} paste={false} saveLabel={t('add.save')} canSave={!!goal} back={stop} save={saveFile}
      intro={<>{warn}<LostCard id="lost-warning" /></>}
      extra={<><Strong>{t('add.goal')}</Strong><Body>{t('add.goalText')}</Body><Choices id="goal" chosen={goal} onChoose={setGoal} items={[{ key: 'explain', label: t('add.explain') }, { key: 'check', label: t('add.check') }]} /></>} />
  );
  if (step === 'before') return (
    <Page eyebrow={t('add.eyebrow')} title={t('add.textTitle')}>
      {warn}
      <LostCard id="lost-warning" />
      <Card title={t('add.keepTitle')}>
        <Body>{t('add.keepText')}</Body>
        <Row>{([['yes', 'add.keepYes'], ['no', 'add.keepNo']] as const).map(([k, words]) => <Button key={k} id={`keep-${k}`} quiet={k === 'no'} label={t(words)} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.set('keepDrafts', k)); startText(k === 'yes'); })} />)}</Row>
      </Card>
      {cancelButton}
    </Page>
  );
  if (step === 'text') return (
    <Page eyebrow={t('add.eyebrow')} title={t('add.textTitle')}>
      {warn}
      <Notice id="draft-state">{t(keep ? 'add.keeping' : 'add.notKept')}</Notice>
      <Field id="text" area label={t('add.textLabel')} value={text} onChangeText={typed} />
      <Body id="text-count">{t('add.textCount', { count: [...text].length.toLocaleString('en-IN') })}</Body>
      {(problem === 'too-long' || problem === 'unsupported') && <Notice id="text-problem">{t(problem === 'too-long' ? 'add.tooLong' : 'add.unsupported')}</Notice>}
      <Button id="text-next" label={t('simple.use')} disabled={!!problem || busy} onPress={() => { const c: Choice = { from: 'text', text }, j = startJob(newId(), c); if ('error' in j) return; job.current = j; save(false, c, 'explain'); }} />
      {cancelButton}
    </Page>
  );
  if (step === 'goal' && choice) return (
    <Page eyebrow={t('add.eyebrow')} title={t('add.goal')}>
      {warn}
      <Body>{t('add.goalText')}</Body>
      <Choices id="goal" chosen={goal} onChoose={(k) => { if (k === 'explain' || k === 'check') setGoal(k); }} items={[{ key: 'explain', label: t('add.explain') }, { key: 'check', label: t('add.check') }, { key: 'track', label: t('add.track'), disabled: t('add.notYet') }]} />
      {goal && <Body>{t(goal === 'explain' ? 'add.explainText' : 'add.checkText')}</Body>}
      {choice.from === 'du' ? <Button id="review" label={t('add.review')} disabled={!goal} onPress={() => setStep('pages')} /> : <Button id="save" label={t('add.save')} disabled={!goal || busy} onPress={() => save(false)} />}
      {cancelButton}
    </Page>
  );
  if (step === 'pages' && choice?.from === 'du' && p) {
    const waiting = readingState({ from: 'du', covered: p.covered }).at === 'needs-evidence', last = at === list.length - 1, on = () => { if (last) save(p.covered); else setAt(at + 1); };
    return (
      <Page key={at} eyebrow={t('add.pageOf', { number: at + 1, count: list.length })} title={t('du.notice', { date: date(p.issued) })}>
        {warn}
        {waiting ? <Card id="covered" tone="attention"><Status sign="▨" words={t('add.covered')} /><Body>{t('add.madeUp')}</Body></Card> : <Status id="all-read" sign="✓" words={t('add.allRead')} />}
        {waiting ? (
          <Row>
            <Button id="show-clear" label={t('add.showClear')} onPress={() => setClear(true)} />
            <Button id="go-on-without" quiet label={t('add.goOnWithout')} disabled={busy} onPress={on} />
          </Row>
        ) : <Button id="page-next" label={t(last ? 'add.save' : 'common.continue')} disabled={busy} onPress={on} />}
        <PagePicture page={p} lines={p.lines.filter((l) => l.text === null).map((l) => l.line)} />
        {cancelButton}
      </Page>
    );
  }
  if (start && busy) return <Page eyebrow={t('add.eyebrow')} title={t('add.title')}>{warn}</Page>;
  return (
    <Page eyebrow={t('add.eyebrow')} title={t('add.title')}>
      {warn}
      <Strong>{t('add.source')}</Strong>
      {([['camera', 'paper.camera', 'paper.cameraText', addPaper('camera')], ['file', 'paper.file', 'paper.fileText', addPaper('file')], ['photos', 'paper.photos', 'paper.photosText', addPaper('photos')], ['office', 'file.source', 'file.sourceText', () => enter('file')], ['paste', 'add.paste', 'add.pasteText', () => enter('text')], ['compare', 'compare.source', 'compare.sourceText', () => enter('compare')], ['du', 'add.du', 'add.duText', () => begin({ from: 'du', covered: false })], ['covered', 'add.duCovered', 'add.duCoveredText', () => begin({ from: 'du', covered: true })], ['ons', 'add.ons', 'add.onsText', () => begin({ from: 'ons' })]] as const).map(([id, name, more, go]) => (
        <Fragment key={id}>
          {id === 'du' && <Strong>{t('cases.examples')}</Strong>}
          <Tap id={`source-${id}`} label={`${t(name)}. ${t(more)}`} onPress={go}><Strong>{t(name)}</Strong><Body>{t(more)}</Body></Tap>
        </Fragment>
      ))}
      <BackButton back={stop} />
    </Page>
  );
}
