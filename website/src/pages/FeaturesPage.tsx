import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Search, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PageRoute } from '../components/Header';
import { EXPLANATION_LEVELS, FEATURES, LIMITS, PRIORITY_FIVE, type Stage } from '../data/features';

gsap.registerPlugin(ScrollTrigger);

interface FeaturesPageProps {
  onNavigate: (route: PageRoute) => void;
}

const STAGE_FILTERS: ('All' | Stage)[] = ['All', 'Demo', 'Pilot', 'Expansion'];

/* Unique tactile print-stock colors over the deep drafting forest (#0c2f23):
   Ivory Rag -> Terracotta Clay -> Mineral Sage -> Ochre Parchment -> Smoked Plum */
const STACK_THEMES = ['is-ivory', 'is-clay', 'is-sage', 'is-ochre', 'is-plum'] as const;

function CardVisual({ index }: { index: number }) {
  const [ledgerIdx, setLedgerIdx] = useState<0 | 1 | 2>(2);
  const [alertFired, setAlertFired] = useState(true);
  const [boardVerified, setBoardVerified] = useState(true);
  const [linkReplaced, setLinkReplaced] = useState(true);
  const [chainIdx, setChainIdx] = useState<0 | 1 | 2>(2);

  if (index === 0) {
    const entries = [
      { date: '16 Nov', state: 'Superseded', result: '0%' },
      { date: '27 Nov', state: 'Scan read', result: '50%' },
      { date: '15 Dec', state: 'Partial list', result: '50% / 100%' },
    ];
    return (
      <div className="fp-vis fp-vis-ivory">
        <div className="fp-vis-head">
          <span>DU Ph.D. ledger</span>
        </div>
        <div className="fp-vis-tabs">
          {entries.map((e, i) => (
            <button
              key={e.date}
              type="button"
              onClick={() => setLedgerIdx(i as 0 | 1 | 2)}
              className={`fp-vis-tab ${ledgerIdx === i ? 'is-on' : ''}`}
            >
              <span className="fp-vis-tab-d">{e.date}</span>
              <span className="fp-vis-tab-s">{e.state}</span>
            </button>
          ))}
        </div>
        <div className="fp-vis-foot">
          <span>18 Dec withdrawal</span>
          <strong>{entries[ledgerIdx]?.result}</strong>
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="fp-vis fp-vis-clay">
        <div className="fp-vis-head">
          <span>Exam recall watch</span>
          <button
            type="button"
            className="fp-vis-action"
            onClick={() => setAlertFired((v) => !v)}
          >
            <RotateCcw size={12} />
            <span>{alertFired ? 'Reset' : 'Simulate'}</span>
          </button>
        </div>
        <div className="fp-vis-body">
          <p className="fp-vis-metric">
            {alertFired ? '17 Jan → 22 Jan' : 'Exam: 17 Jan'}
          </p>
          <p className="fp-vis-note">
            {alertFired
              ? 'Scanning once started the watch automatically.'
              : 'Tap Simulate to see a revised exam date.'}
          </p>
        </div>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="fp-vis fp-vis-sage">
        <div className="fp-vis-head">
          <span>Corridor board sheet</span>
          <button
            type="button"
            className="fp-vis-action"
            onClick={() => setBoardVerified((v) => !v)}
          >
            <span>{boardVerified ? 'Pending' : 'Verify'}</span>
          </button>
        </div>
        <div className="fp-vis-body">
          <p className="fp-vis-metric">
            {boardVerified ? 'Verified, roll numbers hidden' : 'Check with office'}
          </p>
          <p className="fp-vis-note">
            {boardVerified
              ? 'Confirmed by a person before alerting.'
              : 'Unverified photos never send firm alerts.'}
          </p>
        </div>
      </div>
    );
  }

  if (index === 3) {
    return (
      <div className="fp-vis fp-vis-ochre">
        <div className="fp-vis-head">
          <span>Forwarded group card</span>
          <button
            type="button"
            className="fp-vis-action"
            onClick={() => setLinkReplaced((v) => !v)}
          >
            <span>{linkReplaced ? 'Original' : 'Update'}</span>
          </button>
        </div>
        <div className="fp-vis-body">
          <p className="fp-vis-metric">
            {linkReplaced ? 'Notice replaced' : 'Original date active'}
          </p>
          <p className="fp-vis-note">
            {linkReplaced
              ? 'Old link updates in place on every phone.'
              : 'Showing 25 Nov 2026 from the original copy.'}
          </p>
        </div>
      </div>
    );
  }

  const days = [
    { d: '14 Dec', label: 'Change posted', res: 'Two exam dates moved' },
    { d: '16 Dec', label: 'Withdrawn', res: 'Original dates restored' },
    { d: 'Today', label: 'Active copy', res: 'Original dates apply' },
  ];
  return (
    <div className="fp-vis fp-vis-plum">
      <div className="fp-vis-head">
        <span>Dated status chain</span>
      </div>
      <div className="fp-vis-chain">
        {days.map((item, i) => (
          <button
            key={item.d}
            type="button"
            onClick={() => setChainIdx(i as 0 | 1 | 2)}
            className={`fp-vis-step ${chainIdx === i ? 'is-on' : ''}`}
          >
            <span className="fp-vis-step-d">{item.d}</span>
            <span className="fp-vis-step-l">{item.label}</span>
            {chainIdx === i && <Check size={14} />}
          </button>
        ))}
      </div>
      <div className="fp-vis-foot">
        <span>On {days[chainIdx]?.d}</span>
        <strong>{days[chainIdx]?.res}</strong>
      </div>
    </div>
  );
}

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [stageFilter, setStageFilter] = useState<'All' | Stage>('All');
  const [groupFilter, setGroupFilter] = useState<'all' | 'reading' | 'watching'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLevel, setActiveLevel] = useState(0);
  const [lockedFeatureId, setLockedFeatureId] = useState<string | null>(null);

  const q = searchQuery.trim().toLowerCase();
  const filtered = FEATURES.filter((f) => {
    const matchStage = stageFilter === 'All' || f.stage === stageFilter;
    const matchGroup = groupFilter === 'all' || f.group === groupFilter;
    const matchQuery =
      !q ||
      f.id.toLowerCase().includes(q) ||
      f.title.toLowerCase().includes(q) ||
      f.behavior.toLowerCase().includes(q) ||
      f.guard.toLowerCase().includes(q);
    return matchStage && matchGroup && matchQuery;
  });

  const activeSpotlightIdx = lockedFeatureId
    ? filtered.findIndex((f) => f.id === lockedFeatureId)
    : -1;
  const activeSpotlight = activeSpotlightIdx >= 0 ? filtered[activeSpotlightIdx] : null;

  useEffect(() => {
    if (!lockedFeatureId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLockedFeatureId(null);
      } else if (e.key === 'ArrowRight' && filtered.length > 0) {
        const idx = filtered.findIndex((f) => f.id === lockedFeatureId);
        const next = filtered[(idx + 1) % filtered.length];
        if (next) setLockedFeatureId(next.id);
      } else if (e.key === 'ArrowLeft' && filtered.length > 0) {
        const idx = filtered.findIndex((f) => f.id === lockedFeatureId);
        const prev = filtered[(idx - 1 + filtered.length) % filtered.length];
        if (prev) setLockedFeatureId(prev.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lockedFeatureId, filtered]);

  const level = EXPLANATION_LEVELS[activeLevel] ?? EXPLANATION_LEVELS[0];

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Sticky stack depth scale-down choreography for the 5 flagship rounded cards
      const slots = Array.from(root.querySelectorAll<HTMLElement>('[data-fp-slot]'));
      slots.forEach((slot, i) => {
        const card = slot.querySelector<HTMLElement>('.fp-stack-card');
        const next = slots[i + 1];
        if (!card || !next) return;
        gsap.to(card, {
          scale: 0.94,
          y: -14,
          opacity: 0.82,
          ease: 'none',
          scrollTrigger: {
            trigger: next,
            start: 'top 82%',
            end: 'top 22%',
            scrub: 0.65,
          },
        });
      });

      // Gentle crisp staggered reveal for the Swiss 21-feature matrix
      const tiles = root.querySelectorAll<HTMLElement>('.ftm-tile');
      if (tiles.length > 0) {
        gsap.fromTo(
          tiles,
          { y: 18, opacity: 0.01 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
            stagger: { amount: 0.35, from: 'start' },
            scrollTrigger: {
              trigger: '[data-fp-grid]',
              start: 'top 86%',
              once: true,
            },
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="fp-page">
      {/* ACT I · Electric #efff82 Hero matching Landing Page */}
      <section className="fp-hero grain-layer">
        <div className="wrap fp-hero-inner">
          <div className="fp-hero-grid">
            <h1 data-hero-enter className="hero-upright-title">
              <strong>Every</strong>{' '}
              <span className="hero-marker">feature</span>
              <br />
              <strong>has a</strong>{' '}
              <span className="hero-stroke">proof.</span>
            </h1>

            <div data-hero-enter className="fp-hero-side">
              <p className="fp-hero-lead">
                Reading, tracking, repair, and recovery built to pass real verification tests.
              </p>

              <a href="#all-features" className="btn-ink">
                <span>Browse all 21 features</span>
                <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ACT II · Deep Drafting Forest + Sticky Stacking Rounded Cards */}
      <section data-header-tone="dark" className="fp-stack-section grain-layer">
        <div className="wrap">
          <div className="fp-section-head">
            <h2 data-gsap-lines className="fp-section-title">
              <span className="line-mask">
                <span data-gsap-line style={{ display: 'block' }}>
                  Five features built
                </span>
              </span>
              <span className="line-mask">
                <span data-gsap-line style={{ display: 'block' }}>
                  for the gap chats miss.
                </span>
              </span>
            </h2>
          </div>

          <div className="fp-stack-deck">
            {PRIORITY_FIVE.map((item, i) => {
              const theme = STACK_THEMES[i % STACK_THEMES.length];
              return (
                <div
                  key={item.rank}
                  data-fp-slot
                  className="fp-stack-slot"
                  style={{ top: `calc(82px + ${i * 18}px)` }}
                >
                  <article className={`fp-stack-card ${theme}`}>
                    <div className="fp-stack-copy">
                      <h3 className="fp-stack-title">{item.name}</h3>
                      <p className="fp-stack-gap">{item.gap}</p>
                      <p className="fp-stack-honesty">{item.honesty}</p>
                    </div>

                    <div className="fp-stack-visual">
                      <CardVisual index={i} />
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ACT III · Warm Archival Linen · Interactive 3-Level Explanation Deck */}
      <section className="fp-levels grain-layer">
        <div className="wrap">
          <div className="fp-levels-grid">
            <div>
              <h2 className="fp-levels-title">
                Three levels of explanation.
              </h2>
              <p className="fp-levels-sub">
                UnfoldIt always labels whether you are reading exact source text, a plain explanation, or a rule-based decision.
              </p>

              <div className="fp-level-tabs" role="tablist" aria-label="Explanation levels">
                {EXPLANATION_LEVELS.map((lvl, idx) => (
                  <button
                    key={lvl.level}
                    type="button"
                    role="tab"
                    aria-selected={activeLevel === idx}
                    onClick={() => setActiveLevel(idx)}
                    className={`fp-level-tab ${activeLevel === idx ? 'is-active' : ''}`}
                  >
                    <span className="fp-level-num">{lvl.level}</span>
                    <span className="fp-level-name">{lvl.name}</span>
                    <ArrowRight size={16} className="fp-level-arrow" />
                  </button>
                ))}
              </div>
            </div>

            <div className="fp-level-plate" key={level.level}>
              <p className="fp-plate-avail">{level.availability}</p>
              <p className="fp-plate-summary">{level.summary}</p>
              <div className="fp-plate-sample">{level.sampleOutput}</div>
              <p className="fp-plate-guard">{level.guarantee}</p>

              <div className="fp-voice-note">
                <Volume2 size={16} />
                <span>Offline English and Hindi voice included.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT IV · Pale Mineral Celadon · Swiss 21-Feature Matrix + Click-to-Zoom Spotlight */}
      <section id="all-features" className="fp-deck-section grain-layer">
        <div className="wrap">
          <div className="fp-deck-head">
            <div>
              <h2 className="fp-deck-title">
                All {filtered.length} features
              </h2>
              <p className="fp-deck-legend">
                <span className="fp-leg-solid" aria-hidden="true" />
                <span>Demo</span>
                <span className="fp-leg-dashed" aria-hidden="true" />
                <span>Pilot</span>
              </p>
            </div>

            <div className="fp-filters">
              <label className="fp-search-wrap">
                <Search size={14} className="fp-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search"
                  aria-label="Search features"
                  className="fp-search-input"
                />
              </label>

              <div className="fp-filter-tabs" role="group" aria-label="Filter by stage">
                {STAGE_FILTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStageFilter(st)}
                    className={`fp-tab-link ${stageFilter === st ? 'is-active' : ''}`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter by group"
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value as 'all' | 'reading' | 'watching')}
                className="fp-select"
              >
                <option value="all">All groups</option>
                <option value="reading">Reading &amp; deciding</option>
                <option value="watching">Watching &amp; recovering</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="fp-empty">No features match this filter.</p>
          ) : (
            <div
              data-fp-grid
              className={`ftm-grid ${activeSpotlight ? 'has-focus' : ''}`}
            >
              {filtered.map((f) => {
                const isActive = activeSpotlight?.id === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    className={`ftm-tile stage-${f.stage.toLowerCase()} ${isActive ? 'is-active' : ''}`}
                    onClick={() => setLockedFeatureId(f.id)}
                    aria-label={`${f.title} (${f.stage}). Click to read details.`}
                  >
                    <div className="ftm-tile-bottom">
                      <h3 className="ftm-title">{f.title}</h3>
                    </div>

                    <span className="ftm-ghost-num" aria-hidden="true">
                      {f.id.replace('F', '')}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Centered Zoom Spotlight Overlay (opens on click, zero pill tags) */}
        <div
          className={`ftm-overlay ${activeSpotlight ? 'is-visible is-locked' : ''}`}
          aria-hidden={!activeSpotlight}
          onClick={() => setLockedFeatureId(null)}
        >
          {activeSpotlight && (
            <div
              key={activeSpotlight.id}
              className="ftm-zoom-card"
              role="dialog"
              aria-modal={true}
              aria-label={activeSpotlight.title}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ftm-zoom-top">
                <p className="ftm-zoom-status">
                  {activeSpotlight.stage === 'Demo'
                    ? 'Available in the current demo'
                    : activeSpotlight.stage === 'Pilot'
                      ? 'Scheduled for pilot'
                      : 'Planned for expansion'}
                  {' · '}
                  {activeSpotlight.group === 'reading' ? 'Reading & deciding' : 'Watching & recovering'}
                </p>

                <button
                  type="button"
                  className="ftm-zoom-close"
                  onClick={() => setLockedFeatureId(null)}
                  aria-label="Close feature details"
                >
                  <X size={16} />
                </button>
              </div>

              <h3 className="ftm-zoom-title">{activeSpotlight.title}</h3>

              <div className="ftm-zoom-block">
                <p className="ftm-zoom-v">{activeSpotlight.behavior}</p>
              </div>

              <div className="ftm-zoom-guard">
                <p className="ftm-zoom-gv">{activeSpotlight.guard}</p>
              </div>

              <div className="ftm-zoom-foot">
                <span className="ftm-zoom-count">
                  {String(activeSpotlightIdx + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
                </span>

                <div className="ftm-zoom-nav">
                  <button
                    type="button"
                    onClick={() => {
                      const prev = filtered[(activeSpotlightIdx - 1 + filtered.length) % filtered.length];
                      if (prev) setLockedFeatureId(prev.id);
                    }}
                  >
                    <ArrowLeft size={14} />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = filtered[(activeSpotlightIdx + 1) % filtered.length];
                      if (next) setLockedFeatureId(next.id);
                    }}
                  >
                    <span>Next</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ACT V · Quiet Obsidian Limits Strip leading straight into #ff8743 Poster Footer */}
      <section data-header-tone="dark" className="fp-limits-section">
        <div className="wrap">
          <div className="fp-limits-grid">
            <div>
              <h2 className="fp-limits-title">What stays strictly off-limits.</h2>
            </div>
            <div>
              <ul className="fp-limits-list">
                {LIMITS.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <div style={{ marginTop: '2.25rem' }}>
                <button type="button" className="fp-limits-btn" onClick={() => onNavigate('tests')}>
                  <span>Inspect benchmark tests</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
