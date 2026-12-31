import { ArrowRight, ArrowUpRight, Check, RotateCcw, Play, Pause, Maximize2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PageRoute } from '../components/Header';
import { Lightbox } from '../components/Lightbox';
import { PROJECT_LINKS, REPO_META } from '../config/links';
import { APP_WALKTHROUGH as screens, CHAPTERS, DU_PDF, STEP_SECONDS, TESTABLE_CHECKLIST } from '../data/guideData';
interface HowToUsePageProps {
  onNavigate?: (route: PageRoute) => void;
}

const NAV_MAP = [
  { tab: 'Home', does: 'Replay the guide, scan a page or open a sample.' },
  { tab: 'Cases', does: 'Search saved papers by title, quote or date.' },
  { tab: 'Updates', does: 'Review changes and open the case they affect.' },
  { tab: 'Settings', does: 'Adjust language, voice and storage preferences.' },
] as const;

export function HowToUsePage({ onNavigate }: HowToUsePageProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const active = screens[index];
  const matches = screens.filter(item => [item.title, item.chapter, item.navPath, item.summary, item.note]
    .some(text => text.toLowerCase().includes(search.trim().toLowerCase())));
  const last = index === screens.length - 1;
  const expanded = zoom === null ? null : screens[zoom];

  function select(next: number) {
    setPlaying(false);
    setIndex(next);
    setSearch('');
  }

  function expand(next: number) {
    select(next);
    setZoom(next);
  }

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (last) setPlaying(false);
      else setIndex(index + 1);
    }, STEP_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, index, last]);
  const totalChecks = TESTABLE_CHECKLIST.reduce((acc, item) => acc + item.steps.length, 0);
  const completedChecks = Object.values(checkedSteps).filter(Boolean).length;
  const progressPct = totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;

  const toggleCheck = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="hu-page">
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
                <span className="hero-stroke">a DU case.</span>
              </h1>

              <p className="hu-hero-lead">
                Follow a DU notice from upload to evidence, reminders and an office draft. Explore {screens.length} screens across {CHAPTERS.length} chapters. Use public samples only for online AI.
              </p>

              <div className="hu-hero-meta">
                <span>{REPO_META.testDevice}</span>
                <span>{REPO_META.currentPhase}</span>
              </div>

              <div className="hu-hero-actions">
                <a href="#tour-card" className="btn-ink">
                  <span>Start tour</span>
                  <ArrowRight size={15} />
                </a>
                <a href="#self-check" className="hero-text-link">
                  Installation checklist ↓
                </a>
              </div>
            </div>

            <div data-hero-enter className="hu-hero-stage">
              <button
                type="button"
                className="hu-hero-plate"
                onClick={() => expand(0)}
                aria-label="Inspect UnfoldIt home screen screenshot full size"
              >
                <img src={screens[0].src} alt={screens[0].alt} />
              </button>
              <button
                type="button"
                className="hu-hero-plate-back"
                onClick={() => expand(1)}
                aria-label="Inspect UnfoldIt Add document screen screenshot full size"
              >
                <img src={screens[1].src} alt={screens[1].alt} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="walkthrough" data-header-tone="dark" className="hu-walk-section grain-layer">
        <div className="wrap">
          <div className="hu-walk-head">
            <h2 className="hu-walk-title">Take the tour.</h2>
            <p className="hu-walk-sub">Play the cards in order or jump to a screen. Tap a screenshot to enlarge it. Combines the Android walkthrough with fresh captures of Track changes and online AI from the updated v0.0.1 release.</p>
          </div>
          <div className="tour-tools" id="tour-card">
            <select aria-label="Jump to chapter" value={active.chapter} onChange={e => select(screens.findIndex(s => s.chapter === e.target.value))}>
              {CHAPTERS.map(ch => <option key={ch}>{ch}</option>)}
            </select>
            <input type="search" aria-label="Search tour" placeholder="Search screens or features" value={search}
              onChange={e => { setPlaying(false); setSearch(e.target.value); }} />
            <a href={DU_PDF} download>Download DU paper ↓</a>
          </div>
          {search.trim() && (
            <div className="tour-results">
              {matches.length === 0 && <p>No matching screens. Try “date” or “voice”.</p>}
              {matches.map(s => <button key={s.id} onClick={() => select(screens.indexOf(s))}>{s.step} · {s.title}</button>)}
            </div>
          )}
          <article className="vp-empty-card tour-card">
            <button className="tour-image" onClick={() => expand(index)} aria-label="Expand screenshot">
              <img src={active.src} alt={active.alt} width="1080" height="2400" />
              <Maximize2 size={17} />
            </button>
            <div className="tour-copy">
              <div className="tour-controls">
                <button className="vp-play-icon" aria-label={playing ? 'Pause tour' : 'Play tour'} onClick={() => {
                  setSearch('');
                  if (last && !playing) setIndex(0);
                  setPlaying(!playing);
                }}>{playing ? <Pause size={19} /> : <Play size={19} />}</button>
                <button disabled={!index} onClick={() => select(index - 1)}>Back</button>
                <button onClick={() => select(last ? 0 : index + 1)}>{last ? 'Restart' : 'Next →'}</button>
                <span className="font-mono">{active.step} / {screens.length}</span>
              </div>
              <progress aria-label="Tour progress" value={index + 1} max={screens.length} />
              <div aria-live={playing ? 'off' : 'polite'}>
                <p className="font-mono">{active.navPath}</p>
                <h3 className="vp-empty-title">{active.title}</h3>
                <p className="vp-empty-copy">{active.summary}</p>
                <p className="vp-empty-copy">{active.note}</p>
              </div>
              <select value={index} aria-label="Jump to screen" onChange={e => select(Number(e.target.value))}>
                {CHAPTERS.map(ch => <optgroup label={ch} key={ch}>
                  {screens.map((s,i) => s.chapter === ch && <option key={s.id} value={i}>{s.step} · {s.title}</option>)}
                </optgroup>)}
              </select>
            </div>
          </article>
        </div>
      </section>
      {/* ACT III · Warm Archival Linen · Bottom-Tab Navigation Map */}
      <section className="hu-navmap-section grain-layer">
        <div className="wrap">
          <div className="hu-navmap-head">
            <h2 className="hu-navmap-title">Where each tab takes you.</h2>
            <p className="hu-navmap-tip">
              Without internet you can still read a paper and find lines. AI answers require a connection.
            </p>
          </div>

          <div className="hu-navmap-grid">
            {NAV_MAP.map((item) => (
              <div key={item.tab} className="hu-navmap-col">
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
              <h2 className="hu-check-title">Try it yourself.</h2>
              <p className="hu-check-sub">
                Get the <a href={PROJECT_LINKS.downloadApp} download><u>Android APK</u></a> and check each step as you go.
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

      <Lightbox
        shot={expanded && { ...expanded, app: 'UnfoldIt', test: expanded.navPath, caption: expanded.summary }}
        positionLabel={expanded ? expanded.step + ' / ' + screens.length : undefined}
        onClose={() => setZoom(null)}
        onPrev={zoom !== null && zoom > 0 ? () => expand(zoom - 1) : undefined}
        onNext={zoom !== null && zoom < screens.length - 1 ? () => expand(zoom + 1) : undefined}
      />
    </div>
  );
}
