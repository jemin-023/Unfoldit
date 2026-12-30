/** Papers with news the user has not opened yet, one row for each paper. Only shown while the vault is open. */
import { noteLanguage } from '../i18n/languages';
import type { AlertGroup } from '@unfoldit/store';
import type { Route } from '../App';
import { localDay, useApp } from '../session';
import { Body, Status, Strong, Tap } from '../ui';

export function Alerts({ groups, go }: { groups: readonly AlertGroup[]; go: (r: Route) => void }) {
  const { t, date, language } = useApp();
  if (!groups.length) return null;
  return (
    <>
      <Strong id="alerts">{t('alerts.title')}</Strong>
      {groups.map((g) => {
        const last = g.events[0]!, count = t('alerts.count', { count: g.events.length });
        return (
          <Tap key={g.caseId} id={`alert-${g.caseId}`} tone="attention" label={[g.title, count, last.note[noteLanguage(language)]].join('. ')} onPress={() => go({ at: 'case', id: g.caseId })}>
            <Strong>{g.title}</Strong>
            <Status sign="●" words={count} />
            <Body>{last.note[noteLanguage(language)]}</Body>
            <Body>{t('alerts.when', { date: date(localDay(last.at)) })}</Body>
          </Tap>
        );
      })}
    </>
  );
}
