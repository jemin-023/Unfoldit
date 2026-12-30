/** One question to one saved paper. The answer is the paper's own words and opens them on the page. Nothing here is saved or sent. */
import { askPaper, type PaperAnswer, type DocumentView, type LineRef, type PaperPassage } from '@unfoldit/core';
import { useMemo } from 'react';
import type { PaperPage } from '../case/document';
import type { Key } from '../i18n';
import { sayExplanation } from '../i18n/explain';
import { useApp } from '../session';
import { Body, Button, Card, Field, Notice, Quote, Status, Strong, Tap } from '../ui';

const UNCLEAR = { empty: 'ask.empty', 'too-long': 'ask.tooLong', 'no-words': 'ask.noWords' } as const satisfies Record<string, Key>;

/** Kept by the screen as long as it is open, so that going to the page and back does not lose it. `asked` is null until the button is pressed. */
export interface Asking { typed: string; asked: string | null }
export function AskCard({ view, pages, asking, set, open }: { view: DocumentView; pages: readonly PaperPage[]; asking: Asking; set: (a: Asking) => void; open: (line: LineRef) => void }) {
  const { t, language } = useApp(), { typed, asked } = asking;
  // Asked again whenever the paper changes, so a line that was typed in counts at once.
  const a = useMemo<PaperAnswer | null>(() => (asked === null ? null : askPaper(view, pages.map((p) => p.page), asked)), [view, pages, asked]);
  const where = (id: LineRef) => { const n = pages.findIndex((p) => p.page.lines.some((l) => l.id === id)), line = pages[n]?.page.lines.find((l) => l.id === id); return t('ask.where', { number: n + 1, line: line?.number ?? 0 }); };
  const part = (p: PaperPassage, id: string, answers: boolean) => {
    const meaning = answers && p.explanation ? sayExplanation(language, p.explanation) : [];
    return (
      <Tap key={id} id={id} tone={answers ? 'good' : 'card'} label={[answers ? t(`ask.how.${p.how}`) : '', where(p.best), p.quote, ...meaning.map((m) => m.text), p.doubtful ? t('ask.doubtful') : '', t('ask.open')].filter(Boolean).join('. ')} onPress={() => open(p.best)}>
        {answers && <Status sign={p.how === 'explained' ? '✓' : '○'} words={t(`ask.how.${p.how}`)} />}
        {meaning.map((m, i) => <Body key={i}>{m.text}</Body>)}
        <Quote>{p.quote}</Quote>
        {p.doubtful && <Status sign="?" words={t('ask.doubtful')} />}
        <Status sign="›" words={`${where(p.best)} · ${t('ask.open')}`} />
      </Tap>
    );
  };
  const near = a && (a.kind === 'not-found' || a.kind === 'not-verified') ? a.near : [];
  return (
    <Card id="ask" title={t('ask.title')}>
      <Body>{t('ask.text')}</Body>
      <Field id="ask-question" label={t('ask.label')} value={typed} onChangeText={(x) => set({ typed: x, asked })} maxLength={400} />
      <Button id="ask-go" label={t('ask.go')} onPress={() => set({ typed, asked: typed })} />
      {asked !== null && a && (
        <>
          {a.kind !== 'unclear' && <Strong id="ask-asked">{`“${asked.trim()}”`}</Strong>}
          {a.kind === 'unclear' && <Notice id="ask-unclear">{t(UNCLEAR[a.why])}</Notice>}
          {a.kind === 'answer' && a.passages.map((p, i) => part(p, `ask-answer-${i}`, true))}
          {a.kind === 'answer' && !a.complete && <Status id="ask-more" sign="▨" words={t(view.status === 'read' && !view.findings.some((f) => f.kind === 'page-missing' || f.kind === 'annex-missing') ? 'ask.many' : 'ask.more')} />}
          {a.kind === 'not-verified' && <><Notice id="ask-not-verified">{t('ask.notVerified')}</Notice><Body>{t('ask.notVerifiedText')}</Body>{a.unread && <Button id="ask-unread" quiet label={t('ask.openUnread')} onPress={() => open(a.unread!)} />}</>}
          {a.kind === 'not-found' && <><Notice id="ask-not-found">{t('ask.notFound')}</Notice><Body>{t('ask.notFoundText')}</Body></>}
          {near.length > 0 && <><Body id="ask-near">{t('ask.near')}</Body>{near.map((p, i) => part(p, `ask-near-${i}`, false))}</>}
          {a.kind === 'answer' && <Body>{t('ask.notDecision')}</Body>}
          <Button id="ask-clear" quiet label={t('ask.clear')} onPress={() => set({ typed: '', asked: null })} />
        </>
      )}
    </Card>
  );
}
