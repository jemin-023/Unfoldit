import { ArrowRight, Layers, Maximize2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ArchitectureSection } from '../components/ArchitectureSection';
import { CherryBlossoms } from '../components/CherryBlossoms';
import { ForensicSection } from '../components/ForensicSection';
import type { PageRoute } from '../components/Header';
import { Lightbox } from '../components/Lightbox';
import { Reveal } from '../components/Reveal';
import { PROJECT_LINKS, REPO_META } from '../config/links';
import { CONTROLLER_STATES } from '../data/features';
import type { EvidenceShot } from '../data/testsData';
import { assetUrl } from '../utils/asset';
import { DU_NOTICE_CHAIN } from '../data/unfoldData';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
}

const DU_NOTICE_SHOT: EvidenceShot = {
  id: 'du-real-scan',
  title: 'DU Ph.D. Admission Extension Notice (16.11.2026)',
  app: 'ChatGPT',
  test: 'Real scanned source · du_phd_notice.pdf',
  src: assetUrl('du-notice-real.jpg'),
  caption:
    'The actual University of Delhi notice used in our 25 December 2026 live tests. It prints 25 November 2026 and never mentions that two later notices replaced it.',
  verdict: 'Missed update',
  isError: true,
};

const APP_CARDS: {
  id: string;
  pos: 'left' | 'center' | 'right';
  idx: string;
  tag: string;
  title: string;
  desc: string;
  src: string;
  alt: string;
  shot: EvidenceShot;
}[] = [
  {
    id: 'card-home',
    pos: 'left',
    idx: '01',
    tag: 'First minute',
    title: 'Cases & goal-first intake',
    desc: 'Local-first intake with explicit opt-in watching.',
    src: assetUrl('app-home.png'),
    alt: 'UnfoldIt mobile app design: Your cases and guided intake',
    shot: {
      id: 'app-home-full',
      title: 'Cases & goal-first intake',
      app: 'ChatGPT',
      test: 'UnfoldIt UI · Phase 0–2 spec',
      src: assetUrl('app-home.png'),
      caption: 'Returning-user case list and guided intake where only the user sets the goal and privacy route.',
      verdict: 'Found update',
      isError: false,
    },
  },
  {
    id: 'card-decision',
    pos: 'center',
    idx: '02',
    tag: 'DU admission notice',
    title: 'Conditional result & draft request',
    desc: 'Holds both outcomes open until scope is confirmed.',
    src: assetUrl('app-decision.png'),
    alt: 'UnfoldIt mobile app design: conditional DU refund and unsent office draft',
    shot: {
      id: 'app-decision-full',
      title: 'Conditional DU refund & draft request',
      app: 'ChatGPT',
      test: 'UnfoldIt UI · Worked case DU',
      src: assetUrl('app-decision.png'),
      caption: 'Shows both branches openly when the official department list is unpublished, with an unsent draft ready for approval.',
      verdict: 'Found update',
      isError: false,
    },
  },
  {
    id: 'card-repair',
    pos: 'right',
    idx: '03',
    tag: 'UK ONS correction',
    title: 'Selective repair without blind overwrite',
    desc: 'Updates affected claims while keeping quotes intact.',
    src: assetUrl('app-repair.png'),
    alt: 'UnfoldIt mobile app design: ONS 62% to 65% selective repair and recovery',
    shot: {
      id: 'app-repair-full',
      title: 'ONS 62% to 65% selective repair & recovery',
      app: 'ChatGPT',
      test: 'UnfoldIt UI · Worked case ONS',
      src: assetUrl('app-repair.png'),
      caption: 'Flags only affected statements while keeping aggregate figures and historical quotes untouched.',
      verdict: 'Found update',
      isError: false,
    },
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [layerIdx, setLayerIdx] = useState(0);
  const [zoomShot, setZoomShot] = useState<EvidenceShot | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const currentNotice = DU_NOTICE_CHAIN[layerIdx] ?? DU_NOTICE_CHAIN[0];

  // Explicitly trigger muted hero video playback on every remount / return to Home
  useEffect(() => {
    const v = heroVideoRef.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    const tryPlay = () => {
      if (v.paused) {
        v.play().catch(() => {});
      }
    };
    tryPlay();
    v.addEventListener('loadeddata', tryPlay);
    v.addEventListener('canplay', tryPlay);
    const onVis = () => {
      if (!document.hidden) tryPlay();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      v.removeEventListener('loadeddata', tryPlay);
      v.removeEventListener('canplay', tryPlay);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const cycleNotice = () => {
    setLayerIdx((i) => (i + 1) % DU_NOTICE_CHAIN.length);
  };

  return (
    <div>
      {/* =================================================================
          ACT I · MADEINHAUS #efff82 HERO WITH REAL DOCUMENT IMAGERY
          Transparent fixed header above, full composition fits above the fold
          ================================================================= */}
      <section
        data-hero-stage
        className="act-mist grain-layer"
        style={{
          position: 'relative',
          minHeight: '100svh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
        }}
      >
        {/* Optional looping background video (configured in src/config/links.ts -> PROJECT_LINKS.heroVideo) */}
        {PROJECT_LINKS.heroVideo && (
          <video
            key={PROJECT_LINKS.heroVideo}
            ref={heroVideoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            src={PROJECT_LINKS.heroVideo}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.72,
              mixBlendMode: 'multiply',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />
        )}

        {/* Subtle studio-lit folded paper photo blended via multiply into #efff82 */}
        {!PROJECT_LINKS.heroVideo && (
          <div
            data-hero-bg
            aria-hidden="true"
            style={{
              position: 'absolute',
              right: '-6%',
              top: '50%',
              transform: 'translateY(-48%) rotate(6deg)',
              width: 'clamp(460px, 56vw, 880px)',
              opacity: 0.24,
              mixBlendMode: 'multiply',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          >
            <img
              src={assetUrl('hero-paper.jpg')}
              alt=""
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
        )}

        {/* Gentle falling cherry blossom petals across hero */}
        <CherryBlossoms />

        {/* Main above-the-fold composition */}
        <div
          className="wrap"
          style={{
            position: 'relative',
            zIndex: 2,
            paddingTop: 'calc(var(--nav-h) + clamp(1.25rem, 3.2vh, 2.75rem))',
            paddingBottom: 'clamp(1.25rem, 2.8vh, 2.25rem)',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div className="grid-12" style={{ alignItems: 'center', rowGap: '2.5rem' }}>
            {/* Left crisp editorial lockup */}
            <div className="span-6">
              <h1 data-hero-enter className="hero-upright-title">
                <strong>You</strong>{' '}
                <span className="hero-marker">believed</span>
                <br />
                <strong>the PDF you</strong>
                <br />
                <span className="hero-stroke">saved.</span>
              </h1>

              <p
                data-hero-enter
                style={{
                  marginTop: '1.5rem',
                  marginBottom: '1.85rem',
                  fontSize: 'clamp(1.06rem, 1.3vw, 1.24rem)',
                  fontWeight: 500,
                  lineHeight: 1.45,
                  color: '#141412',
                  opacity: 0.82,
                  maxWidth: '34ch',
                }}
              >
                We check if a newer notice replaced it.
              </p>

              <div data-hero-enter style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
                <button type="button" className="btn-ink" onClick={() => onNavigate('tests')}>
                  <span>See the tests</span>
                  <ArrowRight size={15} />
                </button>
                <button type="button" className="hero-text-link" onClick={() => onNavigate('how-to-use')}>
                  Try simulators
                </button>
              </div>
            </div>

            {/* Right: Award-winning tilted layered composition — Real DU Notice PDF + Counter-tilted Card */}
            <div className="span-6">
              <div className="hero-exhibit-cluster">
                {/* Outer wrapper owns tilt + GSAP scroll parallax; inner owns float animation */}
                <div data-hero-scan data-hero-enter className="hero-pdf-anchor">
                  <button
                    type="button"
                    onClick={() => setZoomShot(DU_NOTICE_SHOT)}
                    className="hero-pdf-sheet"
                    aria-label="Inspect full-size real University of Delhi Ph.D. notice scan"
                  >
                    <img
                      src={assetUrl('du-notice-real.jpg')}
                      alt="Actual University of Delhi Ph.D. notice dated 16 November 2026"
                    />
                    <span className="hero-pdf-hover">
                      <Maximize2 size={12} />
                      <span>Inspect original PDF</span>
                    </span>
                  </button>
                </div>

                {/* Counter-tilted frosted Notice Unfolder overlapping cleanly lower-right */}
                <div
                  data-hero-card
                  data-hero-enter
                  className="hero-ledger-card hero-ledger-overlap"
                >
                  {/* Clean underlined 3-date tab rail */}
                  <div className="hero-date-tabs" role="tablist" aria-label="DU notice dates">
                    {DU_NOTICE_CHAIN.map((step, i) => (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={layerIdx === i}
                        onClick={() => setLayerIdx(i)}
                        className={`hero-date-tab ${layerIdx === i ? 'is-active' : ''}`}
                      >
                        {step.date.replace(' 2026', '')}
                      </button>
                    ))}
                  </div>

                  <div style={{ padding: '1.25rem 1.35rem 1.35rem' }}>
                    <p
                      style={{
                        margin: '0 0 0.4rem',
                        fontFamily: 'var(--font-display)',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color:
                          currentNotice.accent === 'red'
                            ? 'var(--signal-red)'
                            : currentNotice.accent === 'amber'
                            ? 'var(--amber-text)'
                            : 'var(--emerald-600)',
                      }}
                    >
                      {currentNotice.stateLabel}
                    </p>

                    <h2
                      className="font-display"
                      style={{
                        fontSize: '1.24rem',
                        fontWeight: 700,
                        margin: '0 0 0.95rem',
                        letterSpacing: '-0.03em',
                        lineHeight: 1.15,
                        color: 'var(--haus-black)',
                      }}
                    >
                      {currentNotice.docTitle}
                    </h2>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        borderTop: '1px solid rgba(20, 20, 18, 0.14)',
                        borderBottom: '1px solid rgba(20, 20, 18, 0.14)',
                        padding: '0.75rem 0',
                        gap: '0.75rem',
                        marginBottom: '0.85rem',
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b6a64', display: 'block', marginBottom: '0.15rem' }}>
                          Cutoff
                        </span>
                        <span className="font-display" style={{ fontSize: '1.18rem', fontWeight: 700, color: 'var(--haus-black)' }}>
                          {currentNotice.cutoff}
                        </span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b6a64', display: 'block', marginBottom: '0.15rem' }}>
                          18 Dec refund
                        </span>
                        <span
                          className="font-display"
                          style={{
                            fontSize: '1.18rem',
                            fontWeight: 700,
                            color:
                              currentNotice.accent === 'red'
                                ? 'var(--signal-red)'
                                : currentNotice.accent === 'amber'
                                ? 'var(--amber-text)'
                                : 'var(--emerald-600)',
                          }}
                        >
                          {currentNotice.refundDec18}
                        </span>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.85rem', lineHeight: 1.48, color: '#474640', margin: '0 0 1rem' }}>
                      {currentNotice.detail}
                    </p>

                    <button
                      type="button"
                      className="btn-ink"
                      onClick={cycleNotice}
                      style={{ width: '100%', justifyContent: 'space-between', minHeight: 42 }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Layers size={14} />
                        <span>
                          {layerIdx < 2
                            ? `Unfold ${DU_NOTICE_CHAIN[layerIdx + 1]?.date.replace(' 2026', '')}`
                            : 'Reset to 16 Nov'}
                        </span>
                      </span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal scroll anchor */}
        <div style={{ position: 'relative', zIndex: 2, borderTop: '1px solid rgba(33, 33, 33, 0.12)' }}>
          <div
            className="wrap"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '1rem',
              paddingTop: '0.75rem',
              paddingBottom: '0.75rem',
              fontFamily: 'var(--font-display)',
              fontSize: '0.82rem',
              fontWeight: 500,
              color: 'var(--haus-black)',
              opacity: 0.72,
            }}
          >
            <span>{REPO_META.currentPhase}</span>
            <span>Scroll ↓</span>
          </div>
        </div>
      </section>

      <ForensicSection onZoom={setZoomShot} />

      {/* =================================================================
          ACT III · #f3f3ef WARM OFF-WHITE · PINNED HORIZONTAL CARD GALLERY
          Large readable dual-phone spreads glide cleanly right -> left on scroll
          ================================================================= */}
      <section className="plane-paper grain-layer section-pad-sm" style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--paper-line)' }}>
        <div className="wrap">
          <Reveal>
            <div data-gsap-lines className="grid-12" style={{ rowGap: '2rem', marginBottom: '2.5rem', alignItems: 'end' }}>
              <div className="span-6">
                <h2 className="display-lg" style={{ color: 'var(--haus-black)' }}>
                  <span className="line-mask">
                    <span data-gsap-line style={{ display: 'block' }}>
                      The unit of work is a <em className="editorial">case</em>,
                    </span>
                  </span>
                  <span className="line-mask">
                    <span data-gsap-line style={{ display: 'block' }}>
                      not a chat thread.
                    </span>
                  </span>
                </h2>
              </div>
              <div className="span-6">
                <p className="lead-copy" style={{ margin: 0 }}>
                  A case keeps your goal, dated notices, linked lines, and approvals together.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Deterministic pipeline strip */}
          <div
            data-gsap-stagger
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.45rem',
              alignItems: 'center',
              padding: '1.25rem 0',
              borderTop: '1px solid var(--paper-line-strong)',
            }}
          >
            {CONTROLLER_STATES.map((state, idx) => (
              <div key={state} data-gsap-item style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    letterSpacing: '0.07em',
                    padding: '0.42rem 0.78rem',
                    border: '1px solid',
                    borderColor: idx === 3 || idx === 5 ? 'var(--haus-black)' : 'var(--paper-line-strong)',
                    background: idx === 3 || idx === 5 ? 'var(--haus-yellow)' : '#ffffff',
                    color: 'var(--haus-black)',
                  }}
                >
                  {state}
                </span>
                {idx < CONTROLLER_STATES.length - 1 && (
                  <ArrowRight size={13} style={{ color: 'var(--espresso-dim)' }} aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky overlapping rounded cards stack */}
      <section className="plane-paper grain-layer section-pad-sm" style={{ paddingTop: 'clamp(2.5rem, 5vw, 4rem)', paddingBottom: 'clamp(5rem, 9vw, 8rem)' }}>
        <div className="wrap">
          <div className="stack-deck">
            {APP_CARDS.map((card, i) => {
              const theme = i === 0 ? 'theme-white' : i === 1 ? 'theme-dark' : 'theme-lime';
              return (
                <div key={card.id} data-stack-slot className="stack-card-slot">
                  <article className={`stack-card ${theme}`}>
                    <div>
                      <p
                        className="font-mono"
                        style={{
                          fontSize: '0.68rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.09em',
                          margin: '0 0 0.45rem',
                          opacity: 0.72,
                        }}
                      >
                        {card.tag}
                      </p>
                      <h3
                        className="font-display"
                        style={{
                          margin: '0 0 0.75rem',
                          fontSize: 'clamp(1.35rem, 2.3vw, 1.9rem)',
                          fontWeight: 600,
                          letterSpacing: '-0.03em',
                          lineHeight: 1.08,
                        }}
                      >
                        {card.title}
                      </h3>
                      <p style={{ margin: '0 0 1.4rem', fontSize: '0.94rem', lineHeight: 1.54, opacity: 0.84, maxWidth: '40ch' }}>
                        {card.desc}
                      </p>
                      <button
                        type="button"
                        onClick={() => setZoomShot(card.shot)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.7rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.07em',
                          paddingBottom: '0.25rem',
                          borderBottom: '1px solid currentColor',
                        }}
                      >
                        <span>Inspect screens</span>
                        <Maximize2 size={11} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setZoomShot(card.shot)}
                      className="stack-card-media"
                      aria-label={`Inspect ${card.title}`}
                    >
                      <img src={card.src} alt={card.alt} />
                    </button>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ArchitectureSection onNavigate={onNavigate} githubUrl={PROJECT_LINKS.github} />

      <Lightbox shot={zoomShot} onClose={() => setZoomShot(null)} />
    </div>
  );
}
