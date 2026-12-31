import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { APP_WALKTHROUGH } from '../data/guideData';

export function VideoPage() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const screen = APP_WALKTHROUGH[index];
  const last = index === APP_WALKTHROUGH.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (last) setPlaying(false);
      else setIndex(index + 1);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [index, playing, last]);

  function select(next: number) {
    setPlaying(false);
    setIndex(next);
  }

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
            Play the seven-screen tour or step through the DU admission sample at your own pace.
          </p>
        </div>
      </section>
      <section data-header-tone="dark" className="vp-stage-section grain-layer">
        <div className="wrap">
          <div className="vp-empty-card" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
            <img src={screen.src} alt={screen.alt} style={{ width: 'min(100%, 215px)', borderRadius: 14 }} />
            <div style={{ flex: '1 1 280px', minWidth: 0 }}>
              <p className="font-mono">{screen.step} / {String(APP_WALKTHROUGH.length).padStart(2, "0")} · {screen.navPath}</p>
              <h2 className="vp-empty-title">{screen.title}</h2>
              <p className="vp-empty-copy" style={{ marginBlock: '1rem' }}>{screen.summary}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
                <button className="vp-play-icon" aria-label={playing ? 'Pause tour' : 'Play tour'} onClick={() => {
                  if (last && !playing) setIndex(0);
                  setPlaying(!playing);
                }}>{playing ? <Pause /> : <Play />}</button>
                <button className="hero-text-link" disabled={!index} onClick={() => select(index - 1)}>Back</button>
                <button className="hero-text-link" onClick={() => select(last ? 0 : index + 1)}>{last ? 'Replay' : 'Next →'}</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
