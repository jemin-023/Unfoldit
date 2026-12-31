import { useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header, type PageRoute } from './components/Header';
import { useScrollMotion } from './hooks/useScrollMotion';
import {
  playCardStep,
  playClick,
  playClose,
  playHover,
  playOpen,
  playPage,
  playPaperFold,
  playSectionPass,
  playTab,
  playToggle,
  setAmbientAllowed,
  unlockAudio,
} from './utils/sound';
import { FeaturesPage } from './pages/FeaturesPage';
import { HomePage } from './pages/HomePage';
import { HowToUsePage } from './pages/HowToUsePage';
import { TestsPage } from './pages/TestsPage';
import { VideoPage } from './pages/VideoPage';

function parseRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (hash === 'features') return 'features';
  if (hash === 'tests') return 'tests';
  if (hash === 'tour' || hash === 'how-to-use') return 'tour';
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
    // Section links share the URL fragment with the page router.
    const jump = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      const section = link && document.getElementById(link.hash.slice(1));
      if (!section) return;
      event.preventDefault();
      section.scrollIntoView();
    };
    document.addEventListener('click', jump);
    const onHash = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHash);
    return () => { document.removeEventListener('click', jump); window.removeEventListener('hashchange', onHash); };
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

  // Play ambient background music ONLY while viewing the landing page hero section
  useEffect(() => {
    if (route !== 'home') {
      setAmbientAllowed(false);
      return;
    }
    const hero = appRef.current?.querySelector<HTMLElement>('[data-hero-stage]');
    if (!hero) {
      setAmbientAllowed(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setAmbientAllowed(Boolean(entry && entry.isIntersecting && entry.intersectionRatio > 0.25));
      },
      { threshold: [0, 0.25, 0.6] },
    );

    observer.observe(hero);
    return () => {
      observer.disconnect();
      setAmbientAllowed(false);
    };
  }, [route]);

  // Tactile scroll sounds when stepping past sections or stacking cards
  useEffect(() => {
    const root = appRef.current;
    if (!root) return;

    let lastSectionEl: Element | null = null;
    let lastCardEl: Element | null = null;
    let ready = false;
    const armTimer = window.setTimeout(() => {
      ready = true;
    }, 350);

    const sectionObs = new IntersectionObserver(
      (entries) => {
        if (!ready) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target !== lastSectionEl) {
            lastSectionEl = entry.target;
            playSectionPass();
          }
        });
      },
      { rootMargin: '-32% 0px -32% 0px', threshold: 0 },
    );

    const cardObs = new IntersectionObserver(
      (entries) => {
        if (!ready) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target !== lastCardEl) {
            lastCardEl = entry.target;
            playCardStep();
          }
        });
      },
      { rootMargin: '-28% 0px -42% 0px', threshold: 0 },
    );

    root.querySelectorAll('main section').forEach((s) => sectionObs.observe(s));
    root.querySelectorAll('[data-stack-slot], [data-fp-slot]').forEach((c) => cardObs.observe(c));

    return () => {
      window.clearTimeout(armTimer);
      sectionObs.disconnect();
      cardObs.disconnect();
    };
  }, [route]);

  // Smart global tactile audio across every interactive control, tab, card, modal, and checkbox
  useEffect(() => {
    // Try unlocking right away for browsers/profiles that permit autoplay
    unlockAudio();

    const onUnlockGesture = () => unlockAudio();

    const onClick = (e: MouseEvent) => {
      unlockAudio();
      const target = e.target as HTMLElement | null;
      const el = target?.closest('button, a, [role="button"], input[type="checkbox"]') as HTMLElement | null;
      if (!el || el.hasAttribute('data-sound-ignore')) return;

      // Close / dismiss buttons
      const aria = (el.getAttribute('aria-label') || '').toLowerCase();
      if (aria.includes('close') || el.classList.contains('tp-lb-close') || el.classList.contains('ftm-zoom-close')) {
        playClose();
        return;
      }

      // Checkboxes / verification rows
      if (el.classList.contains('hu-check-row') || el.matches('input[type="checkbox"]')) {
        const willBeDone = !el.classList.contains('is-done');
        playToggle(willBeDone);
        return;
      }

      // Tab switches & model selectors
      if (
        el.getAttribute('role') === 'tab' ||
        el.classList.contains('tp-tab') ||
        el.classList.contains('fp-tab-link') ||
        el.classList.contains('fp-vis-tab') ||
        el.classList.contains('fp-vis-step') ||
        el.classList.contains('tvr-m-row')
      ) {
        playTab();
        return;
      }

      // Paper unfold / lightbox / zoomed card opens
      if (
        el.classList.contains('hero-pdf-sheet') ||
        el.classList.contains('ftm-tile') ||
        el.classList.contains('tp-frame') ||
        el.classList.contains('tp-print') ||
        el.classList.contains('hu-preview-canvas') ||
        el.classList.contains('hu-hero-plate') ||
        el.classList.contains('hu-hero-plate-back') ||
        el.classList.contains('stack-card-media') ||
        el.classList.contains('fr-plate-stage') ||
        el.classList.contains('fr-plate-tool') ||
        el.classList.contains('mw-plane') ||
        aria.includes('inspect') ||
        aria.includes('expand')
      ) {
        playOpen();
        return;
      }

      // Card internal toggles / unfold buttons
      if (
        el.classList.contains('fp-vis-action') ||
        el.textContent?.toLowerCase().includes('unfold')
      ) {
        playPaperFold();
        return;
      }

      // Default tactile click
      playClick();
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest('button, a, [role="tab"], .mw-plane, .tvr-pt-group') as HTMLElement | null;
      if (!el || el.hasAttribute('data-sound-ignore')) return;
      if (e.relatedTarget && el.contains(e.relatedTarget as Node)) return;
      playHover();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const hasModal = document.querySelector('[role="dialog"]');
        if (hasModal) playClose();
      }
    };

    window.addEventListener('pointerdown', onUnlockGesture, { capture: true, passive: true });
    window.addEventListener('mousedown', onUnlockGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', onUnlockGesture, { capture: true, passive: true });
    window.addEventListener('touchend', onUnlockGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onUnlockGesture, { capture: true, passive: true });
    window.addEventListener('click', onClick, true);
    window.addEventListener('mouseover', onMouseOver, true);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onUnlockGesture, true);
      window.removeEventListener('mousedown', onUnlockGesture, true);
      window.removeEventListener('touchstart', onUnlockGesture, true);
      window.removeEventListener('touchend', onUnlockGesture, true);
      window.removeEventListener('keydown', onUnlockGesture, true);
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('mouseover', onMouseOver, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const navigate = (next: PageRoute) => {
    if (next !== route) playPage();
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
        {route === 'tour' && <HowToUsePage onNavigate={navigate} />}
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
