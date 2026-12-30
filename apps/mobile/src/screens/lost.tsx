/** What would be lost with this phone, as it is right now. */
import { useEffect, useState, type ReactNode } from 'react';
import { backup } from '../backup';
import { session, useApp } from '../session';
import { Body, Card } from '../ui';
import { useMoment } from './backup';

export function LostCard({ id, children }: { id?: string; children?: ReactNode }) {
  const { t } = useApp(), moment = useMoment(), [last, setLast] = useState<string | null>(null);
  useEffect(() => { if (backup.on) session.run(async (v) => { const why = (await v.settings())['backup-problem']; return why === 'revoked' || why === 'gone' ? null : v.lastBackup(); }).then((b) => setLast(b?.made ?? null), () => undefined); }, []);
  return <Card {...(id ? { id } : {})} tone={last ? 'card' : 'attention'} title={last ? t('backup.on') : t('lost.title')}><Body>{last ? t('lost.backup', { date: moment(last) }) : t('lost.text')}</Body>{children}</Card>;
}
