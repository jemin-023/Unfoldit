/** Adding a paper: why, bring it, look at the pages while they are read, choose what to keep, save. */
import { fusePage, judgePage, markMissing, type PageTransform, type RawPage } from '@unfoldit/core';
import type { Goal, Keep, StagedPage } from '@unfoldit/store';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Linking, PanResponder, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import native, { CameraPane, SealedPage, type CameraHint, type CameraRef, type Refused } from '../../modules/vault/src/capture';
import { bring, isPaper, readingJob, retake, savePaper, sweep, type Better } from '../capture';
import type { AgentMode } from '../agent/session';
import { withVision, wouldHelp } from '../vision';
import { chosenMode, onlyPublic, reachAgent } from './agent';
import type { ReadingJob } from '../capture-core';
import type { Key } from '../i18n';
import { newId, session, useApp, useWork } from '../session';
import { colour } from '../theme';
import { Body, Button, Card, Choices, Notice, Page, Row, Status, Strong } from '../ui';
import { LostCard } from './lost';

export type Start = 'camera' | 'file' | 'photos' | 'waiting';
type Step = 'goal' | 'camera' | 'pages' | 'crop' | 'keep';
const verdict = (raw: RawPage) => judgePage(raw.measures, markMissing(fusePage(raw), raw.measures, raw.transform));

export function PaperIntake({ start, draftId, back, open }: { start?: Start; draftId?: string; back: () => void; open: (id: string) => void }) {
  const { t } = useApp(), { busy, message, work } = useWork();
  const [step, setStep] = useState<Step>('goal'), [goal, setGoal] = useState<Goal | null>('explain'), [keep, setKeep] = useState<Keep>('original');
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
      // Each page is a run of its own, so that a long paper does not stop at the limit of one question.
      const way = await reachAgent(signal, isPrivate);
      const picture = 'failed' in way || !way.senses ? null : await native.pagePicture(file, page, raw.transform);
      const seen = 'failed' in way || !way.senses || !picture ? { failed: 'off' as const } : await way.senses.look(picture, [raw.latin, raw.devanagari].some((r) => r.state === 'done' && r.lines.some((l) => /[\u0900-\u097F]/.test(l.text))) ? 'hi' : 'en');
      if ('failed' in seen) { if (!gone.current) setTrouble(true); return raw; }
      return withVision(raw, seen.lines);
    };
    for (const p of pages) await session.run((v) => v.changePages(id.current, { pageId: p.pageId, transform: p.transform }));
    await load(); readOn();
  });
  /** One job at a time. A change of the pages in the meantime makes its result stale, and it goes on with what is left. */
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
    if (start === 'waiting') for (const s of native.shares()) await native.letGo(s.picked);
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
    if (what === 'waiting') return take(native.shares().map((s) => s.picked));
    const got = what === 'file' ? await native.pickFile() : await native.pickPhotos(20);
    if (got && (got.picked.length || got.refused)) await take(got.picked, got.refused);
    else if (!pages.length) stop(); // nothing was chosen, so there is no paper to go on with
  });
  const begin = () => work(async () => { await session.run((v) => v.stage(id.current, { paper: true, goal })); from(start ?? 'file'); });
  useEffect(() => { if (!draftId) begin(); }, []);
  const save = () => work(async () => { const r = await savePaper(id.current, goal ?? 'explain', keep, () => gone.current); if (r) open(r.id); else back(); });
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
    <Page title={t('simple.addPaper')}>
      {warn}
      {busy ? <Body>{t('common.working')}</Body> : others}
      {cancelButton}
    </Page>
  );
  if (step === 'keep') return (
    <Page eyebrow={t('add.eyebrow')} title={t('paper.keepTitle')}>
      {warn}
      <Choices id="keep" chosen={keep} onChoose={setKeep} items={(['original', 'pages', 'words'] as const).map((k) => ({ key: k, label: t(`paper.keep.${k}`) }))} />
      <Body>{t(`paper.keepText.${keep}`)}</Body>
      <LostCard><Body>{t('paper.keepLocked')}</Body></LostCard>
      <Button id="paper-save" label={busy ? t('common.working') : t('add.save')} disabled={busy} onPress={save} />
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
      {pages.length > 0 && <Button id="paper-next" label={busy ? t('common.working') : t('simple.use')} disabled={busy || done < pages.length} onPress={save} />}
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
      <Body>{t('simple.kept')}</Body>
      {pages.length > 0 && <Button id="paper-keep" quiet label={t('simple.keepChoice')} disabled={busy || done < pages.length} onPress={() => setStep('keep')} />}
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
    // Each corner stays in its own quarter, so the four can never cross.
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

function Camera({ one, others, stop, done }: { one: boolean; others: React.ReactNode; stop: () => void; done: (picked: string[]) => void }) {
  const { t } = useApp(), [may, setMay] = useState<'yes' | 'no' | 'never' | null>(null), [hint, setHint] = useState<CameraHint | null>(null), [torch, setTorch] = useState(false), [taken, setTaken] = useState<string[]>([]), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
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
    try { const r = await camera.current?.take(); if (!r) return setFailed(true); if (one) return done([r.picked]); setTaken((x) => [...x, r.picked]); } catch { setFailed(true); } finally { setBusy(false); }
  };
  return (
    <View style={s.camera}>
      <CameraPane ref={camera} torch={torch} style={s.pane} onHint={(e) => setHint(e.nativeEvent.hint)} />
      <Text testID="camera-hint" accessibilityLiveRegion="polite" style={s.hint}>{failed ? t('paper.takeFailed') : hint ? t(`paper.hint.${hint}`) : t('common.working')}</Text>
      <View style={s.buttons}>
        <Button id="camera-take" label={busy ? t('common.working') : t('paper.take')} disabled={busy} onPress={() => { void shoot(); }} />
        {taken.length > 0 && <Button id="camera-done" label={t('paper.done', { count: taken.length })} disabled={busy} onPress={() => done(taken)} />}
        <Row>
          <Button id="camera-torch" quiet label={t(torch ? 'paper.torchOff' : 'paper.torchOn')} onPress={() => setTorch(!torch)} />
          <Button id="camera-stop" quiet label={t('common.cancel')} onPress={() => { for (const p of taken) void native.letGo(p); stop(); }} />
        </Row>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  crop: { flex: 1, padding: 24, gap: 14, alignItems: 'center', justifyContent: 'center' },
  hand: { position: 'absolute', width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 26, height: 26, borderRadius: 13, borderWidth: 4, borderColor: colour.action, backgroundColor: 'rgba(255,255,255,0.7)' },
  camera: { flex: 1, backgroundColor: '#000' }, pane: { flex: 1 },
  hint: { color: '#fff', textAlign: 'center', fontSize: 17, lineHeight: 26, padding: 10 },
  buttons: { padding: 16, gap: 10, backgroundColor: colour.page },
});
