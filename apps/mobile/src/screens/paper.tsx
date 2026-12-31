/** Adding a paper: clear Goal picker, pro Camera scanner with framing brackets & round shutter, crisp Keep choice. */
import { fusePage, judgePage, markMissing, type PageTransform, type RawPage } from '@unfoldit/core';
import type { Goal, Keep, StagedPage } from '@unfoldit/store';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Linking, PanResponder, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import native, { CameraPane, SealedPage, type CameraHint, type CameraRef, type Refused } from '../../modules/vault/src/capture';
import { bring, isPaper, readingJob, retake, savePaper, sweep, type Better } from '../capture';
import type { AgentMode } from '../agent/session';
import { withVision, wouldHelp } from '../vision';
import { chosenMode, onlyPublic, reachAgent } from './agent';
import type { ReadingJob } from '../capture-core';
import type { Key } from '../i18n';
import { ArrowRightIcon, BookOpenIcon, CheckIcon, ChevronLeft, CircleCheckIcon, CloseIcon, LockIcon, ShieldIcon } from '../icons';
import { configuredAgentHost } from '../agent/gateway';
import { watchWords } from '../i18n/web-watch';
import { saveWatch } from '../web-watch';
import { newId, session, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { Body, Button, Card, Choices, Notice, Page, Row, Status, Strong } from '../ui';
import { LostCard } from './lost';

export type Start = 'camera' | 'file' | 'photos' | 'waiting';
type Step = 'goal' | 'camera' | 'pages' | 'crop' | 'keep';
const verdict = (raw: RawPage) => judgePage(raw.measures, markMissing(fusePage(raw), raw.measures, raw.transform));

/** Shared visual Goal Picker used by both Intake & PaperIntake. */
export function GoalPicker({
  goal,
  onChoose,
  onNext,
  onCancel,
  nextLabel,
  nextId = 'paper-begin',
  warn,
  tracking = false,
  onTrack,
  privateNote,
  busy,
}: {
  goal: Goal | null;
  onChoose: (g: Goal) => void;
  onNext: () => void;
  onCancel: () => void;
  nextLabel: string;
  nextId?: string;
  warn?: React.ReactNode;
  tracking?: boolean;
  onTrack?: () => void;
  privateNote?: string;
  busy?: boolean;
}) {
  const { t, language } = useApp();
  const hi = language === 'hi', explain = goal === 'explain' && !tracking, check = goal === 'check' && !tracking;
  return (
    <View style={s.goalScreen}>
      <ScrollView style={s.fill} contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <View style={s.goalHeader}>
          <Pressable testID="cancel" accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={onCancel} style={s.backCircle} hitSlop={8}>
            <ChevronLeft size={21} color="#FFFFFF" />
          </Pressable>
          <Text style={s.goalEyebrow}>{hi ? 'चरण 1' : 'STEP 1 OF 2'}</Text>
          <Text style={s.goalTitle}>{t('add.goal')}</Text>
          <Text style={s.goalSub}>{t('add.goalText')}</Text>
        </View>

        <View style={s.goalBody}>
          {warn}

          <Pressable
            testID="goal-explain" accessibilityRole="radio" accessibilityState={{ checked: explain, selected: explain }}
            onPress={() => onChoose('explain')}
            style={({ pressed }) => [s.goalCard, explain && s.goalCardOn, pressed && s.dim]}
          >
            <View style={[s.goalIcon, { backgroundColor: explain ? colour.teal : colour.good }]}>
              <BookOpenIcon size={22} color={explain ? '#FFFFFF' : colour.teal} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <View style={s.goalCardTop}>
                <Text style={s.goalCardTitle}>{t('add.explain')}</Text>
                <View style={[s.checkRing, explain && s.checkRingOn]}>
                  {explain && <CheckIcon size={12} color="#FFFFFF" />}
                </View>
              </View>
              <Text style={s.goalCardDesc}>{t('add.explainText')}</Text>
            </View>
          </Pressable>

          <Pressable
            testID="goal-check" accessibilityRole="radio" accessibilityState={{ checked: check, selected: check }}
            onPress={() => onChoose('check')}
            style={({ pressed }) => [s.goalCard, check && s.goalCardOn, pressed && s.dim]}
          >
            <View style={[s.goalIcon, { backgroundColor: check ? colour.coral : colour.peach }]}>
              <CircleCheckIcon size={22} color={check ? '#FFFFFF' : colour.coral} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <View style={s.goalCardTop}>
                <Text style={s.goalCardTitle}>{t('add.check')}</Text>
                <View style={[s.checkRing, check && s.checkRingOnCoral]}>
                  {check && <CheckIcon size={12} color="#FFFFFF" />}
                </View>
              </View>
              <Text style={s.goalCardDesc}>{t('add.checkText')}</Text>
            </View>
          </Pressable>

          {onTrack && configuredAgentHost && (
            <Pressable
              testID="goal-track" accessibilityRole="radio" accessibilityState={{ checked: tracking, selected: tracking }}
              onPress={onTrack}
              style={({ pressed }) => [s.goalCard, tracking && s.goalCardOn, pressed && s.dim]}
            >
              <View style={[s.goalIcon, { backgroundColor: tracking ? colour.teal : colour.good }]}>
                <ShieldIcon size={20} color={tracking ? '#FFFFFF' : colour.teal} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={s.goalCardTop}>
                  <Text style={s.goalCardTitle}>{t('add.track')}</Text>
                  <View style={[s.checkRing, tracking && s.checkRingOn]}>
                    {tracking && <CheckIcon size={12} color="#FFFFFF" />}
                  </View>
                </View>
                <Text style={s.goalCardDesc}>{watchWords(language)('goal')}</Text>
              </View>
            </Pressable>
          )}

          {privateNote && (
            <View style={s.privateChip}>
              <LockIcon size={15} color={colour.teal} />
              <Text style={s.privateChipText}>{privateNote}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={s.goalFooter}>
        <Pressable accessibilityRole="button" onPress={onCancel} style={s.cancelBtn}>
          <Text style={s.cancelText}>{t('common.cancel')}</Text>
        </Pressable>
        <Pressable
          testID={nextId} accessibilityRole="button" disabled={!goal || busy}
          onPress={onNext}
          style={({ pressed }) => [s.nextBtn, (!goal || busy) && s.nextDisabled, pressed && !!goal && s.dim]}
        >
          <Text style={s.nextText}>{nextLabel}</Text>
          <ArrowRightIcon size={16} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}

export function PaperIntake({ start, draftId, back, open }: { start?: Start; draftId?: string; back: () => void; open: (id: string) => void }) {
  const { t } = useApp(), { busy, message, work } = useWork();
  const [step, setStep] = useState<Step>('goal'), [goal, setGoal] = useState<Goal | null>(null), [tracking, setTracking] = useState(false), [keep, setKeep] = useState<Keep>('original');
  const [pages, setPages] = useState<StagedPage[]>([]), [refused, setRefused] = useState<Refused | null>(null), [reading, setReading] = useState(false), [paused, setPaused] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const id = useRef(draftId ?? newId()), job = useRef<ReadingJob | null>(null), gone = useRef(false);

  const load = async () => { const r = await session.run((v) => v.stagedPages(id.current)); if (!gone.current) setPages(r.pages); return r.pages; };
  const better = useRef<Better | null>(null), [offer, setOffer] = useState<'ask' | 'public' | 'done' | null>(null), [mode, setMode] = useState<AgentMode>('off'), [trouble, setTrouble] = useState(false);
  useEffect(() => { chosenMode().then(async (m) => { setMode(m); if (await onlyPublic(m)) setOffer((now) => now ?? 'public'); }).catch(() => undefined); }, []);
  /** The pictures go to Sarvam only after this tap, and only the pages of this paper. */
  const readBetter = (isPrivate: boolean) => work(async () => {
    const signal = AbortSignal.timeout(240_000), first = await reachAgent(signal, isPrivate);
    if ('failed' in first) { if (first.failed === 'public-only') setOffer('public'); else { setTrouble(true); setOffer('done'); } return; }
    setTrouble(false); setOffer('done');
    better.current = async (file, page, raw) => {
      const way = await reachAgent(signal, isPrivate);
      const picture = 'failed' in way || !way.senses ? null : await native.pagePicture(file, page, raw.transform);
      const seen = 'failed' in way || !way.senses || !picture ? { failed: 'off' as const } : await way.senses.look(picture, [raw.latin, raw.devanagari].some((r) => r.state === 'done' && r.lines.some((l) => /[\u0900-\u097F]/.test(l.text))) ? 'hi' : 'en');
      if ('failed' in seen) { if (!gone.current) setTrouble(true); return raw; }
      return withVision(raw, seen.lines);
    };
    for (const p of pages) await session.run((v) => v.changePages(id.current, { pageId: p.pageId, transform: p.transform }));
    await load(); readOn();
  });
  const read = async () => {
    if (gone.current) return;
    job.current?.cancel();
    const mine = await session.run(async (v) => readingJob(v, id.current, better.current));
    job.current = mine; setReading(true); setPaused(null);
    try {
      const end = await mine.run(() => { load().catch(() => undefined); });
      if (gone.current || job.current !== mine) return;
      await load();
      if (end === 'paused') setPaused(mine.pausedFor ?? 'busy');
    } finally { if (!gone.current && job.current === mine) setReading(false); }
  };
  const readOn = () => { read().catch(() => { if (!gone.current) setReading(false); }); };

  useEffect(() => () => { gone.current = true; job.current?.cancel(); }, []);
  useEffect(() => {
    if (!draftId) return;
    work(async () => {
      const d = (await session.run((v) => v.staged())).find((x) => x.id === draftId);
      if (!d || !isPaper(d.payload)) return back();
      setGoal(d.payload.goal); setStep('pages'); await load(); readOn();
    });
  }, [draftId]);

  const stop = () => work(async () => {
    job.current?.cancel();
    await session.run((v) => v.cancelStaged(id.current)); await session.run(sweep);
    if (start === 'waiting') for (const x of native.shares()) await native.letGo(x.picked);
    back();
  });
  const stepBack = () => { if (step === 'crop' || step === 'keep' || (step === 'camera' && pages.length)) { setTarget(null); setStep('pages'); } else stop(); };
  const backRef = useRef(stepBack); backRef.current = stepBack;
  useEffect(() => { const press = BackHandler.addEventListener('hardwareBackPress', () => { backRef.current(); return true; }); return () => press.remove(); }, []);

  const take = async (picked: readonly string[], why: Refused | null = null) => {
    setStep('pages');
    const r = await bring(id.current, picked) ?? why;
    setRefused(r);
    if ((await load()).length) readOn(); else if (!r) setStep('goal');
  };
  const from = (what: Start) => work(async () => {
    setRefused(null);
    if (what === 'camera') return setStep('camera');
    if (what === 'waiting') return take(native.shares().map((x) => x.picked));
    const got = what === 'file' ? await native.pickFile() : await native.pickPhotos(20);
    if (got && (got.picked.length || got.refused)) await take(got.picked, got.refused);
  });
  const begin = () => work(async () => { await session.run((v) => v.stage(id.current, { paper: true, goal })); from(start ?? 'file'); });
  const change = (c: Parameters<Parameters<Parameters<typeof session.run>[0]>[0]['changePages']>[1]) => work(async () => { await session.run((v) => v.changePages(id.current, c)); await session.run(sweep); if ((await load()).some((p) => p.state === 'waiting')) readOn(); });
  const move = (at: number, by: number) => { const ids = pages.map((p) => p.pageId), [x] = ids.splice(at, 1); ids.splice(at + by, 0, x!); change({ order: ids }); };

  const warn = <>{message && <Notice>{t(message)}</Notice>}{refused && <Notice id="paper-refused">{t(`paper.no.${refused}` as Key)}</Notice>}</>;
  const cancelButton = <Button id="cancel" quiet label={t('common.cancel')} onPress={stop} />;
  const others = (
    <Row>
      <Button id="paper-more-camera" quiet label={t('paper.camera')} disabled={busy} onPress={() => from('camera')} />
      <Button id="paper-more-file" quiet label={t('paper.file')} disabled={busy} onPress={() => from('file')} />
      <Button id="paper-more-photos" quiet label={t('paper.photos')} disabled={busy} onPress={() => from('photos')} />
    </Row>
  );

  if (step === 'camera') return (
    <Camera one={target !== null} others={others} stop={stepBack} done={(picked) => work(async () => {
      const page = target; setTarget(null);
      if (page && picked[0]) { setStep('pages'); setRefused(await retake(id.current, page, picked[0])); await load(); readOn(); } else await take(picked);
    })} />
  );
  const cropped = pages.find((p) => p.pageId === target);
  if (step === 'crop' && cropped?.fileId) return <Crop page={cropped} done={(transform) => { setStep('pages'); setTarget(null); if (transform) change({ pageId: cropped.pageId, transform }); }} />;
  if (step === 'goal') return (
    <GoalPicker
      goal={goal}
      onChoose={(g) => { setTracking(false); setGoal(g); }}
      tracking={tracking}
      onTrack={() => { setTracking(true); setGoal('check'); }}
      onNext={begin}
      onCancel={stop}
      nextLabel={t('common.continue')}
      nextId="paper-begin"
      privateNote={t('paper.private')}
      busy={busy}
      warn={<>{warn}{refused && others}</>}
    />
  );
  if (step === 'keep') return (
    <Page eyebrow={t('add.eyebrow')} title={t('paper.keepTitle')}>
      {warn}
      <Choices id="keep" role="tab" chosen={keep} onChoose={setKeep} items={(['original', 'pages', 'words'] as const).map((k) => ({ key: k, label: t(`paper.keep.${k}`) }))} />
      <Card><Body>{t(`paper.keepText.${keep}`)}</Body></Card>
      <LostCard><Body>{t('paper.keepLocked')}</Body></LostCard>
      <Button id="paper-save" label={busy ? t('common.working') : t('add.save')} disabled={busy} onPress={() => work(async () => { const r = await savePaper(id.current, goal ?? 'explain', keep, () => gone.current); if (r) { if (tracking) await session.run((v) => saveWatch(v, r.id, 'wanted')); open(r.id); } else back(); })} />
      <Button id="paper-back" quiet label={t('paper.pages')} disabled={busy} onPress={() => setStep('pages')} />
    </Page>
  );
  const done = pages.filter((p) => p.state !== 'waiting').length;
  return (
    <Page eyebrow={t('add.eyebrow')} title={t('paper.pages')}>
      {warn}
      {!pages.length && busy && <Body id="paper-bringing">{t('paper.bringing')}</Body>}
      {reading && done < pages.length && <Notice id="paper-progress">{t('paper.reading', { number: done + 1, count: pages.length })}</Notice>}
      {pages.length > 0 && done === pages.length && <Status id="paper-all-read" sign="✓" words={t('paper.allRead')} />}
      {paused && <Card tone="attention" title={t('paper.paused')}><Body>{t(`paper.paused.${paused}` as Key)}</Body><Button id="paper-go-on" label={t('paper.goOn')} onPress={readOn} /></Card>}
      {pages.length > 0 && <Button id="paper-next" label={t('paper.next')} disabled={busy || done < pages.length} onPress={() => setStep('keep')} />}
      {trouble && <Notice id="better-failed">{t('simple.betterFailed')}</Notice>}
      {mode !== 'off' && offer !== 'done' && pages.length > 0 && done === pages.length && pages.some((p) => p.raw && wouldHelp(p.raw, markMissing(fusePage(p.raw), p.raw.measures, p.raw.transform).lines.filter((l) => l.state !== 'read').length)) && (
        <Card id="better" tone="good" title={t('simple.better')}>
          <Body>{t('simple.betterText')}</Body>
          {offer === 'public' && <Strong>{t('simple.publicFirst')}</Strong>}
          <Button id="better-yes" label={t(offer === 'public' || mode === 'public' ? 'simple.betterPublic' : 'simple.betterYes')} disabled={busy} onPress={() => readBetter(offer !== 'public' && mode !== 'public')} />
          <Button id="better-no" quiet label={t('common.notNow')} onPress={() => setOffer('done')} />
        </Card>
      )}
      {pages.map((p, i) => {
        const seen = p.raw ? verdict(p.raw) : null, found = seen?.problems ?? [];
        return (
          <Card key={p.pageId} id={`paper-page-${i + 1}`} tone={p.state === 'problem' || found.length ? 'attention' : 'card'} title={t('paper.page', { number: i + 1 })}>
            <Status id={`paper-state-${i + 1}`} sign={p.state === 'read' ? '✓' : p.state === 'problem' ? '●' : '…'} words={t(`paper.state.${p.state}`)} />
            {found.length > 0 && <Body id={`paper-issue-${i + 1}`}>{t('paper.issue', { words: found.map((k) => t(`paper.issue.${k}`)).join(', ') })}</Body>}
            {p.fileId && <Picture page={p} marks={seen?.where && found.length ? [seen.where] : []} />}
            <Row>
              <Button id={`paper-turn-${i + 1}`} quiet label={t('paper.turn')} disabled={busy} onPress={() => change({ pageId: p.pageId, transform: { turn: ((p.transform.turn + 90) % 360) as PageTransform['turn'], corners: null } })} />
              <Button id={`paper-crop-${i + 1}`} quiet label={t('paper.crop')} disabled={busy} onPress={() => { setTarget(p.pageId); setStep('crop'); }} />
              <Button id={`paper-retake-${i + 1}`} quiet label={t('paper.retake')} disabled={busy} onPress={() => { setTarget(p.pageId); setStep('camera'); }} />
              {i > 0 && <Button id={`paper-up-${i + 1}`} quiet label={t('paper.up')} disabled={busy} onPress={() => move(i, -1)} />}
              {i < pages.length - 1 && <Button id={`paper-down-${i + 1}`} quiet label={t('paper.down')} disabled={busy} onPress={() => move(i, 1)} />}
              <Button id={`paper-remove-${i + 1}`} quiet label={t('paper.remove')} disabled={busy} onPress={() => change({ remove: p.pageId })} />
            </Row>
          </Card>
        );
      })}
      <Strong>{t('paper.add')}</Strong>
      {others}
      {cancelButton}
    </Page>
  );
}

function Picture({ page, marks }: { page: StagedPage; marks: readonly (readonly [number, number, number, number])[] }) {
  const [ratio, setRatio] = useState(1.41), { width } = useWindowDimensions(), w = Math.min(width - 80, 360);
  return <SealedPage fileId={page.fileId!} page={page.filePage} transform={page.transform} marks={marks} style={{ width: w, height: w * ratio, backgroundColor: colour.page }} onDrawn={(e) => setRatio(e.nativeEvent.height / e.nativeEvent.width)} />;
}

const FULL: [number, number][] = [[0.04, 0.04], [0.96, 0.04], [0.96, 0.96], [0.04, 0.96]];
function Crop({ page, done }: { page: StagedPage; done: (t: PageTransform | null) => void }) {
  const { t } = useApp(), { width } = useWindowDimensions(), [ratio, setRatio] = useState(1.41);
  const [corners, setCorners] = useState<[number, number][]>(() => page.transform.corners?.map((c) => [c[0], c[1]] as [number, number]) ?? FULL);
  const w = Math.min(width - 60, 420), h = w * ratio, now = useRef({ corners, w, h }); now.current = { corners, w, h };
  const hands = useRef([0, 1, 2, 3].map((i) => {
    let from: [number, number] = [0, 0];
    const side = (v: number, high: boolean) => (high ? Math.min(1, Math.max(0.55, v)) : Math.max(0, Math.min(0.45, v)));
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { from = now.current.corners[i]!; },
      onPanResponderMove: (_, g) => setCorners((c) => c.map((x, k) => (k === i ? [side(from[0] + g.dx / now.current.w, i === 1 || i === 2), side(from[1] + g.dy / now.current.h, i > 1)] : x))),
    });
  })).current;
  return (
    <View style={s.crop}>
      <Body>{t('paper.cropText')}</Body>
      <View style={{ width: w, height: h }}>
        <SealedPage fileId={page.fileId!} page={page.filePage} transform={{ turn: page.transform.turn, corners: null }} marks={[]} style={{ width: w, height: h }} onDrawn={(e) => setRatio(Math.min(1.5, e.nativeEvent.height / e.nativeEvent.width))} />
        {corners.map(([x, y], i) => <View key={i} {...hands[i]!.panHandlers} testID={`crop-corner-${i + 1}`} accessibilityLabel={t('paper.corner', { number: i + 1 })} style={[s.hand, { left: x * w - 24, top: y * h - 24 }]}><View style={s.dot} /></View>)}
      </View>
      <Row>
        <Button id="crop-done" label={t('paper.cropDone')} onPress={() => done({ turn: page.transform.turn, corners })} />
        <Button id="crop-none" quiet label={t('paper.cropNone')} onPress={() => done({ turn: page.transform.turn, corners: null })} />
        <Button id="crop-back" quiet label={t('common.cancel')} onPress={() => done(null)} />
      </Row>
    </View>
  );
}

/** Pro-grade document scanner camera UI: frosted top bar, framing corners, live status pill, circular shutter. */
function Camera({ one, others, stop, done }: { one: boolean; others: React.ReactNode; stop: () => void; done: (picked: string[]) => void }) {
  const { t } = useApp();
  const [may, setMay] = useState<'yes' | 'no' | 'never' | null>(null);
  const [hint, setHint] = useState<CameraHint | null>(null);
  const [torch, setTorch] = useState(false);
  const [taken, setTaken] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const camera = useRef<CameraRef>(null);

  useEffect(() => { native.cameraAllowed().then((a) => (a === 'no' ? native.askCamera() : a)).then(setMay, () => setMay('never')); }, []);
  if (may === null) return <Page title={t('paper.camera')}><Body>{t('common.working')}</Body></Page>;
  if (may !== 'yes') return (
    <Page title={t('paper.noCamera')}>
      <Body id="no-camera">{t('paper.noCameraText')}</Body>
      {may === 'no' ? <Button id="camera-allow" label={t('paper.allow')} onPress={() => { native.askCamera().then(setMay, () => setMay('never')); }} /> : <Button id="camera-settings" label={t('paper.settings')} onPress={() => { void Linking.openSettings(); }} />}
      {others}
      <Button id="camera-stop" quiet label={t('common.cancel')} onPress={stop} />
    </Page>
  );

  const shoot = async () => {
    setBusy(true); setFailed(false);
    try {
      const r = await camera.current?.take();
      if (!r) return setFailed(true);
      if (one) return done([r.picked]);
      setTaken((x) => [...x, r.picked]);
    } catch { setFailed(true); } finally { setBusy(false); }
  };
  const dotColor = failed ? colour.coral : hint === 'ready' ? '#34D399' : colour.butter;
  return (
    <View style={s.camera}>
      <CameraPane ref={camera} torch={torch} style={s.pane} onHint={(e) => setHint(e.nativeEvent.hint)} />

      {/* Framing guide corners */}
      <View pointerEvents="none" style={s.frame}>
        <View style={[s.corner, s.cTL]} />
        <View style={[s.corner, s.cTR]} />
        <View style={[s.corner, s.cBL]} />
        <View style={[s.corner, s.cBR]} />
      </View>

      {/* Top frosted overlay bar */}
      <View style={s.camTop}>
        <Pressable testID="camera-stop" accessibilityRole="button" accessibilityLabel={t('common.cancel')} onPress={() => { for (const p of taken) void native.letGo(p); stop(); }} style={s.camCircle}>
          <CloseIcon size={19} color="#FFFFFF" />
        </Pressable>
        {taken.length > 0 && (
          <View style={s.countPill}><Text style={s.countText}>{`${taken.length} ${taken.length === 1 ? 'page' : 'pages'}`}</Text></View>
        )}
        <Pressable testID="camera-torch" accessibilityRole="button" accessibilityLabel={t(torch ? 'paper.torchOff' : 'paper.torchOn')} onPress={() => setTorch(!torch)} style={[s.camPill, torch && s.camPillOn]}>
          <Text style={[s.camPillText, torch && { color: colour.butterInk }]}>{t(torch ? 'paper.torchOff' : 'paper.torchOn')}</Text>
        </Pressable>
      </View>

      {/* Bottom shutter dock */}
      <View style={s.camBottom}>
        <View style={s.hintPill}>
          <View style={[s.hintDot, { backgroundColor: dotColor }]} />
          <Text testID="camera-hint" accessibilityLiveRegion="polite" style={s.hintText}>
            {failed ? t('paper.takeFailed') : hint ? t(`paper.hint.${hint}`) : t('common.working')}
          </Text>
        </View>

        <View style={s.shutterRow}>
          <View style={s.shutterSide}>
            <Pressable accessibilityRole="button" onPress={() => { for (const p of taken) void native.letGo(p); stop(); }}>
              <Text style={s.camLink}>{t('common.cancel')}</Text>
            </Pressable>
          </View>

          <Pressable
            testID="camera-take"
            accessibilityRole="button"
            accessibilityLabel={t('paper.take')}
            disabled={busy}
            onPress={() => { void shoot(); }}
            style={({ pressed }) => [s.shutterOuter, (pressed || busy) && s.dim]}
          >
            <View style={[s.shutterInner, busy && { backgroundColor: colour.butter }]} />
          </Pressable>

          <View style={[s.shutterSide, { alignItems: 'flex-end' }]}>
            {taken.length > 0 && (
              <Pressable testID="camera-done" accessibilityRole="button" disabled={busy} onPress={() => done(taken)} style={s.donePill}>
                <Text style={s.donePillText}>{`Done (${taken.length})`}</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  goalScreen: { flex: 1, backgroundColor: colour.page },
  goalHeader: { backgroundColor: colour.teal, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 24, gap: 8, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, ...shadow.deck },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  goalEyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: '#CBECE4' },
  goalTitle: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.6, color: '#FFFFFF' },
  goalSub: { fontSize: 14, lineHeight: 20, color: '#D3EFE8' },
  goalBody: { paddingHorizontal: 18, paddingTop: 20, gap: 12 },
  goalCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colour.line, padding: 16, ...shadow.card },
  goalCardOn: { borderColor: colour.teal, backgroundColor: '#F5FBF8' },
  goalCardDisabled: { backgroundColor: colour.subtle, opacity: 0.72 },
  goalIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  goalCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  goalCardTitle: { fontSize: 17, fontWeight: '800', color: colour.text },
  goalCardDesc: { fontSize: 13.5, lineHeight: 19, color: colour.soft },
  checkRing: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colour.line, alignItems: 'center', justifyContent: 'center' },
  checkRingOn: { backgroundColor: colour.teal, borderColor: colour.teal },
  checkRingOnCoral: { backgroundColor: colour.coral, borderColor: colour.coral },
  soonPill: { backgroundColor: colour.track, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3 },
  soonText: { fontSize: 11, fontWeight: '700', color: colour.muted },
  privateChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colour.good, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, marginTop: 4 },
  privateChipText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '600', color: colour.goodText },
  goalFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 12, backgroundColor: colour.card, borderTopWidth: 1, borderTopColor: colour.line, ...shadow.bar },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 10 },
  cancelText: { fontSize: 14.5, fontWeight: '700', color: colour.soft },
  nextBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colour.coral, paddingHorizontal: 22, paddingVertical: 13, borderRadius: radius.pill, ...shadow.fab },
  nextDisabled: { opacity: 0.4, elevation: 0 },
  nextText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  dim: { opacity: 0.84, transform: [{ scale: 0.97 }] },

  crop: { flex: 1, padding: 24, gap: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colour.page },
  hand: { position: 'absolute', width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 26, height: 26, borderRadius: 13, borderWidth: 4, borderColor: colour.teal, backgroundColor: 'rgba(255,255,255,0.85)' },

  camera: { flex: 1, backgroundColor: '#000' },
  pane: { flex: 1 },
  frame: { position: 'absolute', top: 96, left: 28, right: 28, bottom: 206 },
  corner: { position: 'absolute', width: 28, height: 28, borderColor: 'rgba(255,255,255,0.85)' },
  cTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  cTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  cBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  cBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  camTop: { position: 'absolute', top: 18, left: 18, right: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  camCircle: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.48)', alignItems: 'center', justifyContent: 'center' },
  countPill: { backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill },
  countText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  camPill: { backgroundColor: 'rgba(0,0,0,0.48)', paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill },
  camPillOn: { backgroundColor: colour.butter },
  camPillText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  camBottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 14, paddingBottom: 28, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', gap: 18 },
  hintPill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill },
  hintDot: { width: 8, height: 8, borderRadius: 4 },
  hintText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  shutterRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  shutterSide: { flex: 1 },
  camLink: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  shutterOuter: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFFFFF' },
  donePill: { backgroundColor: colour.coral, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill },
  donePillText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
});
