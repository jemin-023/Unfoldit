import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';

interface ScrambleTextProps {
  text: string;
  className?: string;
}

/** Subtle editorial character decode inspired by madeinhaus.com captions. */
export function ScrambleText({ text, className }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const totalFrames = Math.min(26, Math.max(14, text.length));
    const timer = window.setInterval(() => {
      frame += 1;
      const resolvedCount = Math.floor((frame / totalFrames) * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i] ?? '';
        if (ch === ' ' || ch === '·' || ch === '/' || i < resolvedCount) {
          out += ch;
        } else {
          out += GLYPHS[(i * 7 + frame * 3) % GLYPHS.length];
        }
      }
      setDisplay(out);
      if (frame >= totalFrames) {
        setDisplay(text);
        window.clearInterval(timer);
      }
    }, 28);

    return () => window.clearInterval(timer);
  }, [text]);

  return <span className={className}>{display}</span>;
}
