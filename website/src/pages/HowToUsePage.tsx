import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Check, Maximize2, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PageRoute } from '../components/Header';
import { PROJECT_LINKS, REPO_META } from '../config/links';
import { TESTABLE_CHECKLIST } from '../data/guideData';

gsap.registerPlugin(ScrollTrigger);

interface HowToUsePageProps {
  onNavigate?: (route: PageRoute) => void;
}

interface GuideScreen {
  step: string;
  title: string;
  navPath: string;
  src: string;
  alt: string;
  summary: string;
  actions: string[];
}

const APP_WALKTHROUGH: GuideScreen[] = [
  {
    step: '01',
    title: 'Home & guided intake',
    navPath: 'Home → Add a document',
    src: '/assets/app-home.png',
    alt: 'UnfoldIt app home screen showing Your cases and guided Add a document intake',
    summary:
      'Open UnfoldIt to see active cases sorted by urgency. Tap Add a document to start from camera, files, paste, or system share while keeping everything local on your phone.',
    actions: [
      'Review pending updates, open questions, and offline-pinned cases.',
      'Pick a goal first: Explain, Check for changes, or Compare.',
      'Confirm "Keep on this phone" before saving any file.',
    ],
  },
  {
    step: '02',
    title: 'Conditional result & draft question',
    navPath: 'Cases → Admission withdrawal',
    src: '/assets/app-decision.png',
    alt: 'UnfoldIt conditional refund screen showing 50% or 100% and unsent draft request',
    summary:
      'When an official notice omits details, UnfoldIt refuses to guess. Both outcomes stay visible alongside the exact source line and an unsent draft addressed to the right office.',
    actions: [
      'Inspect the conditional result ("50% or 100%") and its source date.',
      'Tap "Ask the office for the list" to preview the unsent draft.',
      'Verify zero attachments are added until you explicitly approve.',
    ],
  },
  {
    step: '03',
    title: 'Selective repair & recovery',
    navPath: 'Updates → A source changed · Settings → Recovery',
    src: '/assets/app-repair.png',
    alt: 'UnfoldIt source change review showing 62% to 65% selective repair and encrypted recovery screen',
    summary:
      'When a source figure changes, UnfoldIt proposes edits only where the fact actually applies, preserves unrelated figures, and lets you rehearse encrypted recovery.',
    actions: [
      'Check which sentences change (62% → 65%) and which stay untouched.',
      'Accept individual edits or tap "Keep my original".',
      'Open Recovery to verify encrypted backup status and local storage.',
    ],
  },
  {
    step: '04',
    title: 'Privacy boundary & data route',
    navPath: 'Settings → Architecture & privacy',
    src: '/assets/app-system.png',
    alt: 'UnfoldIt system architecture diagram separating public service, private phone case, and optional services',
    summary:
      'Check how UnfoldIt splits public notices from private files. Your documents, extracted facts, and drafts stay inside the phone vault with private cloud inference turned off by default.',
    actions: [
      'Public service tracks approved official notices by signed cursor.',
      'Private case logic runs directly on your Android device.',
      'Optional encrypted backup receives ciphertext only.',
    ],
  },
];

const NAV_MAP = [
  { tab: 'Home', does: 'See open cases, offline pins, and start a guided intake.' },
  { tab: 'Cases', does: 'Inspect conditional answers, source dates, and unsent drafts.' },
  { tab: 'Updates', does: 'Review revised notices and accept or reject selective edits.' },
  { tab: 'Settings', does: 'Run Phase 1 engine checks, manage recovery, and offline voice.' },
] as const;

export function HowToUsePage({ onNavigate }: HowToUsePageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [zoomedScreen, setZoomedScreen] = useState<GuideScreen | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const activeScreen = APP_WALKTHROUGH[activeStepIdx] ?? APP_WALKTHROUGH[0];

  const totalChecks = TESTABLE_CHECKLIST.reduce((acc, item) => acc + item.steps.length, 0);
  const completedChecks = Object.values(checkedSteps).filter(Boolean).length;
  const progressPct = totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const steps = root.querySelectorAll<HTMLElement>('[data-hu-step]');
      steps.forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 56%',
          end: 'bottom 44%',
          onEnter: () => setActiveStepIdx(idx),
          onEnterBack: () => setActiveStepIdx(idx),
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!zoomedScreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedScreen(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedScreen]);

  const toggleCheck = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div ref={pageRef} className="hu-page">
      {/* ACT I · Electric #efff82 Hero + Real Tilted App Screen Preview */}
      <section className="hu-hero grain-layer">
        <div className="wrap">
          <div className="hu-hero-grid">
            <div data-hero-enter className="hu-hero-copy">
              <h1 className="hero-upright-title">
                <strong>Open the app,</strong>
                <br />
                <span className="hero-marker">walk through</span>
                <br />
                <span className="hero-stroke">every screen.</span>
              </h1>

              <p className="hu-hero-lead">
                Real screens, navigation paths, and a step-by-step checklist to verify every built feature directly on Android.
              </p>

              <div className="hu-hero-meta">
                <span>{REPO_META.testDevice}</span>
                <span>{REPO_META.currentPhase}</span>
              </div>

              <div className="hu-hero-actions">
                <a href="#walkthrough" className="btn-ink">
                  <span>Start walkthrough</span>
                  <ArrowRight size={15} />
                </a>
                <a href="#self-check" className="hero-text-link">
                  Jump to checklist ↓
                </a>
              </div>
            </div>

            <div data-hero-enter className="hu-hero-stage">
              <button
                type="button"
                className="hu-hero-plate"
                onClick={() => setZoomedScreen(APP_WALKTHROUGH[0])}
                aria-label="Inspect UnfoldIt home screen screenshot full size"
              >
                <img src="/assets/app-home.png" alt="UnfoldIt Android app home and intake screens" />
              </button>
              <button
                type="button"
                className="hu-hero-plate-back"
                onClick={() => setZoomedScreen(APP_WALKTHROUGH[1])}
                aria-label="Inspect UnfoldIt decision screen screenshot full size"
              >
                <img src="/assets/app-decision.png" alt="UnfoldIt conditional refund and draft request screens" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ACT II · Deep Drafting Forest · Scroll-Linked 4-Screen Interactive Walkthrough */}
      <section id="walkthrough" data-header-tone="dark" className="hu-walk-section grain-layer">
        <div className="wrap">
          <div className="hu-walk-head">
            <h2 className="hu-walk-title">Screen-by-screen guide.</h2>
            <p className="hu-walk-sub">
              Scroll through each step or select one directly. Click the screenshot to inspect it full size.
            </p>
          </div>

          <div className="hu-walk-grid">
            <div className="hu-steps-col">
              {APP_WALKTHROUGH.map((screen, i) => {
                const active = activeStepIdx === i;
                return (
                  <button
                    key={screen.step}
                    type="button"
                    data-hu-step
                    onClick={() => setActiveStepIdx(i)}
                    className={`hu-step ${active ? 'is-active' : ''}`}
                  >
                    <span className="hu-step-num">{screen.step}</span>
                    <div className="hu-step-body">
                      <span className="hu-step-path">{screen.navPath}</span>
                      <h3 className="hu-step-title">{screen.title}</h3>
                      <p className="hu-step-desc">{screen.summary}</p>
                      <ul className="hu-step-list">
                        {screen.actions.map((act) => (
                          <li key={act}>{act}</li>
                        ))}
                      </ul>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="hu-preview-sticky">
              <div className="hu-preview-frame">
                <div className="hu-preview-bar">
                  <span className="hu-preview-path">{activeScreen.navPath}</span>
                  <button
                    type="button"
                    className="hu-preview-zoom"
                    onClick={() => setZoomedScreen(activeScreen)}
                    aria-label={`Expand ${activeScreen.title}`}
                  >
                    <Maximize2 size={14} />
                    <span>Expand</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="hu-preview-canvas"
                  onClick={() => setZoomedScreen(activeScreen)}
                  aria-label={`Inspect ${activeScreen.title} full size`}
                >
                  <img
                    key={activeScreen.src}
                    src={activeScreen.src}
                    alt={activeScreen.alt}
                    className="hu-preview-img"
                  />
                </button>

                <div className="hu-preview-foot">
                  <strong>{activeScreen.title}</strong>
                  <span>{activeScreen.step} / 04</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT III · Warm Archival Linen · Bottom-Tab Navigation Map */}
      <section className="hu-navmap-section grain-layer">
        <div className="wrap">
          <div className="hu-navmap-head">
            <h2 className="hu-navmap-title">Where each tab takes you.</h2>
            <p className="hu-navmap-tip">
              Turn on airplane mode before starting to verify offline PDF rendering and voice.
            </p>
          </div>

          <div className="hu-navmap-grid">
            {NAV_MAP.map((item, idx) => (
              <div key={item.tab} className="hu-navmap-col">
                <span className="hu-navmap-idx">0{idx + 1}</span>
                <h3 className="hu-navmap-tab">{item.tab}</h3>
                <p className="hu-navmap-desc">{item.does}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACT IV · Pale Mineral Celadon · Interactive Self-Check Checklist */}
      <section id="self-check" className="hu-check-section grain-layer">
        <div className="wrap">
          <div className="hu-check-head">
            <div>
              <h2 className="hu-check-title">Check each feature yourself.</h2>
              <p className="hu-check-sub">
                Tick off each line as you verify it inside the Android build.
              </p>
            </div>

            <div className="hu-check-controls">
              <div className="hu-progress-box">
                <span>{completedChecks} of {totalChecks} verified</span>
                <div className="hu-progress-track">
                  <div className="hu-progress-fill" style={{ width: `${progressPct}%` }} />
                </div>
              </div>

              <button
                type="button"
                className="hu-reset-btn"
                onClick={() => setCheckedSteps({})}
                disabled={completedChecks === 0}
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="hu-check-grid">
            {TESTABLE_CHECKLIST.map((item) => (
              <article key={item.id} className="hu-check-card">
                <div className="hu-check-top">
                  <span className="hu-check-num">{item.id}</span>
                  <span className="hu-check-where">{item.where}</span>
                </div>
                <h3 className="hu-check-area">{item.area}</h3>
                <div className="hu-check-steps">
                  {item.steps.map((step, i) => {
                    const key = `${item.id}-${i}`;
                    const done = !!checkedSteps[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleCheck(key)}
                        className={`hu-check-row ${done ? 'is-done' : ''}`}
                      >
                        <span className={`hu-check-box ${done ? 'is-done' : ''}`} aria-hidden="true">
                          {done && <Check size={13} strokeWidth={3} />}
                        </span>
                        <span className="hu-check-text">{step}</span>
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ACT V · Deep Oxblood Cloth · Next Steps */}
      <section data-header-tone="dark" className="hu-close-section">
        <div className="wrap hu-close-grid">
          <h2 className="hu-close-title">Ready to inspect the source or raw proof?</h2>
          <div className="hu-close-actions">
            <a
              href={PROJECT_LINKS.github}
              target="_blank"
              rel="noreferrer"
              className="hu-btn-lime"
            >
              <span>Open GitHub repo</span>
              <ArrowUpRight size={15} />
            </a>
            {onNavigate && (
              <button
                type="button"
                className="hu-close-link"
                onClick={() => onNavigate('tests')}
              >
                See all 27 test screenshots →
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Full-Resolution Screenshot Viewer */}
      {zoomedScreen && (
        <div
          className="tp-lb-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedScreen.title}
          onClick={() => setZoomedScreen(null)}
        >
          <div className="tp-lb-bar" onClick={(e) => e.stopPropagation()}>
            <div>
              <p className="tp-lb-meta">{zoomedScreen.navPath}</p>
              <p className="tp-lb-title">{zoomedScreen.title}</p>
            </div>
            <button
              type="button"
              className="tp-lb-btn"
              onClick={() => setZoomedScreen(null)}
              aria-label="Close screenshot viewer"
            >
              <X size={18} />
            </button>
          </div>
          <div className="tp-lb-stage" onClick={(e) => e.stopPropagation()}>
            <p className="tp-lb-caption">{zoomedScreen.summary}</p>
            <div className="tp-lb-frame">
              <img src={zoomedScreen.src} alt={zoomedScreen.alt} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
