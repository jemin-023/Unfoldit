import { useRef, useState } from 'react';
import { PROJECT_LINKS } from '../config/links';
import { APP_WALKTHROUGH, CHAPTERS, STEP_SECONDS } from '../data/guideData';
import { assetUrl } from '../utils/asset';

const VIDEO_CHAPTERS = CHAPTERS.filter(name => name !== 'Track changes & AI').map(name => ({
  name, start: APP_WALKTHROUGH.findIndex(s => s.chapter === name) * STEP_SECONDS,
}));
const film = assetUrl('tour/unfoldit.mp4');

export function VideoPage() {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);

  return (
    <div className="vp-page">
      <section className="vp-hero grain-layer">
        <div className="wrap">
          <h1 data-hero-enter className="hero-upright-title vp-hero-title">
            <strong>Watch it</strong>{' '}
            <span className="hero-marker">unfold</span>{' '}
            <span className="hero-stroke">on Android.</span>
          </h1>
          <p data-hero-enter className="vp-hero-sub">
            Watch the UnfoldIt demo video below, or open it directly on Google Drive. A chaptered silent walkthrough is also available underneath.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', marginTop: '1.25rem' }}>
            <a className="btn-ink" href={PROJECT_LINKS.videoDrive} target="_blank" rel="noreferrer">
              <span>Open demo video ↗</span>
            </a>
            <a className="hero-text-link" href={film} download>Download silent walkthrough ↓</a>
          </div>
        </div>
      </section>
      <section data-header-tone="dark" className="vp-stage-section grain-layer">
        <div className="wrap">
          <div className="vp-embed-frame">
            <iframe
              src={PROJECT_LINKS.videoDriveEmbed}
              title="UnfoldIt Demo Video"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          </div>

          <div style={{ marginTop: '4rem' }}>
            <h2 className="vp-empty-title" style={{ color: '#fcfbf7', marginBottom: '0.75rem' }}>
              Silent chaptered walkthrough
            </h2>
            <p className="vp-empty-copy" style={{ color: 'rgba(252,251,247,0.78)', marginBottom: '1.5rem', maxWidth: '60ch' }}>
              13 minutes, 50 seconds covering the original 83-screen Android flow with on-screen instructions. For the latest Track changes and hosted AI screens, open the illustrated tour.
            </p>
            <video className="tour-film" ref={video} controls playsInline preload="metadata" poster={assetUrl('tour/poster.jpg')}
              src={film} aria-label="Silent UnfoldIt walkthrough with on-screen instructions"
              onTimeUpdate={e => setTime(e.currentTarget.currentTime)} />
            <div className="tour-tools film-chapters">
              {VIDEO_CHAPTERS.map(({name, start}, i) => (
                <button key={name} aria-current={time >= start && time < (VIDEO_CHAPTERS[i+1]?.start ?? Infinity) ? 'true' : undefined}
                  onClick={() => {
                    const player = video.current;
                    if (!player) return;
                    player.scrollIntoView({ block: 'center' });
                    player.currentTime = start;
                    void player.play().catch(() => { /* Native controls remain available. */ });
                  }}>
                  {Math.floor(start / 60)}:{String(start % 60).padStart(2, '0')} · {name}
                </button>
              ))}
            </div>
            <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center' }}>
              <a href="#/tour" className="hu-btn-lime">Read the illustrated tour →</a>
              <a href={PROJECT_LINKS.videoDrive} target="_blank" rel="noreferrer" className="hu-close-link">Watch on Google Drive ↗</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
