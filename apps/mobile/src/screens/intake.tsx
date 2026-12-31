/** Adding a document: Plus Kitchen-inspired full-bleed emerald-teal header, frosted action tiles, clean white sheet, sticky coral CTA. */
import { DEMO_BUNDLE, cancel, type Job } from '@unfoldit/core';
import type { Goal } from '@unfoldit/store';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import capture from '../../modules/vault/src/capture';
import { acceptResult, newDuCase, newTextCase, onsText, readingState, startJob, surveyText, textProblem, titleFrom, type Choice } from '../case/build';
import type { Paper } from '../case/compare';
import { pages } from '../case/example';
import { tables } from '../i18n';
import {
  ArrowRightIcon, BookOpenIcon, BrandMark, CameraIcon, ChevronLeft, CompareIcon,
  EyeOffIcon, FileIcon, FilePlusIcon, ImageIcon, NotebookPenIcon, ScanIcon, SpreadsheetIcon,
} from '../icons';
import { FadeLift } from '../motion';
import { waitingFile } from '../office';
import { lowSpace, newId, session, useApp, useWork } from '../session';
import { Draft, createUnlessCancelled } from '../session-core';
import { colour, radius, shadow } from '../theme';
import { Body, Button, Card, Choices, Field, Notice, Page, Row, Status, Strong } from '../ui';
import { updates } from '../updates';
import { saveWatch } from '../web-watch';
import { AddPaper } from './add-paper';
import { NewCompare } from './compare';
import { LostCard } from './lost';
import { PagePicture } from './page';
import { GoalPicker, PaperIntake, type Start } from './paper';
import { LockOffer } from './unlock';

export type QuickStart = 'camera' | 'file' | 'compare' | 'text';

const both = (key: 'home.example.du' | 'home.example.ons') => `${tables.en[key]} · ${tables.hi[key]}`;
export async function addDemo(goal: Goal, covered: boolean): Promise<{ ons: string; du: string }> {
  const set = newId(), ons = newId(), du = newId();
  const make = (id: string, kind: 'ons' | 'text', title: string, text: string) => newTextCase(id, kind, goal, title, 'Demo', text, undefined, [], set);
  await session.run((v) => v.createDemo({ id: set, bundle: DEMO_BUNDLE, position: 0 }, [
    make(newId(), 'text', `${tables.en['demo.survey']} · ${tables.hi['demo.survey']}`, surveyText),
    { ...newDuCase(du, both('home.example.du'), goal, covered), scenarioId: set },
    make(ons, 'ons', both('home.example.ons'), onsText),
  ]));
  return { ons, du };
}

type Step = 'source' | 'lock' | 'before' | 'text' | 'goal' | 'pages' | 'file' | 'compare';

export function Intake({ back, open, draftId, shared, file, quick }: { back: () => void; open: (id: string) => void; draftId?: string; shared?: string; file?: boolean; quick?: QuickStart }) {
  const { t, date, language } = useApp(), { busy, message, work } = useWork();
  const hi = language === 'hi';
  const [step, setStep] = useState<Step>(!file ? 'source' : waitingFile()?.for === 'pair' ? 'compare' : 'file');
  const [after, setAfter] = useState<'text' | 'file' | 'compare'>('text');
  const [choice, setChoice] = useState<Choice | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null), [tracking, setTracking] = useState(false);
  const [text, setText] = useState(''), [keep, setKeep] = useState(false), [at, setAt] = useState(0), [clear, setClear] = useState(false);
  const [paper, setPaper] = useState<Start | null>(null), next = useRef<Start | null>(null);
  const draft = useRef<Draft | null>(null), job = useRef<Job | null>(null), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quickFired = useRef(false);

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
  const addPaper = (what: Start) => () => work(async () => {
    if (!(await session.run((v) => v.settings()))['lockOffered'] && !session.lockOn) { next.current = what; return setStep('lock'); }
    setPaper(what);
  });
  useEffect(() => { if (shared) enter('text'); }, [shared]);
  const enter = (to: 'text' | 'file' | 'compare') => work(async () => {
    setAfter(to);
    const seen = await session.run((v) => v.settings());
    if (!seen['lockOffered'] && !session.lockOn) return setStep('lock');
    if (to === 'text') beforeText(seen); else setStep(to);
  });

  useEffect(() => {
    if (!quick || quickFired.current || draftId || shared || file) return;
    quickFired.current = true;
    if (quick === 'camera') addPaper('camera')();
    else if (quick === 'file') addPaper('file')();
    else if (quick === 'compare') enter('compare');
    else if (quick === 'text') enter('text');
  }, [quick, draftId, shared, file]);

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

  const save = (covered: boolean) => work(async () => {
    const mine = job.current, c = choice;
    if (!mine || !c || !goal) return;
    if (timer.current) clearTimeout(timer.current);
    const id = newId(), d = draft.current;
    if (c.from === 'text' && d?.keep) await session.run((v) => d.save(v));
    const made = c.from === 'text' ? newTextCase(id, 'text', goal, titleFrom(c.text), t('draft.yourText'), c.text, d?.keep ? d.id : undefined, await updates.here()) : null;
    const now = job.current ?? cancel(mine);
    if (!acceptResult(mine, { jobId: mine.id, attempt: 1, caseRevision: '0', sourceVersions: {}, permissionEpoch: 0, versions: mine.versions, operation: 'evaluate' }, { job: now, caseRevision: '0', caseDeleted: false, sourceVersions: {} }).accepted) return;
    if (!made) { const ids = await addDemo(goal, covered); return open(c.from === 'du' ? ids.du : ids.ons); }
    const r = await createUnlessCancelled(session, made, () => !!job.current?.cancelled);
    if (r !== 'saved') return back();
    d?.finish();
    if (tracking) await session.run((v) => saveWatch(v, id, 'wanted'));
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
      extra={<><Strong>{t('add.goal')}</Strong><Body>{t('add.goalText')}</Body><Choices id="goal" role="tab" chosen={goal} onChoose={setGoal} items={[{ key: 'explain', label: t('add.explain') }, { key: 'check', label: t('add.check') }]} /></>} />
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
      <Button id="text-next" label={t('common.continue')} disabled={!!problem || busy} onPress={() => begin({ from: 'text', text })} />
      {cancelButton}
    </Page>
  );
  if (step === 'goal' && choice) return (
    <GoalPicker
      goal={goal}
      onChoose={(g) => { setTracking(false); setGoal(g); }}
      onNext={() => (choice.from === 'du' ? setStep('pages') : save(false))}
      onCancel={stop}
      nextLabel={choice.from === 'du' ? t('add.review') : t('add.save')}
      nextId={choice.from === 'du' ? 'review' : 'save'}
      tracking={tracking}
      {...(choice.from === 'text' ? { onTrack: () => { setTracking(true); setGoal('check'); } } : {})}
      warn={warn}
      busy={busy}
    />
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

  return (
    <View style={s.screen}>
      <ScrollView style={s.fill} contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Full-bleed Emerald-Teal Top Band (inspired by Plus Kitchen ref 1) */}
        <View style={s.tealTop}>
          <View style={s.topNav}>
            <Pressable id-hint="back" accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={stop} style={s.backBtn} hitSlop={8}>
              <ChevronLeft size={22} color="#FFFFFF" />
            </Pressable>
            <View style={s.topBrand}>
              <Text style={s.topBrandText}>UnfoldIt</Text>
              <View style={s.mascotCircle}><BrandMark size={30} /></View>
            </View>
          </View>

          <Text style={s.tealEyebrow}>{t('add.eyebrow').toUpperCase()}</Text>
          <Text style={s.tealHeadline}>{t('add.title')}</Text>
          <View style={s.butterPill}>
            <Text style={s.butterText}>{hi ? 'निजी • केवल इसी फ़ोन पर' : 'Private · On this phone only'}</Text>
          </View>

          {/* Horizontal square action tiles (1st white, siblings frosted glass) */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tileStrip}>
          <Pressable testID="source-camera" accessibilityRole="button" onPress={addPaper('camera')} style={({ pressed }) => [s.actionTile, s.actionTileWhite, pressed && s.dim]}>
              <CameraIcon size={24} color={colour.text} />
              <Text numberOfLines={2} style={s.tileTextDark}>{hi ? 'फ़ोटो लें' : 'Take\nphoto'}</Text>
            </Pressable>

            <Pressable
              testID="source-file" accessibilityRole="button"
              onPress={addPaper('file')}
              style={({ pressed }) => [s.actionTile, s.actionTileGlass, pressed && s.dim]}
            >
              <FilePlusIcon size={24} color="#FFFFFF" />
              <Text numberOfLines={2} style={s.tileTextLight}>{hi ? 'फ़ाइल चुनें' : 'Pick\nPDF'}</Text>
            </Pressable>

            <Pressable
              testID="source-photos" accessibilityRole="button"
              onPress={addPaper('photos')}
              style={({ pressed }) => [s.actionTile, s.actionTileGlass, pressed && s.dim]}
            >
              <ImageIcon size={24} color="#FFFFFF" />
              <Text numberOfLines={2} style={s.tileTextLight}>{hi ? 'तस्वीरें' : 'Photo\nalbum'}</Text>
            </Pressable>

            <Pressable
              testID="source-paste" accessibilityRole="button"
              onPress={() => enter('text')}
              style={({ pressed }) => [s.actionTile, s.actionTileGlass, pressed && s.dim]}
            >
              <NotebookPenIcon size={24} color="#FFFFFF" />
              <Text numberOfLines={2} style={s.tileTextLight}>{hi ? 'लेख लिखें' : 'Paste\ntext'}</Text>
            </Pressable>
          </ScrollView>
        </View>

        {/* Darker Teal Stacked Rows (ref 1 bottom section of teal band) */}
        <View style={s.tealDarkBand}>
          <Pressable testID="source-office" accessibilityRole="button" onPress={() => enter('file')} style={({ pressed }) => [s.bandRow, pressed && s.dim]}>
            <View style={s.bandIcon}><SpreadsheetIcon size={19} color="#FFFFFF" /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.bandTitle}>{t('file.source')}</Text>
              <Text style={s.bandSub}>{hi ? 'मूल फ़ाइल वैसी ही रहती है' : 'DOCX, XLSX or PPTX kept intact'}</Text>
            </View>
            <ArrowRightIcon size={18} color="#FFFFFF" />
          </Pressable>
          <View style={s.bandDivider} />
          <Pressable testID="source-compare" accessibilityRole="button" onPress={() => enter('compare')} style={({ pressed }) => [s.bandRow, pressed && s.dim]}>
            <View style={s.bandIcon}><CompareIcon size={19} color="#FFFFFF" /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.bandTitle}>{t('compare.source')}</Text>
              <Text style={s.bandSub}>{t('compare.sourceText')}</Text>
            </View>
            <ArrowRightIcon size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Clean White Sample Cases Section */}
        <View style={s.whiteSection}>
          {warn}
          <Text style={s.samplesTitle}>{hi ? 'उदाहरण आज़माएँ' : 'Sample cases'}</Text>
          <Text style={s.samplesSub}>{hi ? 'अपना कागज़ जोड़ने से पहले देखें कि यह कैसे काम करता है' : 'Try a ready-made document first'}</Text>

          <FadeLift delay={60} style={{ gap: 11, marginTop: 6 }}>
            <Pressable testID="source-du" accessibilityRole="button" onPress={() => begin({ from: 'du', covered: false })} style={({ pressed }) => [s.sampleCard, pressed && s.dim]}>
              <View style={[s.sampleBadge, { backgroundColor: colour.good }]}><BookOpenIcon size={21} color={colour.teal} /></View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.sampleName}>{t('add.du')}</Text>
                <Text numberOfLines={2} style={s.sampleDesc}>{t('add.duText')}</Text>
              </View>
              <View style={s.coralPill}><Text style={s.coralPillText}>{hi ? 'खोलें' : 'Open'}</Text></View>
            </Pressable>

            <Pressable testID="source-covered" accessibilityRole="button" onPress={() => begin({ from: 'du', covered: true })} style={({ pressed }) => [s.sampleCard, pressed && s.dim]}>
              <View style={[s.sampleBadge, { backgroundColor: colour.honey }]}><EyeOffIcon size={21} color={colour.attentionAccent} /></View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.sampleName}>{t('add.duCovered')}</Text>
                <Text numberOfLines={2} style={s.sampleDesc}>{t('add.duCoveredText')}</Text>
              </View>
              <View style={s.coralPill}><Text style={s.coralPillText}>{hi ? 'खोलें' : 'Open'}</Text></View>
            </Pressable>

            <Pressable testID="source-ons" accessibilityRole="button" onPress={() => begin({ from: 'ons' })} style={({ pressed }) => [s.sampleCard, pressed && s.dim]}>
              <View style={[s.sampleBadge, { backgroundColor: colour.indigoBg }]}><FileIcon size={21} color={colour.indigo} /></View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.sampleName}>{t('add.ons')}</Text>
                <Text numberOfLines={2} style={s.sampleDesc}>{t('add.onsText')}</Text>
              </View>
              <View style={s.coralPill}><Text style={s.coralPillText}>{hi ? 'खोलें' : 'Open'}</Text></View>
            </Pressable>
          </FadeLift>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar (inspired by Plus Kitchen ref 1) */}
      <View style={s.stickyFooter}>
        <Pressable accessibilityRole="button" onPress={stop} style={s.footerLeft}>
          <Text style={s.footerHint}>{hi ? 'अभी नहीं?' : 'Changed your mind?'}</Text>
          <Text style={s.footerLink}>{t('common.cancel')}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={addPaper('camera')}
          style={({ pressed }) => [s.footerCta, pressed && s.dim]}
        >
          <ScanIcon size={18} color="#FFFFFF" />
          <Text style={s.footerCtaText}>{hi ? 'स्कैन करें' : 'Scan now'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.card },
  fill: { flex: 1 },
  scroll: { paddingBottom: 24 },
  tealTop: { backgroundColor: colour.teal, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 22 },
  topNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  topBrand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topBrandText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  mascotCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tealEyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: '#CBECE4' },
  tealHeadline: { fontSize: 33, lineHeight: 39, fontWeight: '800', letterSpacing: -0.8, color: '#FFFFFF', marginTop: 4 },
  butterPill: { alignSelf: 'flex-start', backgroundColor: colour.butter, borderRadius: radius.pill, paddingHorizontal: 13, paddingVertical: 5, marginTop: 10, marginBottom: 20 },
  butterText: { fontSize: 12, fontWeight: '800', color: colour.butterInk },
  tileStrip: { flexDirection: 'row', gap: 10, paddingRight: 16 },
  actionTile: { width: 92, height: 98, borderRadius: radius.md, padding: 11, justifyContent: 'space-between' },
  actionTileWhite: { backgroundColor: '#FFFFFF', ...shadow.card },
  actionTileGlass: { backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)' },
  tileTextDark: { fontSize: 13, lineHeight: 16, fontWeight: '800', color: colour.text },
  tileTextLight: { fontSize: 13, lineHeight: 16, fontWeight: '700', color: '#FFFFFF' },

  tealDarkBand: { backgroundColor: colour.tealDark, paddingHorizontal: 20, paddingVertical: 6 },
  bandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  bandIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  bandTitle: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  bandSub: { fontSize: 12.5, color: '#BEE3DA', marginTop: 1 },
  bandDivider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.18)' },

  whiteSection: { backgroundColor: colour.card, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 16, gap: 6 },
  samplesTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4, color: colour.text },
  samplesSub: { fontSize: 13.5, color: colour.soft, marginBottom: 4 },
  sampleCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colour.page, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 14 },
  sampleBadge: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  sampleName: { fontSize: 15.5, fontWeight: '800', color: colour.text },
  sampleDesc: { fontSize: 12.5, lineHeight: 17, color: colour.soft },
  coralPill: { backgroundColor: colour.coral, paddingHorizontal: 13, paddingVertical: 7, borderRadius: radius.pill },
  coralPillText: { fontSize: 12.5, fontWeight: '800', color: '#FFFFFF' },

  stickyFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, backgroundColor: colour.card, borderTopWidth: 1, borderTopColor: colour.line, ...shadow.bar },
  footerLeft: { gap: 1 },
  footerHint: { fontSize: 12, color: colour.muted },
  footerLink: { fontSize: 14.5, fontWeight: '800', color: colour.text, textDecorationLine: 'underline' },
  footerCta: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colour.coral, paddingHorizontal: 22, paddingVertical: 13, borderRadius: radius.pill, ...shadow.fab },
  footerCtaText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  dim: { opacity: 0.84, transform: [{ scale: 0.97 }] },
});
