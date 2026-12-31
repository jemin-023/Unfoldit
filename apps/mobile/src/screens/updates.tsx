/** Updates screen: flagship full-bleed emerald-teal sync header + crisp 2x2 metric grid + timeline cards. */
import { DEMO_BUNDLE, PUBLIC_BUNDLE, releaseLine } from '@unfoldit/core';
import type { Cursor, Scenario, UpdateLogRow } from '@unfoldit/store';
import { Fragment, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Route } from '../App';
import { backup } from '../backup';
import { freshness, type Freshness } from '../freshness';
import type { Key } from '../i18n';
import { noteLanguage } from '../i18n/languages';
import { ChevronDown, GlobeIcon, RefreshIcon } from '../icons';
import { Listen } from '../listen';
import { RECORDINGS, SCRIPT } from '../listen-lines';
import { localDay, session, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { Body, Card, EmptyState, Notice, SectionHeader, Status, Strong, Tap } from '../ui';
import { checkNow, updates, useNews } from '../updates';
import type { Listing } from '../watch';
import { FreshnessCard } from './freshness';
import { useTitle } from './home';
import { SourceList } from './watch';
import { WebWatchList } from './web-watch';

interface Shown { cursor: Cursor; log: UpdateLogRow[]; demos: Scenario[]; listing: Listing | null; made: Listing | null; fresh: Freshness }

export function UpdatesScreen({ go }: { go: (r: Route) => void }) {
  const { t, date, language } = useApp(), { busy, message, work } = useWork(), title = useTitle();
  const hi = language === 'hi';
  const [shown, setShown] = useState<Shown | null>(null);
  const [result, setResult] = useState<{ sign: string; words: Key; tone: 'good' | 'attention' } | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const load = async () => setShown(await session.run(async (v) => ({
    cursor: await updates.state(),
    log: await v.updateLog(),
    demos: await v.scenarios(),
    listing: await updates.listing(),
    made: await updates.listing(DEMO_BUNDLE),
    fresh: freshness({
      directory: (await updates.listing())?.directory ?? null,
      cursor: await updates.state(),
      evaluated: await v.evaluated(PUBLIC_BUNDLE),
      pausedWaiting: await updates.pausedWaiting(v),
      backup: backup.on ? { at: (await v.lastBackup())?.made ?? null, failed: (await v.settings())['backup-failed-at'] || null } : null,
    }),
  })));
  useEffect(() => { work(load); }, []);
  useNews(() => work(load));

  const check = () => work(async () => {
    setResult(null);
    const r = await checkNow(), changed = await session.run((v) => updates.review(v));
    setResult(!r.ok ? { sign: '!', tone: 'attention', words: r.problem === 'unavailable' ? 'updates.unable' : 'updates.refused' } : r.added || changed ? { sign: '●', tone: 'good', words: 'updates.arrived' } : { sign: '✓', tone: 'good', words: 'updates.nothingNew' });
    if (shown?.demos.some((d) => d.bundle === DEMO_BUNDLE)) await updates.receive(DEMO_BUNDLE);
    await load();
  });

  const days = shown ? [...new Set(shown.log.map((r) => localDay(r.at)))] : [], c = shown?.cursor;
  return (
    <ScrollView style={s.fill} contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
      {/* Signature Emerald-Teal Full-Bleed Header Band */}
      <View style={s.tealHeader}>
        <View style={s.headTop}>
          <View style={{ flex: 1 }}>
            <Text style={s.eyebrow}>{hi ? 'लाइव फ़ीड' : 'LIVE FEEDS'}</Text>
            <Text style={s.title}>{t('updates.title')}</Text>
          </View>
          <View style={s.headIcon}>
            <RefreshIcon size={22} color="#FFFFFF" />
          </View>
        </View>

        <View style={s.pillRow}>
          <View style={s.butterPill}>
            <Text testID="last-check" style={s.butterText}>
              {c?.checkedAt ? t('updates.lastGood', { date: date(localDay(c.checkedAt)) }) : t('updates.never')}
            </Text>
          </View>
          {c?.failedAt && (
            <View style={s.warnPill}>
              <Text testID="last-failed" style={s.warnText}>{t('updates.lastFailed', { date: date(localDay(c.failedAt)) })}</Text>
            </View>
          )}
        </View>

        <Pressable
          testID="check-updates" accessibilityRole="button" disabled={busy}
          onPress={check}
          style={({ pressed }) => [s.ctaBtn, (pressed || busy) && s.dim]}
        >
          <RefreshIcon size={17} color={colour.teal} />
          <Text numberOfLines={1} style={s.ctaText}>{t(busy ? 'common.working' : 'updates.check')}</Text>
        </Pressable>

        <Pressable accessibilityRole="button" onPress={() => setShowPrivacy((x) => !x)} style={s.disclosure}>
          <Text style={s.disclosureText}>{hi ? 'जाँच के दौरान क्या भेजा जाता है' : 'What is sent during a check'}</Text>
          <ChevronDown size={14} color="#CBECE4" />
        </Pressable>
        {showPrivacy && (
          <View style={s.disclosureBox}>
            <Text style={s.disclosureBody}>{t('updates.sends')}</Text>
          </View>
        )}
      </View>

      {/* Cream Content Sheet */}
      <View style={s.body}>
        {message && <Notice>{t(message)}</Notice>}
        {result && (
          <Card id="check-result" tone={result.tone}>
            <Status id="check-state" sign={result.sign} words={t(result.words)} />
            {result.tone === 'attention' && <Body>{t('updates.keepsLast')}</Body>}
          </Card>
        )}

        {shown && (
          <>
            <SectionHeader title={t('fresh.title')} />
            <FreshnessCard f={shown.fresh} />
          </>
        )}

        <WebWatchList go={(id) => go({ at: 'case', id })} />

        <SourceList id="sources" listing={shown?.listing ?? null} />
        {!!shown?.made?.directory.sources.length && <SourceList id="sources-demo" listing={shown.made} madeUp />}

        {days.map((day) => (
          <Card key={day} id={`day-${day}`} title={date(day)}>
            {shown!.log.filter((r) => localDay(r.at) === day).map((r, i, all) => (
              <Fragment key={`${r.caseId}-${r.event.id}`}>
                <Tap
                  id={`update-${r.kind}-${r.event.id}`}
                  tone={r.outcome === 'reviewed' && r.attention ? 'attention' : 'card'}
                  accent={r.outcome === 'reviewed' && r.attention ? 'attention' : 'good'}
                  label={[title(r), t(r.outcome === 'reviewed' ? 'updates.reviewed' : 'updates.irrelevant'), r.release.title].join('. ')}
                  onPress={() => go({ at: 'case', id: r.caseId })}
                >
                  <Strong>{title(r)}</Strong>
                  {r.event.simulated && <Status sign="!" words={t('demo.madeUp')} />}
                  <Status sign={r.outcome === 'reviewed' ? '●' : '○'} words={t(r.outcome === 'reviewed' ? 'updates.reviewed' : 'updates.irrelevant')} />
                  <Body>{r.release.note[noteLanguage(language)]}</Body>
                </Tap>
                {all.findIndex((x) => x.release.id === r.release.id) === i && (
                  <Listen id={`listen-${r.release.id}`} about="public" label={`${t('listen.open')} · ${r.release.title}`} what={`release/${r.release.id}/${r.event.digest}`} lines={(l) => { const x = releaseLine({ id: r.release.id, digest: r.event.digest, note: r.release.note }, l, SCRIPT, RECORDINGS); return x ? [x] : []; }} />
                )}
              </Fragment>
            ))}
          </Card>
        ))}

        {shown && !days.length && !c?.checkedAt && (
          <Card>
            <EmptyState
              icon={<GlobeIcon size={25} color={colour.teal} />}
              title={t('updates.none')}
              subtitle={t('updates.text')}
            />
          </Card>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colour.page },
  scroll: { paddingBottom: 44 },
  tealHeader: { backgroundColor: colour.teal, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 22, gap: 14, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, ...shadow.deck },
  headTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: '#CBECE4' },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.7, color: '#FFFFFF', marginTop: 2 },
  headIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  pillRow: { gap: 8 },
  butterPill: { alignSelf: 'flex-start', backgroundColor: colour.butter, borderRadius: radius.pill, paddingHorizontal: 13, paddingVertical: 5 },
  butterText: { fontSize: 12.5, fontWeight: '800', color: colour.butterInk },
  warnPill: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  warnText: { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
  ctaBtn: { minHeight: 48, borderRadius: radius.sm, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18, ...shadow.card },
  ctaText: { fontSize: 15.5, fontWeight: '800', color: colour.teal },
  dim: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  disclosure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  disclosureText: { fontSize: 12.5, fontWeight: '600', color: '#CBECE4' },
  disclosureBox: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 14, padding: 12 },
  disclosureBody: { fontSize: 13, lineHeight: 19, color: '#FFFFFF' },
  body: { paddingHorizontal: 18, paddingTop: 18, gap: 14 },
});
