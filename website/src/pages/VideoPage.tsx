import { useRef, useState } from 'react';
import { APP_WALKTHROUGH, CHAPTERS, STEP_SECONDS } from '../data/guideData';
import { assetUrl } from '../utils/asset';

const chapters = CHAPTERS.map(name => ({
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
            A silent 13-minute, 50-second walkthrough of the Android pilot. Follow the DU notice from import to the office draft, or skip to any chapter.
          </p>
          <a className="hero-text-link" href={film} download>Download video ↓</a>
        </div>
      </section>
      <section data-header-tone="dark" className="vp-stage-section grain-layer">
        <div className="wrap">
          <video className="tour-film" ref={video} controls playsInline preload="metadata" poster={assetUrl('tour/poster.jpg')}
            src={film} aria-label="Silent UnfoldIt walkthrough with on-screen instructions"
            onTimeUpdate={e => setTime(e.currentTarget.currentTime)} />
          <div className="tour-tools film-chapters">
            {chapters.map(({name, start}, i) => (
              <button key={name} aria-current={time >= start && time < (chapters[i+1]?.start ?? Infinity) ? 'true' : undefined}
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
          <a href="#/tour" className="hu-btn-lime">Read the illustrated tour →</a>
        </div>
      </section>
    </div>
  );
}
