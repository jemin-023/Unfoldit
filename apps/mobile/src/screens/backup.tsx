/** The backup: turning it on, what it holds, the phones that may use it, coming back after a loss, and the end of it. */
import type { CaseRow, Level } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import native from '../../modules/vault/src';
import { backup, dropCode, problemKey, storage } from '../backup';
import { BackupError, levelOf, openOf, type Choice, type Look, type Overview, type Phone } from '../backup-core';
import { exportAll, finishAll, waitingAll } from '../export';
import type { Key } from '../i18n';
import { lowSpace, localDay, session, useApp } from '../session';
import { StoreError } from '@unfoldit/store';
import { colour } from '../theme';
import { Body, Button, Card, Choices, Field, Notice, Page, Row, Status, Strong } from '../ui';
import { useTitle } from './home';
import { BackButton } from './page';

const LEVELS: readonly Level[] = ['index', 'evidence', 'originals'];
const mb = (bytes: number) => (bytes / 1048576 < 10 ? (bytes / 1048576).toFixed(1) : String(Math.round(bytes / 1048576)));
export const useMoment = () => { const { date } = useApp(); return (iso: string) => { const d = new Date(iso), two = (n: number) => String(n).padStart(2, '0'); return `${date(localDay(iso))}, ${two(d.getHours())}:${two(d.getMinutes())}`; }; };

/** One long piece of work at a time, with its own words for what went wrong. */
function useSteps() {
  const { t } = useApp(), [busy, setBusy] = useState(false), [said, setSaid] = useState<string | null>(null), [at, setAt] = useState('');
  /** `where`: the button it came from. These pages are long, so the message is shown beside that button. */
  const work = (f: () => Promise<string | null | void>, where = '') => { setBusy(true); setSaid(null); setAt(where); new Promise((r) => { setTimeout(r, 20); }).then(f).then((s) => { if (typeof s === 'string') setSaid(s); }, (e: unknown) => { if (e instanceof StoreError && e.reason === 'closed') return; const k = problemKey(e); setSaid(k ? t('backup.failed', { why: t(k) }) : t('common.failed')); }).finally(() => setBusy(false)); };
  const note = (where = '') => (at !== where ? null : said ? <Notice id="backup-said">{said}</Notice> : busy ? <Notice id="backup-working">{t(where === 'first' ? 'backup.working' : 'common.working')}</Notice> : null);
  return { busy, said, note, work };
}
/** Typed without suggestions, and never kept. The screen around it blocks screenshots. */
function CodeField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useApp();
  return <Field id="backup-code" label={t('backup.codeLabel')} value={value} onChangeText={onChange} autoCapitalize="characters" keyboardType="visible-password" maxLength={60} />;
}

export function BackupScreen({ back }: { back: () => void }) {
  const [on, setOn] = useState(backup.on);
  useEffect(() => () => dropCode(), []);
  return on ? <Running back={back} off={() => setOn(false)} /> : <Start back={back} on={() => setOn(true)} />;
}

function Start({ back, on }: { back: () => void; on: () => void }) {
  const { t } = useApp(), { busy, note, work } = useSteps(), moment = useMoment();
  const [level, setLevel] = useState<Level>('evidence'), [code, setCode] = useState<string | null>(null), [typed, setTyped] = useState(''), [typing, setTyping] = useState(false), [found, setFound] = useState<Look | null>(null), [result, setResult] = useState<string | null>(null);
  // Until the backup is found or made, there is a code on this screen or a field for one.
  const secret = !found && !result;
  useEffect(() => { native.secureScreen(secret); return () => native.secureScreen(false); }, [secret]);
  const lostPhones = found?.phones.filter((p) => !p.me && !p.ended) ?? [];

  if (result) return (
    <Page title={t('backup.title')}>
      <Card tone="good"><Strong id="backup-result">{result}</Strong></Card>
      {note()}
      {lostPhones.length > 0 && <Card id="backup-lost" tone="attention" title={t('backup.lost')}><Body>{t('backup.lostText')}</Body>{lostPhones.map((p, i) => <PhoneLine key={p.id} i={i} phone={p}><Button id={`lost-off-${i}`} label={t('backup.takeOff')} disabled={busy} onPress={() => work(async () => { await backup.takeOff(p.id, typed); setFound({ ...found!, phones: found!.phones.filter((x) => x.id !== p.id) }); return t('backup.takenOff'); })} /></PhoneLine>)}</Card>}
      <Button id="backup-continue" label={t('common.continue')} disabled={busy} onPress={on} />
    </Page>
  );
  if (found) return (
    <Page title={t('backup.restore')}>
      {note()}
      <Card id="backup-found" title={t('backup.found', { date: moment(found.made) })}>
        <Strong id="found-cases">{t('backup.foundCases', { count: found.cases })}</Strong>
        <Body id="found-level">{t(`backup.levelText.${found.level}`)}</Body>
        {found.originals > 0 && <Body>{t('backup.foundFiles', { count: found.originals })}</Body>}
        {found.deleted > 0 && <Body id="found-deleted">{t('backup.foundDeleted', { count: found.deleted })}</Body>}
      </Card>
      <Card tone="attention"><Status id="found-cutoff" sign="!" words={t('backup.cutoff', { date: moment(found.made) })} /><Body>{t('backup.stay')}</Body></Card>
      <Row>
        <Button id="backup-bring" label={t('backup.bring')} disabled={busy} onPress={() => work(async () => { const r = await session.run((v) => backup.restore(v)); setResult(r.added ? t('backup.back', { count: r.added }) : t('backup.backNone')); })} />
        <Button id="backup-not" quiet label={t('common.notNow')} disabled={busy} onPress={() => work(async () => { await session.run((v) => backup.turnOff(v, null)); setFound(null); setTyped(''); })} />
      </Row>
    </Page>
  );
  if (code) return (
    <Page title={t('backup.title')}>
      {note('first')}{note()}
      {typing ? (
        <Card title={t('code.again')}>
          <CodeField value={typed} onChange={setTyped} />
          <Row>
            <Button id="backup-first" label={t('backup.check')} disabled={busy || !typed.trim()} onPress={() => work(async () => { await session.run((v) => backup.turnOn(v, typed, level)); setCode(null); setTyped(''); setResult(t('backup.done')); }, 'first')} />
            <Button id="backup-show" quiet label={t('code.showAgain')} disabled={busy} onPress={() => setTyping(false)} />
          </Row>
        </Card>
      ) : (
        <>
          <Card><Strong>{t('backup.write')}</Strong><View style={s.code} accessible accessibilityLabel={code}>{code.split('-').map((g, i) => <Text key={i} testID={`code-${i}`} style={s.group}>{g}</Text>)}</View><Body>{t('backup.notLock')}</Body><Body>{t('code.noScreens')}</Body></Card>
          <Card tone="attention"><Body>{t('backup.code')}</Body></Card>
          <Button id="backup-written" label={t('code.written')} onPress={() => setTyping(true)} />
        </>
      )}
      {/* Once the server has an account, the backup is on, also if the first upload was cut off. */}
      <Button id="backup-cancel" quiet label={t(backup.on ? 'common.continue' : 'common.cancel')} disabled={busy} onPress={() => { if (backup.on) return on(); dropCode(); setCode(null); setTyped(''); setTyping(false); }} />
    </Page>
  );
  return (
    <Page title={t('backup.title')}>
      <BackButton back={back} />
      <Card><Status id="backup-state" sign="○" words={t('backup.off')} /><Body>{t('backup.what')}</Body><Body>{t('backup.code')}</Body></Card>
      <Card title={t('backup.restore')}>
        <Body>{t('backup.restoreText')}</Body>
        <CodeField value={typed} onChange={setTyped} />
        <Button id="backup-look" label={t('backup.look')} disabled={busy || !typed.trim()} onPress={() => work(async () => { try { setFound(await backup.look(typed)); } catch (e) { if (backup.on) await session.run((v) => backup.turnOff(v, null)).catch(() => undefined); throw e; } }, 'look')} />
        {note('look')}
      </Card>
      <Card title={t('backup.turnOn')}>
        <LevelChoice level={level} choose={setLevel} />
        <Button id="backup-on" label={t('backup.turnOn')} disabled={busy} onPress={() => work(async () => { setTyped(''); setTyping(false); setCode(await backup.prepare()); }, 'on')} />
        {note('on')}
      </Card>
      <StorageCard />
    </Page>
  );
}
function LevelChoice({ level, choose }: { level: Level; choose: (l: Level) => void }) {
  const { t } = useApp();
  return <><Strong>{t('backup.level')}</Strong><Choices id="level" chosen={level} onChoose={choose} items={LEVELS.map((key) => ({ key, label: t(`backup.level.${key}`) }))} /><Body id="level-text">{t(`backup.levelText.${level}`)}</Body></>;
}
function PhoneLine({ i, phone, children }: { i: number; phone: Phone; children?: React.ReactNode }) {
  const { t } = useApp(), moment = useMoment();
  return <><Strong id={`phone-${i}`}>{`${phone.name || t('backup.noName')}${phone.me ? ` · ${t('backup.thisPhone')}` : ''}`}</Strong><Body id={`phone-${i}-state`}>{phone.ended ? t('backup.ended', { date: moment(phone.ended) }) : t('backup.seen', { date: moment(phone.seen) })}</Body>{children}</>;
}

interface Shown { last: { number: number; made: string } | null; problem: string; level: Level; cases: CaseRow[] }
function Running({ back, off }: { back: () => void; off: () => void }) {
  const { t } = useApp(), { busy, said, note, work } = useSteps(), moment = useMoment(), title = useTitle();
  const [shown, setShown] = useState<Shown | null>(null), [seen, setSeen] = useState<Overview | null>(null), [choices, setChoices] = useState<Choice[]>([]), [onlyThere, setOnlyThere] = useState(0), [code, setCode] = useState(''), [asking, setAsking] = useState<string | null>(null), [ending, setEnding] = useState(false);
  const load = async () => setShown(await session.run(async (v) => { const s = await v.settings(), open = openOf(s); setChoices(open.choices); setOnlyThere(open.onlyThere); return { last: await v.lastBackup(), problem: s['backup-problem'] ?? '', level: levelOf(s), cases: await v.listCases() }; }));
  const look = async () => { try { setSeen(await backup.overview()); } catch (e) { setSeen(null); if (e instanceof BackupError && (e.problem === 'revoked' || e.problem === 'gone')) { await session.run((v) => v.set('backup-problem', e.problem)); await load(); } } };
  /** Whatever happens, the state on the screen is the one that was written down. */
  const go = async () => { try { const r = await session.run((v) => backup.backUp(v)); return t('backup.nowDone', { count: r.cases }); } finally { await load(); await look(); } };
  useEffect(() => { work(async () => { await load(); await look(); }); }, []);
  useEffect(() => { native.secureScreen(asking !== null); return () => native.secureScreen(false); }, [asking]);
  if (!shown) return <Page title={t('backup.title')}><BackButton back={back} />{said && <Notice>{said}</Notice>}</Page>;
  const shut = shown.problem === 'revoked' || shown.problem === 'gone', name = (id: string) => { const c = shown.cases.find((x) => x.id === id); return c ? title(c) : ''; };
  const withCode = (id: string, label: string, f: () => Promise<string | void>) => (asking === id
    ? <><CodeField value={code} onChange={setCode} /><Row><Button id={`${id}-yes`} danger={id === 'off-delete'} label={label} disabled={busy || !code.trim()} onPress={() => work(async () => { const r = await f(); setCode(''); setAsking(null); return r; }, id)} /><Button id={`${id}-no`} quiet label={t('common.cancel')} onPress={() => { setCode(''); setAsking(null); }} /></Row>{note(id)}</>
    : <><Button id={id} quiet label={label} disabled={busy} onPress={() => { setCode(''); setAsking(id); }} />{note(id)}</>);
  return (
    <Page title={t('backup.title')}>
      <BackButton back={back} />
      {note()}
      <Card tone={shown.last && !shown.problem && !choices.length ? 'good' : 'attention'}>
        <Status id="backup-state" sign={shut ? '!' : '✓'} words={t(shut ? 'backup.shut' : 'backup.on')} />
        <Strong id="backup-last">{shown.last ? t('backup.last', { date: moment(shown.last.made) }) : t('backup.none')}</Strong>
        {shown.problem !== '' && <><Status id="backup-problem" sign="!" words={t('backup.failed', { why: t(`backup.no.${shown.problem}` as Key) })} />{shown.last && !shut && <Body>{t('backup.lastStays')}</Body>}</>}
        <Body>{t('backup.later')}</Body>
        {!shut && <><Button id="backup-now" label={t('backup.now')} disabled={busy} onPress={() => work(go)} /><Body>{t('backup.auto')}</Body></>}
        {seen && <Body id="backup-space">{t('backup.space', { used: mb(seen.bytes), limit: mb(seen.limit) })}</Body>}
      </Card>
      {shut && <Card tone="errorCard"><Body>{t('backup.shutText')}</Body><Button id="off-here" label={t('backup.offHere')} disabled={busy} onPress={() => work(async () => { await session.run((v) => backup.turnOff(v, null)); off(); })} /></Card>}
      {choices.length > 0 && (
        <Card id="backup-choices" tone="attention" title={t('backup.choices')}>
          <Body>{t('backup.choiceText')}</Body>
          {choices.map((c, i) => (
            <View key={c.id} style={s.choice}>
              <Strong id={`choice-${i}`}>{name(c.id)}</Strong><Body>{t(`backup.choice.${c.kind}`)}</Body>
              <Row>{(['here', 'there'] as const).map((x) => <Button key={x} id={`choice-${i}-${x}`} quiet label={t(x === 'here' ? 'backup.useHere' : c.kind === 'deleted-there' ? 'backup.deleteHere' : 'backup.useThere')} disabled={busy} onPress={() => work(async () => { await session.run((v) => backup.resolve(v, c.id, x)); return go(); })} />)}</Row>
            </View>
          ))}
        </Card>
      )}
      {onlyThere > 0 && <Card><Body id="only-there">{t('backup.onlyThere', { count: onlyThere })}</Body><Button id="bring-rest" quiet label={t('backup.bring')} disabled={busy} onPress={() => work(async () => { const r = await session.run((v) => backup.restore(v)); await load(); return t('backup.back', { count: r.added }); })} /></Card>}
      {seen && !shut && (
        <Card id="backup-phones" title={t('backup.phones')}>
          {seen.phones.map((p, i) => <PhoneLine key={p.id} i={i} phone={p}>{!p.me && !p.ended && withCode(`phone-${i}-off`, t('backup.takeOff'), async () => { await backup.takeOff(p.id, code); await look(); return t('backup.takenOff'); })}</PhoneLine>)}
          {seen.phones.some((p) => !p.me && !p.ended) && <><Body>{t('backup.takeOffCode')}</Body><Body>{t('backup.lostText')}</Body></>}
        </Card>
      )}
      {seen && seen.deletions.length > 0 && <Card id="backup-deletions" title={t('backup.deletions')}>{[...seen.deletions].reverse().slice(0, 20).map((d, i) => <Body key={i} id={`deletion-${i}`}>{d.purged ? t('backup.deletionDone', { date: moment(d.at), purged: moment(d.purged) }) : t('backup.deletionWaits', { date: moment(d.at), due: moment(d.due) })}</Body>)}</Card>}
      {!shut && (
        <>
          <Card><LevelChoice level={shown.level} choose={(l) => work(async () => { await session.run((v) => backup.setLevel(v, l)); return go(); }, 'level')} />{note('level')}</Card>
          <Card title={t('backup.trial')}><Body>{t('backup.trialText')}</Body>{withCode('trial', t('backup.trial'), async () => { await backup.rehearse(code); return t('backup.trialDone'); })}</Card>
          <Card title={t('backup.turnOff')}>
            {ending ? (
              <>
                <Body>{t('backup.offKeepText')}</Body><Button id="off-keep" quiet label={t('backup.offKeep')} disabled={busy} onPress={() => work(async () => { await session.run((v) => backup.turnOff(v, null)); off(); })} />
                <Body>{t('backup.offDeleteText')}</Body>{withCode('off-delete', t('backup.offDelete'), async () => { await session.run((v) => backup.turnOff(v, code)); off(); })}
              </>
            ) : <Button id="backup-off" quiet label={t('backup.turnOff')} disabled={busy} onPress={() => setEnding(true)} />}
            <Body>{t('backup.leaked')}</Body>
          </Card>
        </>
      )}
      <StorageCard />
    </Page>
  );
}

/** What takes up space, and a readable copy of everything. */
function StorageCard() {
  const { t, language } = useApp(), { busy, said, work } = useSteps(), [size] = useState(storage);
  const say = (r: Awaited<ReturnType<typeof exportAll>>) => (r === 'cancelled' || r === 'locked' ? null : t(r === 'verified' ? 'store.exported' : 'store.exportFailed'));
  // The app may have locked while Android asked for the place.
  useEffect(() => { if (waitingAll()) work(async () => say(await finishAll())); }, []);
  return (
    <Card id="storage" title={t('set.storage')}>
      {lowSpace() && <Status sign="!" words={t('home.lowSpace')} />}
      {(['cases', 'originals', 'sources', 'temporary', 'free'] as const).map((k) => <Body key={k} id={`store-${k}`}>{t(`store.${k}`, { mb: mb(size[k]) })}</Body>)}
      {said && <Notice id="export-said">{said}</Notice>}
      <Body>{t('store.exportText')}</Body>
      <Button id="export-all" quiet label={t('store.export')} disabled={busy} onPress={() => work(async () => say(await exportAll(language)))} />
    </Card>
  );
}

const s = StyleSheet.create({
  code: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, paddingVertical: 8 },
  group: { fontSize: 24, lineHeight: 36, fontWeight: '700', fontFamily: 'monospace', letterSpacing: 2, color: colour.text },
  choice: { gap: 6, paddingTop: 8 },
});
