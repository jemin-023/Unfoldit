import { useEffect, useRef } from 'react';

interface PaperFoldCanvasProps {
  unfoldProgress: number; // 0 (folded) -> 1 (unfolded)
  variant?: 'mist' | 'dark';
}

/**
 * Tactile spatial paper-fold canvas.
 * - 'mist': Luminous pale-mint daylight atmosphere inspired by why.zero.university Act I
 * - 'dark': Deep pine & warm brass atmosphere
 */
export function PaperFoldCanvas({ unfoldProgress, variant = 'mist' }: PaperFoldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(unfoldProgress);
  const variantRef = useRef(variant);
  progressRef.current = unfoldProgress;
  variantRef.current = variant;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0.65;
    let pointerY = 0.42;
    let smoothX = pointerX;
    let smoothY = pointerY;
    let smoothP = progressRef.current;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = (e.clientX - rect.left) / rect.width;
      pointerY = (e.clientY - rect.top) / rect.height;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const draw = () => {
      t += prefersReduced ? 0 : 0.004;
      smoothX += (pointerX - smoothX) * 0.055;
      smoothY += (pointerY - smoothY) * 0.055;
      smoothP += (progressRef.current - smoothP) * 0.08;
      const isMist = variantRef.current === 'mist';

      ctx.clearRect(0, 0, width, height);

      // Soft atmospheric spotlight tracking pointer
      const lx = width * smoothX;
      const ly = height * smoothY;
      const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, Math.max(width, height) * 0.68);
      if (isMist) {
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
        grad.addColorStop(0.5, 'rgba(239, 255, 130, 0.14)');
        grad.addColorStop(1, 'rgba(239, 255, 130, 0)');
      } else {
        grad.addColorStop(0, 'rgba(239, 255, 130, 0.08)');
        grad.addColorStop(1, 'rgba(33, 33, 33, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Crisp architectural hairline grid
      const cols = width < 700 ? 6 : 12;
      const cellW = width / cols;
      ctx.strokeStyle = isMist ? 'rgba(33, 33, 33, 0.08)' : 'rgba(243, 243, 239, 0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i < cols; i++) {
        const x = Math.round(i * cellW) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Layered folded vellum paper strips
      const strips = 6;
      const baseAngle = -0.15 + smoothP * 0.14 + (smoothX - 0.5) * 0.045;
      const cx = width * (0.68 - smoothP * 0.05);
      const cy = height * 0.5;
      const sheetW = Math.min(width * 0.58, 780);
      const sheetH = Math.min(height * 0.9, 720);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(baseAngle);

      for (let i = 0; i < strips; i++) {
        const frac = i / strips;
        const wave = Math.sin(t * 2 + frac * 4.2) * (prefersReduced ? 0 : 6);
        const foldTilt = (1 - smoothP) * (i % 2 === 0 ? 18 : -18);
        const y0 = -sheetH / 2 + frac * sheetH;
        const h = sheetH / strips;
        const xShift = foldTilt + (smoothY - 0.5) * (i - strips / 2) * 8 + wave;
        const isLit = i % 2 === 0;
        const dist = Math.abs(smoothY - (0.18 + frac * 0.65));
        const sheen = Math.max(0, 1 - dist * 2.2);

        ctx.beginPath();
        ctx.moveTo(-sheetW / 2 + xShift, y0);
        ctx.lineTo(sheetW / 2 - xShift * 0.45, y0 - foldTilt * 0.3);
        ctx.lineTo(sheetW / 2 + xShift * 0.45, y0 + h + foldTilt * 0.3);
        ctx.lineTo(-sheetW / 2 - xShift, y0 + h);
        ctx.closePath();

        if (isMist) {
          ctx.fillStyle = isLit
            ? `rgba(255, 255, 255, ${0.32 + sheen * 0.25})`
            : `rgba(33, 33, 33, ${0.045 + sheen * 0.04})`;
          ctx.strokeStyle = isLit
            ? `rgba(33, 33, 33, ${0.22 + sheen * 0.22 + smoothP * 0.1})`
            : `rgba(33, 33, 33, ${0.1 + sheen * 0.08})`;
        } else {
          ctx.fillStyle = isLit
            ? `rgba(55, 55, 55, ${0.34 + sheen * 0.16})`
            : `rgba(25, 25, 25, ${0.46 + sheen * 0.1})`;
          ctx.strokeStyle = isLit
            ? `rgba(239, 255, 130, ${0.16 + sheen * 0.22})`
            : `rgba(243, 243, 239, ${0.08})`;
        }
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Registration crosshair
      ctx.strokeStyle = isMist ? 'rgba(33, 33, 33, 0.55)' : 'rgba(239, 255, 130, 0.45)';
      ctx.beginPath();
      ctx.moveTo(-sheetW / 2 - 14, -sheetH / 2);
      ctx.lineTo(-sheetW / 2 + 12, -sheetH / 2);
      ctx.moveTo(-sheetW / 2, -sheetH / 2 - 14);
      ctx.lineTo(-sheetW / 2, -sheetH / 2 + 12);
      ctx.stroke();

      ctx.restore();

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
}
