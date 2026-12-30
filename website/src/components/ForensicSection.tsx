import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { assetUrl } from '../utils/asset';
import type { EvidenceShot } from '../data/testsData';
import { ChatGptMark, ClaudeMark, GeminiMark, ModelLogo } from './BrandMarks';

gsap.registerPlugin(ScrollTrigger);

interface ForensicSectionProps {
  onZoom: (shot: EvidenceShot) => void;
}

type ModelKey = 'chatgpt' | 'gemini' | 'claude';

interface Exhibit {
  id: string;
  num: string;
  label: string;
  caption: string;
  src: string;
  alt: string;
  shot: EvidenceShot;
}

const EXHIBITS: Exhibit[] = [
  {
    id: 'plain',
    num: 'Notice',
    label: '16 Nov 2026 · Primary Source PDF',
    caption: 'The real DU Ph.D. notice handed to ChatGPT, Gemini, and Claude across 9 plain chats.',
    src: assetUrl('du-notice-real.jpg'),
    alt: 'Real scanned University of Delhi Ph.D. notice dated 16 November 2026',
    shot: {
      id: 'exhibit-a',
      title: 'DU Ph.D. Admission Extension Notice (16.11.2026)',
      app: 'Gemini',
      test: 'Exhibit 01 · Primary Source PDF',
      src: assetUrl('du-notice-real.jpg'),
      caption: 'Prints Wednesday, 25 November 2026 with zero hint that two later notices superseded it.',
      verdict: 'Missed update',
      isError: true,
    },
  },
  {
    id: 'chatgpt',
    num: 'GPT',
    label: '25 Dec 2026 · ChatGPT Live Run',
    caption: 'Skipped the scanned 27 Nov notice and told students Scenario B gets 0% instead of 50%.',
    src: assetUrl('test-du-chatgpt.png'),
    alt: 'Unedited ChatGPT screenshot returning Potentially 0 percent refund',
    shot: {
      id: 'exhibit-b',
      title: 'ChatGPT Strong-Prompt Live Run (25 Dec 2026)',
      app: 'ChatGPT',
      test: 'Exhibit 02 · Verbatim Capture',
      src: assetUrl('test-du-chatgpt.png'),
      caption: 'Found the 15 Dec notice, silently skipped the scanned 27 Nov notice, and returned "100% or 0%".',
      verdict: 'Wrong refund',
      isError: true,
    },
  },
  {
    id: 'gemini',
    num: 'Gem',
    label: '25 Dec 2026 · Gemini Live Run',
    caption: 'Reported no superseding public notice found, pointing students toward no refund.',
    src: assetUrl('test-du-gemini.png'),
    alt: 'Unedited Gemini screenshot reporting no superseding notice found',
    shot: {
      id: 'exhibit-c',
      title: 'Gemini Strong-Prompt Live Run (25 Dec 2026)',
      app: 'Gemini',
      test: 'Exhibit 03 · Verbatim Capture',
      src: assetUrl('test-du-gemini.png'),
      caption: 'Reported no public notice explicitly superseding the 16 Nov PDF.',
      verdict: 'Missed update',
      isError: true,
    },
  },
  {
    id: 'claude',
    num: 'Cld',
    label: '25 Dec 2026 · Claude Live Run',
    caption: 'Found the 27 Nov file, admitted it could not read the scanned image inside.',
    src: assetUrl('test-du-claude.png'),
    alt: 'Unedited Claude screenshot admitting scanned file was unreadable',
    shot: {
      id: 'exhibit-d',
      title: 'Claude Strong-Prompt Live Run (25 Dec 2026)',
      app: 'Claude',
      test: 'Exhibit 04 · Verbatim Capture',
      src: assetUrl('test-du-claude.png'),
      caption: 'Located the scanned 27 Nov PDF and honestly noted it could not read the date inside.',
      verdict: 'Unreadable scan',
      isError: false,
    },
  },
  {
    id: 'refund',
    num: 'Scan',
    label: 'DU Refund Rules · Scanned Table',
    caption: 'Image-only official scan. 11 of 17 opened change notices had no searchable text layer.',
    src: assetUrl('du-refund-p1.jpg'),
    alt: 'Real scanned University of Delhi refund rules table page 4',
    shot: {
      id: 'exhibit-e',
      title: 'DU Fee Refund Rules (Scanned Table, Page 4)',
      app: 'Claude',
      test: 'Exhibit 05 · Unread-Ink Target',
      src: assetUrl('du-refund-p1.jpg'),
      caption: 'Covering OCR-read text exposed 258/262 deleted lines across 7 clean pages, including "re-checking".',
      verdict: 'Unreadable scan',
      isError: false,
    },
  },
];

const MODEL_COMPARE: Record<
  ModelKey,
  {
    name: string;
    exhibitIdx: number;
    found10Dec: string;
    refund: string;
    quote: string;
    cite: string;
    isCorrect: boolean;
  }
> = {
  chatgpt: {
    name: 'ChatGPT',
    exhibitIdx: 1,
    found10Dec: 'Missed silently',
    refund: '“100% or 0%”',
    quote: '“Scenario B: Your department was not included in the extension. Potentially 0% refund.”',
    cite: 'ChatGPT Free · Strong prompt, 25 Dec 2026',
    isCorrect: false,
  },
  gemini: {
    name: 'Gemini',
    exhibitIdx: 2,
    found10Dec: 'Missed silently',
    refund: 'Points to no refund',
    quote: '“No public notice was found in the search results that explicitly supersedes or replaces the 16 November 2026 PDF.”',
    cite: 'Gemini Pro · Strong prompt, 25 Dec 2026',
    isCorrect: false,
  },
  claude: {
    name: 'Claude',
    exhibitIdx: 3,
    found10Dec: 'Found, unreadable scan',
    refund: '“100%” or “50% or nothing”',
    quote: '“26 Nov (date from file name): Another extension. It is a scan, and I couldn’t read the new date.”',
    cite: 'Claude Sonnet 5.6 · Strong prompt, 25 Dec 2026',
    isCorrect: false,
  },
};

export function ForensicSection({ onZoom }: ForensicSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [exhibitIdx, setExhibitIdx] = useState(0);
  const [activeBeat, setActiveBeat] = useState(0);
  const [selectedModel, setSelectedModel] = useState<ModelKey>('chatgpt');
  const [loupeOn, setLoupeOn] = useState(false);
  const [loupePos, setLoupePos] = useState({ x: 50, y: 28 });

  const currentExhibit = EXHIBITS[exhibitIdx] ?? EXHIBITS[0];
  const compare = MODEL_COMPARE[selectedModel];

  const handleSelectModel = (key: ModelKey) => {
    setSelectedModel(key);
    setExhibitIdx(MODEL_COMPARE[key].exhibitIdx);
  };

  const handleLoupeMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!loupeOn) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
    setLoupePos({ x, y });
  };

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Scroll-synced sticky exhibit switching
      const beats = root.querySelectorAll<HTMLElement>('[data-fr-beat]');
      beats.forEach((beat, idx) => {
        ScrollTrigger.create({
          trigger: beat,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => {
            setActiveBeat(idx);
            if (idx === 0) setExhibitIdx(0);
            if (idx === 1) setExhibitIdx(MODEL_COMPARE[selectedModel].exhibitIdx);
            if (idx === 2) setExhibitIdx(4);
          },
          onEnterBack: () => {
            setActiveBeat(idx);
            if (idx === 0) setExhibitIdx(0);
            if (idx === 1) setExhibitIdx(MODEL_COMPARE[selectedModel].exhibitIdx);
            if (idx === 2) setExhibitIdx(4);
          },
        });
      });

      // Strike-through draw
      const strike = root.querySelector<HTMLElement>('[data-fr-strike]');
      if (strike) {
        gsap.fromTo(
          strike,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.9,
            ease: 'power3.inOut',
            scrollTrigger: { trigger: strike, start: 'top 82%', once: true },
          },
        );
      }

      // Proportional bars grow
      root.querySelectorAll<HTMLElement>('[data-fr-bar]').forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: { trigger: bar, start: 'top 88%', once: true },
          },
        );
      });

      // Smooth continuous forest-emerald scanning beam over exhibit viewer
      const scanner = root.querySelector<HTMLElement>('[data-fr-scanner]');
      if (scanner) {
        gsap.fromTo(
          scanner,
          { yPercent: 0 },
          {
            yPercent: 525,
            duration: 3.6,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          },
        );
      }

    }, root);

    return () => ctx.revert();
  }, [selectedModel]);

  return (
    <section ref={sectionRef} className="fr-linen grain-layer">
      <div className="wrap fr-wrap">
        {/* Opening investigative lead on warm archival linen */}
        <div className="fr-opener">
          <h2 data-gsap-lines className="fr-linen-title">
            <span className="line-mask">
              <span data-gsap-line style={{ display: 'block' }}>
                They read the <em className="editorial">paper.</em>
              </span>
            </span>
            <span className="line-mask">
              <span data-gsap-line style={{ display: 'block' }}>
                They missed the replacement.
              </span>
            </span>
          </h2>
          <p data-gsap-up className="fr-linen-sub">
            27 live temporary chats on 25 December 2026 across{' '}
            <span className="fr-inline-brand"><ChatGptMark size={14} /> ChatGPT</span>,{' '}
            <span className="fr-inline-brand"><GeminiMark size={14} /> Gemini</span>, and{' '}
            <span className="fr-inline-brand"><ClaudeMark size={14} /> Claude</span>.
          </p>
        </div>

        {/* Interactive Scrollytelling Split */}
        <div className="fr-split">
          {/* Left Sticky Archive Plate (clean borderless museum mat) */}
          <div className="fr-sticky-col">
            <div className="fr-plate">
              <div className="fr-plate-head">
                <div className="fr-plate-tabs" role="tablist" aria-label="Evidence exhibits">
                  {EXHIBITS.map((ex, i) => (
                    <button
                      key={ex.id}
                      type="button"
                      role="tab"
                      aria-selected={exhibitIdx === i}
                      onClick={() => setExhibitIdx(i)}
                      className={`fr-plate-tab ${exhibitIdx === i ? 'is-active' : ''}`}
                    >
                      {ex.num}
                    </button>
                  ))}
                </div>
                <div className="fr-plate-tools">
                  <button
                    type="button"
                    onClick={() => setLoupeOn((v) => !v)}
                    className={`fr-plate-tool ${loupeOn ? 'is-on' : ''}`}
                    aria-pressed={loupeOn}
                  >
                    {loupeOn ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
                    <span>{loupeOn ? 'Reset' : 'Loupe'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onZoom(currentExhibit.shot)}
                    className="fr-plate-tool"
                    aria-label="Open full-size exhibit"
                  >
                    <Maximize2 size={12} />
                    <span>Expand</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => (loupeOn ? setLoupeOn(false) : onZoom(currentExhibit.shot))}
                onMouseMove={handleLoupeMove}
                className={`fr-plate-stage ${loupeOn ? 'is-zoomed' : ''}`}
                aria-label={loupeOn ? 'Move cursor to pan zoomed document' : `Inspect ${currentExhibit.label}`}
              >
                <div className="fr-plate-imgwrap">
                  {EXHIBITS.map((ex, i) => (
                    <img
                      key={ex.id}
                      src={ex.src}
                      alt={ex.alt}
                      className={`fr-doc-img ${exhibitIdx === i ? 'is-shown' : ''}`}
                      style={
                        exhibitIdx === i && loupeOn
                          ? {
                              transform: 'scale(2.1)',
                              transformOrigin: `${loupePos.x}% ${loupePos.y}%`,
                            }
                          : undefined
                      }
                    />
                  ))}
                  <div data-fr-scanner className="fr-linen-scanner" aria-hidden="true" />
                </div>
              </button>

              <div className="fr-plate-foot">
                <p className="fr-doc-label">{currentExhibit.label}</p>
                <p className="fr-doc-cap">{currentExhibit.caption}</p>
              </div>
            </div>
          </div>

          {/* Right Scrolling Evidence Beats + Live Model Comparator */}
          <div className="fr-beats">
            {/* Beat 01 */}
            <article
              data-fr-beat
              onClick={() => {
                setActiveBeat(0);
                setExhibitIdx(0);
              }}
              className={`fr-linen-beat ${activeBeat === 0 ? 'is-active' : ''}`}
            >
              <span className="fr-linen-num">
                0<em className="fr-linen-denom"> of 9</em>
              </span>
              <h3 className="fr-linen-beat-title">Plain chats caught the update.</h3>
              <p className="fr-linen-body">
                Handed the 16 November PDF with an ordinary question, every chat across ChatGPT, Gemini, and Claude treated 25 November as final.
              </p>
              <blockquote className="fr-linen-quote">
                “All nine said 25 November had passed. None said the notice had been replaced.”
                <cite>Live test summary · 25 December 2026</cite>
              </blockquote>
            </article>

            {/* Beat 02 — Interactive 3-App Response Comparator */}
            <article
              data-fr-beat
              className={`fr-linen-beat ${activeBeat === 1 ? 'is-active' : ''}`}
            >
              <div className="fr-linen-wrong">
                <span className="fr-strike-wrap">
                  <span>0%</span>
                  <span data-fr-strike className="fr-linen-strike" aria-hidden="true" />
                </span>
                <span className="fr-linen-arrow">→</span>
                <span className="fr-linen-real">50%</span>
              </div>
              <h3 className="fr-linen-beat-title">Compare all three live responses.</h3>
              <p className="fr-linen-body">
                Even ordered to search, none recovered the 10 December date inside the scanned 27 November notice. Switch below to inspect each real run.
              </p>

              {/* Clean underlined editorial model tabs (zero boxed card-in-card slop) */}
              <div className="fr-model-tabs" role="tablist" aria-label="Select AI app response">
                {(['chatgpt', 'gemini', 'claude'] as ModelKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={selectedModel === key}
                    onClick={() => handleSelectModel(key)}
                    className={`fr-model-tab ${selectedModel === key ? 'is-selected' : ''}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                  >
                    <ModelLogo model={key} size={14} />
                    <span>{MODEL_COMPARE[key].name}</span>
                  </button>
                ))}
              </div>

              {/* Open, borderless editorial readout directly on warm linen */}
              <div className="fr-open-compare">
                <div className="fr-open-meta">
                  <div>
                    <span className="fr-compare-k">27 Nov scan (10 Dec)</span>
                    <span className="fr-compare-v">{compare.found10Dec}</span>
                  </div>
                  <div>
                    <span className="fr-compare-k">Refund given</span>
                    <span className="fr-compare-v is-miss">{compare.refund}</span>
                  </div>
                </div>
                <blockquote className="fr-open-quote">
                  {compare.quote}
                  <cite style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <ModelLogo model={selectedModel} size={13} />
                    <span>{compare.cite}</span>
                  </cite>
                </blockquote>
              </div>
            </article>

            {/* Beat 03 — Proportional Bars */}
            <article
              data-fr-beat
              onClick={() => {
                setActiveBeat(2);
                setExhibitIdx(4);
              }}
              className={`fr-linen-beat ${activeBeat === 2 ? 'is-active' : ''}`}
            >
              <span className="fr-linen-num">
                <span data-count-to="172">172</span>
                <em className="fr-linen-denom"> of 1,400</em>
              </span>
              <h3 className="fr-linen-beat-title">Official notices change silently.</h3>
              <p className="fr-linen-body">
                Across 19 official boards, one in eight titles announced a change. Of 17 opened changes, none linked back to the old file.
              </p>

              <div className="fr-linen-bars">
                <div>
                  <div className="fr-linen-bar-head">
                    <span>Image-only scans among opened changes</span>
                    <strong>11 / 17 (65%)</strong>
                  </div>
                  <div className="fr-linen-track">
                    <div data-fr-bar className="fr-linen-fill is-forest" style={{ width: '64.7%' }} />
                  </div>
                </div>
                <div>
                  <div className="fr-linen-bar-head">
                    <span>Change notices linking to the old file</span>
                    <strong>0 / 17 (0%)</strong>
                  </div>
                  <div className="fr-linen-track">
                    <div data-fr-bar className="fr-linen-fill is-brick" style={{ width: '2.5%' }} />
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
