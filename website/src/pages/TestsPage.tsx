import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ModelLogo } from '../components/BrandMarks';
import type { PageRoute } from '../components/Header';
import { Lightbox } from '../components/Lightbox';
import { TestsVisualReports } from '../components/TestsVisualReports';
import { PROJECT_LINKS } from '../config/links';
import {
  ALL_SCREENSHOTS,
  DEC25_TEST1_CMAT,
  DEC25_TEST2_DU_PLAIN,
  DEC25_TEST3_DU_STRONG,
  DEC25_VERDICTS,
  DEC29_APPEAL_TEST,
  DEC29_SCOPE_TEST,
  DROPPED_CLAIMS,
  OUR_METHOD_RUNS,
  PHASE1_LINKER_ROUNDS,
  SHOT_GROUPS,
  UNEXPECTED_FINDINGS,
} from '../data/testsData';

gsap.registerPlugin(ScrollTrigger);

interface TestsPageProps {
  onNavigate?: (route: PageRoute) => void;
}

type ShotGroup = (typeof SHOT_GROUPS)[number]['id'];

export function TestsPage({ onNavigate }: TestsPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [shotGroup, setShotGroup] = useState<ShotGroup>('t3');
  const [activeShotIdx, setActiveShotIdx] = useState<number | null>(null);
  const [ledgerView, setLedgerView] = useState<'dec25' | 'dec29' | 'linker' | 'app'>('app');

  const visibleShots =
    shotGroup === 'all'
      ? ALL_SCREENSHOTS
      : ALL_SCREENSHOTS.filter((s) => s.group === shotGroup);

  const activeShot =
    activeShotIdx !== null && visibleShots[activeShotIdx]
      ? visibleShots[activeShotIdx]
      : null;

  const heroStack = ALL_SCREENSHOTS.slice(0, 3);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Scroll-drawn lollipop stems in the Visual Reports section
      const bars = root.querySelectorAll<HTMLElement>('[data-tp-bar]');
      bars.forEach((bar) => {
        const target = bar.dataset.tpBar ?? '0%';
        bar.style.width = target;
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.95,
            ease: 'power3.out',
            transformOrigin: 'left center',
            scrollTrigger: {
              trigger: bar,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const openShotById = (id: string) => {
    const foundInCurrent = visibleShots.findIndex((s) => s.id === id);
    if (foundInCurrent >= 0) {
      setActiveShotIdx(foundInCurrent);
      return;
    }
    setShotGroup('t3');
    const idx = ALL_SCREENSHOTS.filter((s) => s.group === 't3').findIndex((s) => s.id === id);
    setActiveShotIdx(idx >= 0 ? idx : 0);
  };

  return (
    <div ref={pageRef} className="tp-page">
      {/* ACT I · Electric #efff82 Hero + Fanned Real Screenshots */}
      <section className="tp-hero grain-layer">
        <div className="wrap">
          <div className="tp-hero-grid">
            <div data-hero-enter className="tp-hero-copy">
              <h1 className="hero-upright-title">
                <strong>Every test,</strong>
                <br />
                <span className="hero-marker">including</span>{' '}
                <span className="hero-stroke">failures.</span>
              </h1>

              <p className="tp-hero-lead">
                80 questions on 20 sample papers, plus 65 earlier chatbot runs and 27 screenshots. See the Android results in the ledger.
              </p>

              <div className="tp-hero-models" aria-label="Apps tested">
                <span>
                  <ModelLogo model="chatgpt" size={16} />
                  <span>ChatGPT Free</span>
                </span>
                <span>
                  <ModelLogo model="gemini" size={16} />
                  <span>Gemini Pro</span>
                </span>
                <span>
                  <ModelLogo model="claude" size={16} />
                  <span>Claude Sonnet 5.6</span>
                </span>
              </div>

              <div className="tp-hero-actions">
                <a href="#evidence-wall" className="btn-ink">
                  <span>Browse 27 screenshots</span>
                  <ArrowRight size={15} />
                </a>
                <a
                  href={`${PROJECT_LINKS.github}/tree/main/evidence`}
                  target="_blank"
                  rel="noreferrer"
                  className="hero-text-link"
                >
                  Raw files on GitHub ↗
                </a>
              </div>
            </div>

            <div data-hero-enter className="tp-hero-prints" aria-label="Preview real test captures">
              {heroStack.map((shot, i) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => openShotById(shot.id)}
                  className={`tp-print tp-print-${i}`}
                  aria-label={`Inspect ${shot.filename}`}
                >
                  <div className="tp-print-img">
                    <img src={shot.src} alt={`${shot.app} real screenshot`} />
                  </div>
                  <div className="tp-print-meta">
                    <span className="tp-print-app">
                      <ModelLogo model={shot.app.toLowerCase() as 'chatgpt' | 'gemini' | 'claude'} size={13} />
                      <span>{shot.app}</span>
                    </span>
                    <span className="tp-print-file">{shot.filename}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ACT II · Deep Drafting Forest · Full 27-Capture Real Screenshot Contact Sheet */}
      <section id="evidence-wall" data-header-tone="dark" className="tp-wall-section grain-layer">
        <div className="wrap">
          <div className="tp-wall-head">
            <div>
              <h2 className="tp-wall-title">Unedited screenshots.</h2>
              <p className="tp-wall-sub">
                Saved directly from live browser runs on 25 December 2026. Click any frame to read it full size.
              </p>
            </div>
            <span className="tp-wall-count">
              {visibleShots.length} {visibleShots.length === 1 ? 'capture' : 'captures'}
            </span>
          </div>

          <div className="tp-tabs tp-tabs-dark" role="tablist" aria-label="Filter screenshots by test">
            {SHOT_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={shotGroup === g.id}
                onClick={() => {
                  setShotGroup(g.id);
                  setActiveShotIdx(null);
                }}
                className={`tp-tab ${shotGroup === g.id ? 'is-active' : ''}`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="tp-sheet-grid">
            {visibleShots.map((shot, i) => (
              <button
                key={shot.id}
                type="button"
                onClick={() => setActiveShotIdx(i)}
                className="tp-frame"
                aria-label={`Open ${shot.filename}`}
              >
                <div className="tp-frame-img">
                  <img src={shot.src} alt={`${shot.app}: ${shot.title}`} decoding="async" />
                  <span className="tp-frame-zoom" aria-hidden="true">
                    <Maximize2 size={14} />
                  </span>
                </div>

                <div className="tp-frame-body">
                  <div className="tp-frame-top">
                    <span className="tp-frame-app">
                      <ModelLogo model={shot.app.toLowerCase() as 'chatgpt' | 'gemini' | 'claude'} size={14} />
                      <span>{shot.app}</span>
                      <span className="tp-frame-round">{shot.round}</span>
                    </span>
                    <span className={`tp-frame-verdict ${shot.isError ? 'is-err' : 'is-ok'}`}>
                      {shot.verdict}
                    </span>
                  </div>

                  <p className="tp-frame-cap">{shot.caption}</p>
                  <span className="tp-frame-file">{shot.filename}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ACT III · Pale Mineral Celadon · Visual Reports, Graphical Comparisons & Unexpected Findings */}
      <section className="tp-reports-section grain-layer">
        <div className="wrap">
          <div className="tp-reports-head">
            <h2 className="tp-reports-title">Reports &amp; numbers.</h2>
            <a href="#results-ledger" className="tp-jump-ledger">
              Jump to raw ledger ↓
            </a>
          </div>

          <TestsVisualReports />

          <div className="tp-findings-band">
            <h3 className="tp-findings-head">Three findings we did not expect.</h3>
            <div className="tp-findings-grid">
              {UNEXPECTED_FINDINGS.map((f) => (
                <article key={f.num} className="tp-finding-col">
                  <h4 className="tp-finding-title">{f.title}</h4>
                  <p className="tp-finding-desc">{f.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ACT IV · Deep Oxblood Cloth · Claims We Refused & Dropped */}
      <section data-header-tone="dark" className="tp-dropped-section">
        <div className="wrap tp-dropped-grid">
          <div>
            <h2 className="tp-dropped-title">Claims we refused to keep.</h2>
            <p className="tp-dropped-sub">
              Every line here was struck after real runs disproved it or showed existing chatbots already handle it well.
            </p>
            <div className="tp-dropped-actions">
              <a
                href={`${PROJECT_LINKS.github}/tree/main/evidence`}
                target="_blank"
                rel="noreferrer"
                className="tp-btn-lime"
              >
                <span>Verify on GitHub</span>
                <ArrowUpRight size={15} />
              </a>
              {onNavigate && (
                <button
                  type="button"
                  className="tp-link-light"
                  onClick={() => onNavigate('how-to-use')}
                >
                  How to test it yourself →
                </button>
              )}
            </div>
          </div>

          <ul className="tp-dropped-list">
            {DROPPED_CLAIMS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ACT V · Warm Archival Linen · Redesigned Full Results Ledger at the Very End */}
      <section id="results-ledger" className="tp-ledger-section grain-layer">
        <div className="wrap">
          <div className="tp-ledger-head">
            <div>
              <h2 className="tp-ledger-title">Full results ledger.</h2>
              <p className="tp-ledger-intro">
                Complete audit tables for every test session, preserved with denominators and disclosures.
              </p>
            </div>

            <div className="tp-tabs tp-tabs-light" role="tablist" aria-label="Test sessions">
              {(
                [
                  ['app', '31 Dec · Android'],
                  ['dec25', '25 Dec · 27 runs'],
                  ['dec29', '29 Dec · 38 chats'],
                  ['linker', 'Phase 1 · Linker'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={ledgerView === id}
                  onClick={() => setLedgerView(id)}
                  className={`tp-tab ${ledgerView === id ? 'is-active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {ledgerView === 'app' && (
            <div className="tp-ledger-dossier">
              <div className="tp-dossier-strip">
                <div><span>Correct answers</span><strong>59 of 60</strong></div>
                <div><span>Missing answers flagged</span><strong>20 of 20</strong></div>
                <div><span>Correct sum checks</span><strong>12 of 12</strong></div>
                <div><span>Invented values</span><strong>0</strong></div>
              </div>
              <p className="tp-dossier-note">
                On 31 December 2026 we tested 80 questions on 20 made-up papers used during development.
                The final build has yet to be scored on unseen papers.{' '}
                <a href={PROJECT_LINKS.github + '/blob/main/docs/signoff/phase-15.md'}>Read the test report ↗</a>
              </p>
            </div>
          )}

          {ledgerView === 'dec25' && (
            <div className="tp-ledger-dossier">
              <div className="tp-dossier-strip">
                <div><span>Session</span><strong>25 Dec 2026</strong></div>
                <div><span>Runs</span><strong>27 live chats</strong></div>
                <div><span>Mode</span><strong>Temporary / incognito</strong></div>
                <div><span>Accounts</span><strong>ChatGPT Free · Gemini Pro · Claude 5.6</strong></div>
              </div>

              <div className="tp-ledger-card">
                <h3 className="tp-lcard-title">Claim verdicts</h3>
                <div className="tp-table-scroll">
                  <table className="tp-ledger-table">
                    <thead>
                      <tr>
                        <th style={{ width: '28%' }}>Claim tested</th>
                        <th style={{ width: '13%' }}>Outcome</th>
                        <th style={{ width: '33%' }}>Observed result</th>
                        <th style={{ width: '26%' }}>Decision</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DEC25_VERDICTS.map((v) => (
                        <tr key={v.claim}>
                          <td className="tp-cell-strong">{v.claim}</td>
                          <td className={v.status === 'Survived' ? 'tp-ok' : 'tp-err'}>
                            {v.status === 'Survived' ? '● Survived' : '× Failed'}
                          </td>
                          <td>{v.result}</td>
                          <td className="tp-cell-muted">{v.implication}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="tp-ledger-pair">
                <div className="tp-ledger-card">
                  <h3 className="tp-lcard-title">DU plain prompt (0 of 9)</h3>
                  <div className="tp-table-scroll">
                    <table className="tp-ledger-table">
                      <thead>
                        <tr>
                          <th>App</th>
                          <th>Found</th>
                          <th>Search shown</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEC25_TEST2_DU_PLAIN.map((r) => (
                          <tr key={r.app}>
                            <td className="tp-cell-app">
                              <ModelLogo model={r.app.toLowerCase() as 'chatgpt' | 'gemini' | 'claude'} size={14} />
                              <span>{r.app}</span>
                            </td>
                            <td className="tp-err tp-mono">{r.found}</td>
                            <td className="tp-cell-muted">{r.searched}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="tp-ledger-card">
                  <h3 className="tp-lcard-title">CMAT calendar (Gemini 3 of 3)</h3>
                  <div className="tp-table-scroll">
                    <table className="tp-ledger-table">
                      <thead>
                        <tr>
                          <th>App</th>
                          <th>Runs 1 / 2 / 3</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEC25_TEST1_CMAT.map((r) => (
                          <tr key={r.app}>
                            <td className="tp-cell-app">
                              <ModelLogo model={r.app.toLowerCase() as 'chatgpt' | 'gemini' | 'claude'} size={14} />
                              <span>{r.app}</span>
                            </td>
                            <td className={`tp-mono ${r.app === 'Gemini' ? 'tp-ok' : ''}`}>
                              {r.r1} · {r.r2} · {r.r3}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="tp-ledger-card">
                <h3 className="tp-lcard-title">DU strong prompt · 18 Dec refund check</h3>
                <div className="tp-table-scroll">
                  <table className="tp-ledger-table">
                    <thead>
                      <tr>
                        <th style={{ width: '34%' }}>Check</th>
                        <th style={{ width: '22%' }}>ChatGPT</th>
                        <th style={{ width: '22%' }}>Claude</th>
                        <th style={{ width: '22%' }}>Gemini</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DEC25_TEST3_DU_STRONG.map((r) => (
                        <tr key={r.check}>
                          <td className="tp-cell-strong">{r.check}</td>
                          <td className={r.chatgpt.startsWith('Wrong') || r.chatgpt === 'No' ? 'tp-err' : ''}>
                            {r.chatgpt}
                          </td>
                          <td>{r.claude}</td>
                          <td className={r.gemini.startsWith('Wrong') || r.gemini === 'No' ? 'tp-err' : ''}>
                            {r.gemini}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="tp-ledger-card">
                <h3 className="tp-lcard-title">120-line local script (Windows OCR, no AI model)</h3>
                <div className="tp-table-scroll">
                  <table className="tp-ledger-table">
                    <thead>
                      <tr>
                        <th>Input</th>
                        <th>Result</th>
                        <th>Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {OUR_METHOD_RUNS.map((r) => (
                        <tr key={r.input}>
                          <td className="tp-cell-strong">{r.input}</td>
                          <td>{r.result}</td>
                          <td className="tp-mono">{r.time}</td>
                          <td className="tp-ok">{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="tp-dossier-note">
                  Disclosure: prototype script only. DU portal pages and refund rows were configured by hand, and Claude both ran and scored the 25 Dec comparison. Inspect the raw captures above directly.
                </p>
              </div>
            </div>
          )}

          {ledgerView === 'dec29' && (
            <div className="tp-ledger-dossier">
              <div className="tp-dossier-strip">
                <div><span>Session</span><strong>29 Dec 2026</strong></div>
                <div><span>Runs</span><strong>38 live chats</strong></div>
                <div><span>Mode</span><strong>Signed in</strong></div>
                <div><span>Outcome</span><strong>Both headline claims dropped</strong></div>
              </div>

              <div className="tp-ledger-pair">
                <div className="tp-ledger-card">
                  <h3 className="tp-lcard-title">Appeal route &amp; 15-day deadline</h3>
                  <div className="tp-table-scroll">
                    <table className="tp-ledger-table">
                      <thead>
                        <tr>
                          <th>App</th>
                          <th>Body</th>
                          <th>Order</th>
                          <th>Deadline</th>
                          <th>Contact</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEC29_APPEAL_TEST.map((r) => (
                          <tr key={r.app}>
                            <td className="tp-cell-app">
                              <ModelLogo model={r.app.toLowerCase() as 'chatgpt' | 'gemini' | 'claude'} size={14} />
                              <span>{r.app}</span>
                            </td>
                            <td className="tp-mono">{r.body}</td>
                            <td className="tp-mono">{r.order}</td>
                            <td className="tp-mono">{r.deadline}</td>
                            <td className="tp-mono">{r.contact}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="tp-ledger-card">
                  <h3 className="tp-lcard-title">Scope &amp; reach (ChatGPT only)</h3>
                  <div className="tp-table-scroll">
                    <table className="tp-ledger-table">
                      <thead>
                        <tr>
                          <th>Mode</th>
                          <th>Reach</th>
                          <th>Plain</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEC29_SCOPE_TEST.map((r) => (
                          <tr key={r.part}>
                            <td className="tp-cell-strong">{r.part}</td>
                            <td className="tp-mono">{r.reach}</td>
                            <td className="tp-mono">{r.plain}</td>
                            <td className="tp-mono">{r.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="tp-dossier-note">
                    R12 S miss: DU B.Tech. Spot Round III. ChatGPT gave the old date and missed the revised 27 August schedule posted two days later.
                  </p>
                </div>
              </div>
            </div>
          )}

          {ledgerView === 'linker' && (
            <div className="tp-ledger-dossier">
              <div className="tp-dossier-strip">
                <div><span>Frozen commit</span><strong>4a36b588b5</strong></div>
                <div><span>Rounds</span><strong>8 scored (R2 discarded)</strong></div>
                <div><span>Pre-set bar</span><strong>0 wrong · ≥70% auto</strong></div>
                <div><span>Shipped R9</span><strong>0 wrong · 46% auto · 84% first</strong></div>
              </div>

              <div className="tp-ledger-card">
                <h3 className="tp-lcard-title">All unseen linker rounds</h3>
                <div className="tp-table-scroll">
                  <table className="tp-ledger-table">
                    <thead>
                      <tr>
                        <th>Round</th>
                        <th>Wrong links (bar: 0)</th>
                        <th>Auto-linked (bar: ≥70%)</th>
                        <th>Offered first</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PHASE1_LINKER_ROUNDS.map((r) => (
                        <tr key={r.round}>
                          <td className="tp-mono tp-cell-strong">{r.round}</td>
                          <td className={`tp-mono ${r.wrong.startsWith('0') ? 'tp-ok' : 'tp-err'}`}>
                            {r.wrong}
                          </td>
                          <td className="tp-mono">{r.clearLinked}</td>
                          <td className="tp-mono tp-ok">{r.offeredFirst}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="tp-dossier-note">
                  Disclosed weakness: no human marked rounds 7 to 9 (three AI markers voted). Round 2 was discarded after its writer saw round 1 answers.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <Lightbox
        shot={activeShot}
        onClose={() => setActiveShotIdx(null)}
        onPrev={
          visibleShots.length > 1 && activeShotIdx !== null
            ? () => setActiveShotIdx((activeShotIdx - 1 + visibleShots.length) % visibleShots.length)
            : undefined
        }
        onNext={
          visibleShots.length > 1 && activeShotIdx !== null
            ? () => setActiveShotIdx((activeShotIdx + 1) % visibleShots.length)
            : undefined
        }
        positionLabel={
          activeShotIdx !== null
            ? `${String(activeShotIdx + 1).padStart(2, '0')} / ${String(visibleShots.length).padStart(2, '0')}`
            : undefined
        }
      />
    </div>
  );
}
