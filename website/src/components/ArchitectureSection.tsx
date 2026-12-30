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
    title: 'Public Ledger',
    lead: 'Watches official notice boards and keeps every older copy intact.',
    detail:
      'When a university or issuer replaces a notice, the ledger records what changed and issues an ordered update. It never touches your files, your searches, or who you are.',
    flow: 'Sources  →  Versions  →  Changes  →  Signed updates',
    mark: '↓',
    tone: 'is-bone',
  },
  {
    id: 'phone',
    num: '02',
    watermark: 'DEVICE',
    title: 'Your Phone',
    lead: 'All reading, matching, and checking runs inside your own device.',
    detail:
      'Your PDFs, notes, and drafts stay encrypted on your phone. Even a document filled with tricky wording is treated purely as data and can never trigger an action or send anything out.',
    flow: 'Your file  →  Verified facts  →  Linked uses  →  Your approval',
    mark: '●',
    tone: 'is-lime',
  },
  {
    id: 'optional',
    num: '03',
    watermark: 'OPT-IN',
    title: 'Optional',
    lead: 'Backup and remote AI stay completely off until you choose them.',
    detail:
      'Turn on encrypted backup to recover your cases on a new phone using ciphertext only. Remote voice and cloud inference remain disabled by default, and saying no never changes your local route.',
    flow: 'Encrypted backup  ·  Remote inference off by default',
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
            Most assistants mix web search and personal documents in the same cloud chat. UnfoldIt separates them cleanly across three distinct layers.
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
                <span className="mw-idx">{layer.num}</span>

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
