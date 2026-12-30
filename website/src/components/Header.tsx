import { ArrowUpRight, Download, Menu, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROJECT_LINKS } from '../config/links';
import { isSoundEnabled, setSoundEnabled } from '../utils/sound';

export type PageRoute = 'home' | 'features' | 'tests' | 'how-to-use' | 'video';

interface HeaderProps {
  active: PageRoute;
  onNavigate: (route: PageRoute) => void;
  darkSurface?: boolean;
  scrolled?: boolean;
}

const NAV_ITEMS: { id: PageRoute; idx: string; label: string }[] = [
  { id: 'home', idx: '01', label: 'Home' },
  { id: 'features', idx: '02', label: 'Features' },
  { id: 'tests', idx: '03', label: 'Tests' },
  { id: 'how-to-use', idx: '04', label: 'How to use' },
];

/** Minimal geometric unfolding-sheet emblem. */
function UnfoldMark() {
  return (
    <svg width="22" height="20" viewBox="0 0 22 20" fill="none" aria-hidden="true" className="hdr-logo-svg">
      <path d="M1 3L8.5 1V17L1 19V3Z" fill="currentColor" />
      <path d="M8.5 1L14.5 4V19L8.5 17V1Z" fill="currentColor" fillOpacity="0.42" />
      <path d="M14.5 4L21 2V17.5L14.5 19V4Z" fill="#ff8743" />
    </svg>
  );
}

export function Header({ active, onNavigate, darkSurface = false, scrolled = false }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const go = (route: PageRoute) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  const downloadHref = PROJECT_LINKS.downloadApp || `${PROJECT_LINKS.github}/releases`;

  return (
    <>
      <header className={`hdr ${darkSurface ? 'is-dark' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="wrap hdr-inner">
          {/* Signature folded-sheet mark + stacked tight wordmark */}
          <button type="button" className="hdr-brand" onClick={() => go('home')} aria-label="UnfoldIt Home">
            <UnfoldMark />
            <span className="hdr-wordmark">
              <strong>UnfoldIt</strong>
              <span className="hdr-dot" aria-hidden="true" />
            </span>
          </button>

          {/* Architectural indexed navigation */}
          <nav className="hdr-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className={`hdr-link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="hdr-label">{item.label}</span>
                  <span className="hdr-active-bar" aria-hidden="true" />
                </button>
              );
            })}
          </nav>

          {/* Balanced right action cluster */}
          <div className="hdr-actions">
            <button
              type="button"
              className="hdr-sound"
              data-sound-ignore
              onClick={toggleSound}
              aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
              aria-pressed={soundOn}
              title={soundOn ? 'Sound on' : 'Sound off'}
            >
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            <a
              className="hdr-gh"
              href={PROJECT_LINKS.github}
              target="_blank"
              rel="noreferrer"
              aria-label="Open UnfoldIt on GitHub"
            >
              <span>GitHub</span>
              <ArrowUpRight size={14} className="hdr-gh-arrow" />
            </a>

            <a
              className="hdr-dl"
              href={downloadHref}
              target="_blank"
              rel="noreferrer"
              download={Boolean(PROJECT_LINKS.downloadApp) || undefined}
              aria-label="Download the App"
            >
              <Download size={13} />
              <span>Download the App</span>
            </a>

            {PROJECT_LINKS.youtube ? (
              <a
                className="hdr-film"
                href={PROJECT_LINKS.youtube}
                target="_blank"
                rel="noreferrer"
              >
                <Play size={10} fill="currentColor" />
                <span>YouTube</span>
              </a>
            ) : (
              <button
                type="button"
                className="hdr-film"
                onClick={() => go('video')}
                aria-current={active === 'video' ? 'page' : undefined}
              >
                <Play size={10} fill="currentColor" />
                <span>Video</span>
              </button>
            )}
          </div>

          <button
            type="button"
            className="hdr-burger"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      {/* Full-screen editorial takeover mobile menu */}
      {menuOpen && (
        <div className="hdr-takeover" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="wrap hdr-takeover-inner">
            <div className="hdr-takeover-head">
              <button type="button" className="hdr-brand" onClick={() => go('home')}>
                <UnfoldMark />
                <span className="hdr-wordmark">
                  <strong>UnfoldIt</strong>
                </span>
              </button>
              <button type="button" className="hdr-burger" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>

            <nav className="hdr-takeover-nav">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className={`hdr-takeover-link ${active === item.id ? 'is-active' : ''}`}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="hdr-takeover-foot">
              <a href={downloadHref} target="_blank" rel="noreferrer" download={Boolean(PROJECT_LINKS.downloadApp) || undefined} onClick={() => setMenuOpen(false)}>
                Download the App ↓
              </a>
              <a href={PROJECT_LINKS.github} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
                GitHub ↗
              </a>
              <button type="button" onClick={() => go('video')}>
                Demo Video →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
