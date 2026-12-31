import { useState } from 'react';
import type { PageRoute } from './Header';

interface ArchitectureSectionProps {
  onNavigate: (route: PageRoute) => void;
  githubUrl: string;
}

const LAYERS = [
  {
    id: 'public',
    num: '01',
    watermark: 'PUBLIC',
    title: 'Public notices',
    lead: 'Follow three versions of the DU admission notice.',
    detail:
      'Pick a public web page with Track changes and UnfoldIt re-reads it when you open the app (at most every 6 hours) to show which lines changed. Sample updates are simulated; the signed notice feed is offline.',
    flow: 'Sources  →  Versions  →  Changes  →  Case history',
    mark: '↓',
    tone: 'is-bone',
  },
  {
    id: 'phone',
    num: '02',
    watermark: 'DEVICE',
    title: 'Your Phone',
    lead: 'Read saved papers and find lines offline.',
    detail:
      'Saved papers live in an encrypted store on your phone. Local checks verify sums, dates and quotations against the text. No account is required.',
    flow: 'Your file  →  Verified facts  →  Linked uses  →  Your approval',
    mark: '●',
    tone: 'is-lime',
  },
  {
    id: 'optional',
    num: '03',
    watermark: 'OPT-IN',
    title: 'Optional',
    lead: 'Review the text before asking AI.',
    detail:
      'Use public samples only. Hide lines before approving the text for online processing. AI answers and online voice need internet. Server backup is unavailable.',
    flow: 'Preview  →  Hide lines  →  Approve',
    mark: '—',
    tone: 'is-ink',
  },
] as const;

export function ArchitectureSection({ onNavigate, githubUrl }: ArchitectureSectionProps) {
  const [activeId, setActiveId] = useState<string>('phone');

  return (
    <section id="architecture" className="mw-section">
      {/* Opening monumental statement */}
      <div className="wrap mw-opener">
        <div className="mw-opener-grid">
          <h2 data-gsap-lines className="mw-headline">
            <span className="line-mask">
              <span data-gsap-line style={{ display: 'block' }}>
                Public stays <em className="editorial">public.</em>
              </span>
            </span>
            <span className="line-mask">
              <span data-gsap-line style={{ display: 'block' }}>
                Private stays <em className="editorial">yours.</em>
              </span>
            </span>
          </h2>
          <p data-gsap-up className="mw-opener-copy">
            See what stays on the phone, how the DU sample works and what you share when you ask AI.
          </p>
        </div>
      </div>

      {/* Three monumental full-bleed interactive planes with sculpted word watermarks */}
      <div className="mw-planes">
        {LAYERS.map((layer) => {
          const isOpen = activeId === layer.id;
          return (
            <div
              key={layer.id}
              data-arch-slab
              data-header-tone={layer.tone === 'is-ink' ? 'dark' : undefined}
              className={`mw-plane ${layer.tone} ${isOpen ? 'is-open' : ''}`}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onMouseEnter={() => setActiveId(layer.id)}
              onClick={() => setActiveId(layer.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveId(layer.id);
                }
              }}
            >
              {/* Restored sculpted scrolling word watermark */}
              <span data-slab-watermark aria-hidden="true" className="mw-bg-word">
                {layer.watermark}
              </span>

              <div className="wrap mw-plane-inner">
                <div className="mw-center">
                  <h3 data-slab-word className="mw-title">
                    {layer.title}
                  </h3>
                  <p className="mw-line">{layer.lead}</p>
                  <p className="mw-desc">{layer.detail}</p>
                  <div className="mw-expand-wrap" aria-hidden={!isOpen}>
                    <p className="mw-flow">{layer.flow}</p>
                  </div>
                </div>

                <span className="mw-mark" aria-hidden="true">
                  {layer.mark}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Clean two-link close */}
      <div data-header-tone="dark" className="mw-end">
        <div className="wrap mw-end-inner">
          <a href={githubUrl} target="_blank" rel="noreferrer" className="mw-end-link">
            GitHub ↗
          </a>
          <button type="button" onClick={() => onNavigate('tests')} className="mw-end-link">
            See the tests →
          </button>
        </div>
      </div>
    </section>
  );
}
