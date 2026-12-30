/** The four times, and the settings of the checks that run while UnfoldIt is closed. */
import { useEffect, useState } from 'react';
import native, { type NoticeState } from '../../modules/vault/src';
import { isAsleep } from '../background';
import type { Freshness, Row as Times } from '../freshness';
import type { Key } from '../i18n';
import { localDay, useApp, useWork } from '../session';
import { Body, Button, Card, Row, Status, Strong } from '../ui';
import { setBackground } from '../updates';

const useMoment = () => { const { t, date } = useApp(); return (iso: string | null) => { if (!iso) return t('fresh.never'); const d = new Date(iso); return `${date(localDay(iso))}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }; };

export function FreshnessCard({ f }: { f: Freshness }) {
  const { t } = useApp(), moment = useMoment();
  const line = (id: string, title: Key, r: Times, more: Key | null = null) => (
    <>
      <Strong>{t(title)}</Strong><Body id={`fresh-${id}`}>{moment(r.at)}</Body>
      {r.failed && <Status id={`fresh-${id}-failed`} sign="!" words={t('fresh.failed', { date: moment(r.failed) })} />}
      {more && <Status id={`fresh-${id}-waits`} sign="○" words={t(more)} />}
    </>
  );
  return (
    <Card id="freshness" title={t('fresh.title')}>
      {line('source', 'fresh.source', f.sourceChecked)}
      {line('downloaded', 'fresh.downloaded', f.downloaded)}
      {line('evaluated', 'fresh.evaluated', f.evaluated, f.evaluated.waits ? `fresh.waits.${f.evaluated.waits}` : null)}
      {f.backup ? line('backup', 'fresh.backup', f.backup) : <><Strong>{t('fresh.backup')}</Strong><Body id="fresh-backup">{t('fresh.noBackup')}</Body></>}
    </Card>
  );
}

/** What is really going on, in one sentence. It never promises more than the phone was seen to do. */
export function useBackgroundState(): Key {
  const c = native.checks(), look = native.lastLook();
  return !c.on ? 'back.off' : look && isAsleep(look.at, new Date()) ? 'back.asleep' : 'back.on';
}

/** `offer`: only as long as the user has not decided. It is shown after the first "Watch this source". */
export function BackgroundCard({ offer }: { offer?: boolean }) {
  const { t } = useApp(), moment = useMoment(), { busy, work } = useWork(), [, again] = useState(0), [notice, setNotice] = useState<NoticeState>(() => native.noticeState());
  // Android's own settings may have been changed while the app was away.
  useEffect(() => { const timer = setInterval(() => setNotice(native.noticeState()), 2000); return () => clearInterval(timer); }, []);
  const c = native.checks(), look = native.lastLook();
  const set = (on: boolean, unmeteredOnly = c.unmeteredOnly) => { setBackground(on, unmeteredOnly, t('back.notice')); again((n) => n + 1); };
  if (offer && c.decided) return null;
  if (offer) return (
    <Card id="background-offer" tone="attention" title={t('back.title')}>
      <Body>{t('back.text')}</Body>{c.push && <Body>{t('back.push')}</Body>}<Body>{t('back.noticeText')}</Body>
      <Row>
        <Button id="background-yes" label={t('back.yes')} disabled={busy} onPress={() => work(async () => { set(true); if (native.noticeState() === 'not-asked') setNotice(await native.askNotice()); })} />
        <Button id="background-no" quiet label={t('back.no')} disabled={busy} onPress={() => set(false)} />
      </Row>
    </Card>
  );
  return (
    <Card id="background" title={t('back.title')}>
      <Status id="background-state" sign={c.on ? '✓' : '○'} words={t(c.on ? 'back.isOn' : 'back.isOff')} />
      <Button id="background-switch" {...(c.on ? { quiet: true } : {})} label={t(c.on ? 'back.turnOff' : 'back.turnOn')} disabled={busy} onPress={() => set(!c.on)} />
      <Body>{t('back.text')}</Body>{c.push && <Body>{t('back.push')}</Body>}
      {c.on && <>
        <Button id="background-wifi" quiet label={`${c.unmeteredOnly ? '☑' : '☐'} ${t('back.wifi')}`} onPress={() => set(true, !c.unmeteredOnly)} />
        <Strong>{t('back.lastLook')}</Strong><Body id="background-look">{look ? `${moment(look.at)} · ${t(`back.look.${look.result}`)}` : t('fresh.never')}</Body>
      </>}
      <Strong>{t('back.notices')}</Strong>
      <Status id="notice-state" sign={notice === 'allowed' ? '✓' : '○'} words={t(`back.notice.${notice}`)} />
      {notice === 'not-asked' && <Button id="notice-ask" quiet label={t('back.askNotice')} disabled={busy} onPress={() => work(async () => setNotice(await native.askNotice()))} />}
      <Body>{t('back.noticeText')}</Body>
      <Body>{t('back.autostart')}</Body>
      <Button id="app-settings" quiet label={t('back.settings')} onPress={() => { native.openAppSettings(); }} />
    </Card>
  );
}
