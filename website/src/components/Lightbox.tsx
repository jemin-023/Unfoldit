import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useEffect } from 'react';
import type { EvidenceShot } from '../data/testsData';

export type LightboxShot = Pick<EvidenceShot, "title" | "test" | "src" | "caption" | "filename"> & { app: string };

interface LightboxProps {
  shot: LightboxShot | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  positionLabel?: string;
}

export function Lightbox({ shot, onClose, onPrev, onNext, positionLabel }: LightboxProps) {
  useEffect(() => {
    if (!shot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shot, onClose, onPrev, onNext]);

  if (!shot) return null;

  return (
    <div
      className="tp-lb-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${shot.app}: ${shot.title}`}
      onClick={onClose}
    >
      <div className="tp-lb-bar" onClick={(e) => e.stopPropagation()}>
        <div>
          <p className="tp-lb-meta">
            {shot.test} · {shot.app}
            {shot.filename ? ` · ${shot.filename}` : ''}
          </p>
          <p className="tp-lb-title">{shot.title}</p>
        </div>

        <div className="tp-lb-actions">
          {positionLabel && <span className="tp-lb-pos">{positionLabel}</span>}
          {onPrev && (
            <button type="button" className="tp-lb-btn" onClick={onPrev} aria-label="Previous screenshot">
              <ArrowLeft size={16} />
            </button>
          )}
          {onNext && (
            <button type="button" className="tp-lb-btn" onClick={onNext} aria-label="Next screenshot">
              <ArrowRight size={16} />
            </button>
          )}
          <button type="button" className="tp-lb-btn tp-lb-close" onClick={onClose} aria-label="Close viewer">
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="tp-lb-stage" onClick={(e) => e.stopPropagation()}>
        <p className="tp-lb-caption">{shot.caption}</p>
        <div className="tp-lb-frame">
          <img src={shot.src} alt={`${shot.app} screenshot for ${shot.title}`} />
        </div>
      </div>
    </div>
  );
}
