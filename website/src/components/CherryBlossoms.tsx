import { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rot: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  alpha: number;
  color: string;
}

const PETAL_COLORS = ['#f9cdd7', '#f5b3c4', '#fde2e8', '#f29cb3', '#fff0f4'];

/**
 * Gentle drifting cherry blossom petals rendered on an offscreen-clean 2D canvas.
 * Inspired by why.zero.university Act I's floating botanical petals.
 * Respects prefers-reduced-motion and stays strictly behind hero typography.
 */
export function CherryBlossoms() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let petals: Petal[] = [];

    const makePetal = (randomY: boolean): Petal => {
      const size = 6 + Math.random() * 11;
      return {
        x: Math.random() * (width + 120) - 60,
        y: randomY ? Math.random() * height : -20 - Math.random() * 80,
        size,
        speedY: 0.45 + Math.random() * 0.95,
        speedX: -0.25 - Math.random() * 0.55,
        swayAmp: 18 + Math.random() * 34,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.032,
        tilt: Math.random() * Math.PI,
        tiltSpeed: 0.015 + Math.random() * 0.025,
        alpha: 0.58 + Math.random() * 0.36,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)] ?? '#f9cdd7',
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 700 ? 22 : 42;
      if (petals.length === 0) {
        petals = Array.from({ length: count }, () => makePetal(true));
      } else if (petals.length !== count) {
        petals = Array.from({ length: count }, (_, i) => petals[i] ?? makePetal(true));
      }
    };

    const drawPetal = (p: Petal, tick: number) => {
      const swayX = Math.sin(tick * p.swayFreq + p.phase) * p.swayAmp;
      const scaleY = 0.42 + Math.abs(Math.cos(p.tilt)) * 0.58;

      ctx.save();
      ctx.translate(p.x + swayX, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, scaleY);
      ctx.globalAlpha = p.alpha;

      // Authentic notched sakura petal silhouette
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.55);
      ctx.bezierCurveTo(-s * 0.85, s * 0.2, -s * 0.75, -s * 0.7, -s * 0.16, -s * 0.72);
      ctx.quadraticCurveTo(0, -s * 0.45, s * 0.16, -s * 0.72);
      ctx.bezierCurveTo(s * 0.75, -s * 0.7, s * 0.85, s * 0.2, 0, s * 0.55);
      ctx.closePath();

      ctx.fillStyle = p.color;
      ctx.fill();

      // Hairline botanical outline so soft pink stays crisp against #efff82
      ctx.strokeStyle = 'rgba(180, 95, 118, 0.26)';
      ctx.lineWidth = 0.65;
      ctx.stroke();

      ctx.restore();
    };

    resize();
    window.addEventListener('resize', resize);

    let tick = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      tick += 1;

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        if (!p) continue;

        if (!prefersReduced) {
          p.y += p.speedY;
          p.x += p.speedX;
          p.rot += p.rotSpeed;
          p.tilt += p.tiltSpeed;

          if (p.y > height + 36 || p.x < -80) {
            petals[i] = makePetal(false);
            petals[i]!.x = width * 0.15 + Math.random() * (width * 1.05);
          }
        }

        drawPetal(p, tick);
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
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
        zIndex: 1,
      }}
    />
  );
}
