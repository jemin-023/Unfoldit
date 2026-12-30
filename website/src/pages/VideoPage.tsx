import { ArrowUpRight, Play } from 'lucide-react';
import { PROJECT_LINKS } from '../config/links';

function toEmbedUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function VideoPage() {
  const embed = PROJECT_LINKS.youtube ? toEmbedUrl(PROJECT_LINKS.youtube) : null;

  return (
    <div className="vp-page">
      {/* Act I · Electric Lime Hero matching the website */}
      <section className="vp-hero grain-layer">
        <div className="wrap">
          <h1 data-hero-enter className="hero-upright-title vp-hero-title">
            <strong>Watch it</strong>{' '}
            <span className="hero-marker">unfold</span>{' '}
            <span className="hero-stroke">live.</span>
          </h1>
          <p data-hero-enter className="vp-hero-sub">
            The walkthrough video will appear right below as soon as the YouTube link is published.
          </p>
        </div>
      </section>

      {/* Act II · Deep Drafting Forest Video Stage */}
      <section data-header-tone="dark" className="vp-stage-section grain-layer">
        <div className="wrap">
          {embed ? (
            <div className="vp-embed-frame">
              <iframe
                src={embed}
                title="UnfoldIt demo video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="vp-empty-card">
              <div className="vp-play-icon" aria-hidden="true">
                <Play size={22} fill="currentColor" />
              </div>
              <h2 className="vp-empty-title">Demo video has not been published yet.</h2>
              <p className="vp-empty-copy">
                We never embed a placeholder or broken URL. Once uploaded to YouTube, paste the link into <code>website/src/config/links.ts</code> under <code>PROJECT_LINKS.youtube</code> and this page will switch straight to the live player.
              </p>
              <a
                className="vp-btn-ink"
                href={PROJECT_LINKS.github}
                target="_blank"
                rel="noreferrer"
              >
                <span>Open repo on GitHub</span>
                <ArrowUpRight size={15} />
              </a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
