import { useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header, type PageRoute } from './components/Header';
import { useScrollMotion } from './hooks/useScrollMotion';
import { FeaturesPage } from './pages/FeaturesPage';
import { HomePage } from './pages/HomePage';
import { HowToUsePage } from './pages/HowToUsePage';
import { TestsPage } from './pages/TestsPage';
import { VideoPage } from './pages/VideoPage';

function parseRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (hash === 'features') return 'features';
  if (hash === 'tests') return 'tests';
  if (hash === 'how-to-use') return 'how-to-use';
  if (hash === 'video') return 'video';
  return 'home';
}

export function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromHash());
  const [scrollPct, setScrollPct] = useState(0);
  const [isDarkHeader, setIsDarkHeader] = useState(route !== 'home');
  const appRef = useRef<HTMLDivElement | null>(null);

  useScrollMotion(appRef, route);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollPct(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);

      const darkBands = appRef.current?.querySelectorAll('[data-header-tone="dark"]');
      let dark = false;
      darkBands?.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= 42 && r.bottom >= 42) dark = true;
      });
      setIsDarkHeader(dark);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    window.location.hash = next === 'home' ? '' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div ref={appRef} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header active={route} onNavigate={navigate} darkSurface={isDarkHeader} scrolled={scrollPct > 0.025} />
      <main style={{ flex: 1 }}>
        {route === 'home' && <HomePage onNavigate={navigate} />}
        {route === 'features' && <FeaturesPage onNavigate={navigate} />}
        {route === 'tests' && <TestsPage onNavigate={navigate} />}
        {route === 'how-to-use' && <HowToUsePage onNavigate={navigate} />}
        {route === 'video' && <VideoPage />}
      </main>
      <Footer onNavigate={navigate} />

      {/* Minimal hairline scroll progress — hidden at top of hero so baseline text stays unobstructed */}
      {scrollPct > 0.03 && (
        <div className={`story-progress ${isDarkHeader ? 'is-dark' : ''}`} aria-hidden="true">
          <div className="story-progress-track">
            <div className="story-progress-fill" style={{ width: '100%', transform: `scaleX(${scrollPct})` }} />
          </div>
        </div>
      )}
    </div>
  );
}
