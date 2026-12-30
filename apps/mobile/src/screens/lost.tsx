/** What would be lost with this phone, as it is right now. */
import { useEffect, useState, type ReactNode } from 'react';
import { backup } from '../backup';
import { openOf } from '../backup-core';
import { session, useApp } from '../session';
import { Body, Card } from '../ui';
import { useMoment } from './backup';

export function LostCard({ id, children }: { id?: string; children?: ReactNode }) {
  const { t } = useApp(), moment = useMoment(), [last, setLast] = useState<string | null>(null), [asks, setAsks] = useState(false);
  useEffect(() => { if (backup.on) session.run(async (v) => { const s = await v.settings(), why = s['backup-problem']; setAsks(openOf(s).choices.length > 0); return why === 'revoked' || why === 'gone' ? null : v.lastBackup(); }).then((b) => setLast(b?.made ?? null), () => undefined); }, []);
  return <Card {...(id ? { id } : {})} tone={last && !asks ? 'card' : 'attention'} title={last ? t('backup.on') : t('lost.title')}><Body>{last ? t('lost.backup', { date: moment(last) }) : t('lost.text')}</Body>{last && asks && <Body>{t('backup.choices')}</Body>}{children}</Card>;
}
