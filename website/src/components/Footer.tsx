import { PROJECT_LINKS } from '../config/links';
import type { PageRoute } from './Header';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

const FOOTER_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'features', label: 'Features' },
  { route: 'tests', label: 'Tests' },
  { route: 'how-to-use', label: 'How to use' },
];

export function Footer({ onNavigate }: FooterProps) {
  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="ft-poster">
      <div className="wrap ft-inner">
        {/* Top clean asymmetric links — zero tiny AI disclaimer clutter */}
        <div className="ft-top">
          <div className="ft-nav" aria-label="Footer navigation">
            {FOOTER_LINKS.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className="ft-nav-link"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="ft-side">
            <p className="ft-blurb">
              Read your paper, check the details and plan your next step.
            </p>
            <div className="ft-ext">
              <a className="ft-ext-link" href={PROJECT_LINKS.downloadApp} download>Android APK ↓</a>
              <a
                href={PROJECT_LINKS.github}
                target="_blank"
                rel="noreferrer"
                className="ft-ext-link"
              >
                GitHub ↗
              </a>
              {PROJECT_LINKS.youtube ? (
                <a
                  href={PROJECT_LINKS.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="ft-ext-link"
                >
                  YouTube ↗
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('video')}
                  className="ft-ext-link"
                >
                  App tour →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Monumental edge-to-edge poster wordmark */}
        <div className="ft-wordmark-wrap">
          <button
            type="button"
            data-footer-reveal
            onClick={scrollTop}
            aria-label="Scroll back to top"
            className="ft-wordmark"
          >
            Unfold<em className="ft-wordmark-it">It</em>
          </button>
        </div>

        {/* Minimal single-line colophon */}
        <div className="ft-colophon">
          <span>UnfoldIt · 2026</span>
          <button type="button" onClick={scrollTop} className="ft-top-btn">
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
