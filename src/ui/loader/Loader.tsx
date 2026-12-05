import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useProgress } from '@react-three/drei';
import { useStore } from '@/state/store';
import { hasWebGL } from '@/lib/webgl';
import { useLoaderStore } from './loaderStore';
import './loader.css';

const MIN_DURATION_MS = 600;
const MAX_TIMEOUT_MS = 6000;
const FADE_DURATION_S = 0.5;
const CHANNEL_START = 1.5;
const CHANNEL_LENGTH = 237;

const STREAM_DOTS = [
  { offset: 11.2, cy: 7.55, r: 1.25, delay: '0s' },
  { offset: 8.4, cy: 8.55, r: 1.1, delay: '0.18s' },
  { offset: 5.6, cy: 7.45, r: 1.0, delay: '0.36s' },
  { offset: 3.0, cy: 8.25, r: 0.85, delay: '0.54s' },
  { offset: 0.9, cy: 7.95, r: 0.65, delay: '0.72s' },
] as const;

/** After the overlay goes, put the focus start at the top of the document so the first Tab reaches the skip link. */
function releaseFocusToTop(): void {
  const active = document.activeElement;
  if (!active || active === document.body || active.closest('.loader')) {
    document.getElementById('top-anchor')?.focus({ preventScroll: true });
  }
}

export default function Loader() {
  const mode = useStore((s) => s.mode);
  const heroParticlesReady = useStore((s) => s.heroParticlesReady);
  const reducedMotion = useStore((s) => s.reducedMotion);

  const assetTotal = useProgress((s) => s.total);
  const assetProgress = useProgress((s) => s.progress);
  const assetActive = useProgress((s) => s.active);
  const assetLoaded = useProgress((s) => s.loaded);

  const markDone = useLoaderStore((s) => s.markDone);

  const [fontsReady, setFontsReady] = useState(
    () => typeof document === 'undefined' || !document.fonts?.ready,
  );
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [display, setDisplay] = useState(0);
  const [fading, setFading] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  const clipId = useId();
  const skipRef = useRef<HTMLButtonElement>(null);
  const displayRef = useRef(0);
  const targetRef = useRef(0);
  const canFinishRef = useRef(false);
  const reducedRef = useRef(reducedMotion);

  const webglAvailable = useMemo(() => hasWebGL(), []);

  const dreiDone =
    assetTotal === 0 || (!assetActive && assetLoaded >= assetTotal) || assetProgress >= 100;
  const dreiPct = assetTotal === 0 ? 100 : Math.min(100, Math.max(0, assetProgress));
  const heroReady = heroParticlesReady || !webglAvailable || mode === 'recruiter';
  const allDone = fontsReady && dreiDone && heroReady;
  const canFinish = (allDone && minElapsed) || timedOut;
  const rawTarget = canFinish ? 100 : (fontsReady ? 20 : 0) + dreiPct * 0.4 + (heroReady ? 40 : 0);

  useEffect(() => {
    targetRef.current = Math.max(targetRef.current, rawTarget);
    canFinishRef.current = canFinish;
    reducedRef.current = reducedMotion;
  }, [rawTarget, canFinish, reducedMotion]);

  // Fonts readiness, minimum 600 ms floor, and 6 s hard timeout.
  useEffect(() => {
    if (mode === 'recruiter') {
      markDone();
      return;
    }

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) setFontsReady(true);
      });
    }

    const minTimer = window.setTimeout(() => {
      if (!cancelled) setMinElapsed(true);
    }, MIN_DURATION_MS);

    const maxTimer = window.setTimeout(() => {
      if (!cancelled) setTimedOut(true);
    }, MAX_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [mode, markDone]);

  // Focus the Skip button on mount without scrolling.
  useEffect(() => {
    if (mode === 'recruiter') return;
    skipRef.current?.focus({ preventScroll: true });
  }, [mode]);

  // Smooth requestAnimationFrame lerp toward target progress (never going backwards).
  useEffect(() => {
    if (mode === 'recruiter' || fading || skipped || unmounted) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const finishing = canFinishRef.current;
      const target = finishing ? 100 : targetRef.current;
      const current = displayRef.current;

      let next: number;
      if (reducedRef.current && finishing) {
        next = 100;
      } else {
        const rate = finishing ? 16 : 8;
        const alpha = 1 - Math.exp(-rate * dt);
        next = current + (target - current) * alpha;
        if (finishing && 100 - next < 0.4) {
          next = 100;
        }
      }

      const clamped = Math.min(100, Math.max(current, next));
      if (clamped !== current) {
        displayRef.current = clamped;
        setDisplay(clamped);
      }

      if (finishing && clamped >= 100) {
        setFading(true);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, fading, skipped, unmounted]);

  // Fallback unmount guarantee in case exit animation callbacks are stalled.
  useEffect(() => {
    if (!fading || unmounted || skipped) return;
    const timer = window.setTimeout(
      () => {
        releaseFocusToTop();
        setUnmounted(true);
        markDone();
      },
      FADE_DURATION_S * 1000 + 150,
    );
    return () => window.clearTimeout(timer);
  }, [fading, unmounted, skipped, markDone]);

  const handleExitComplete = useCallback(() => {
    releaseFocusToTop();
    setUnmounted(true);
    markDone();
  }, [markDone]);

  const handleSkip = useCallback(() => {
    releaseFocusToTop();
    markDone();
    setSkipped(true);
    setUnmounted(true);
  }, [markDone]);

  if (mode === 'recruiter' || skipped || unmounted) {
    return null;
  }

  const showOverlay = !fading;
  const fraction = Math.min(1, Math.max(0, display / 100));
  const headX = CHANNEL_START + fraction * CHANNEL_LENGTH;
  const endSeal = Math.max(0, (fraction - 0.96) / 0.04);
  const trailGap = 13 * (1 - endSeal);
  const solidWidth = Math.max(0, headX - trailGap - CHANNEL_START);

  const displayPercent = Math.round(display);
  const announcedPercent = Math.min(100, Math.floor(displayPercent / 25) * 25);

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {showOverlay && (
        <motion.div
          key="loader-overlay"
          className={`loader${reducedMotion ? ' loader--reduced' : ''}`}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: FADE_DURATION_S, ease: reducedMotion ? 'linear' : 'easeOut' }}
        >
          <span className="loader__sr-only" role="status" aria-live="polite">
            Loading the portfolio, {announcedPercent} percent
          </span>
          <div className="loader__inner">
            <svg viewBox="0 0 240 16" aria-hidden="true" className="loader__pipe">
              <defs>
                <clipPath id={clipId}>
                  <rect x={CHANNEL_START} y={5.5} width={CHANNEL_LENGTH} height={5} rx={2.5} />
                </clipPath>
              </defs>
              <rect
                x={0.5}
                y={4.5}
                width={239}
                height={7}
                rx={3.5}
                fill="none"
                stroke="#2A2D5E"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
              {fraction > 0.002 && (
                <g clipPath={`url(#${clipId})`}>
                  <rect
                    x={CHANNEL_START}
                    y={6.75}
                    width={solidWidth}
                    height={2.5}
                    rx={1.25}
                    fill="#3D6BFF"
                  />
                  {endSeal < 1 &&
                    STREAM_DOTS.map((dot) => (
                      <circle
                        key={dot.offset}
                        className="loader__dot"
                        cx={headX - dot.offset}
                        cy={dot.cy}
                        r={dot.r}
                        fill="#3D6BFF"
                        style={{ animationDelay: dot.delay }}
                      />
                    ))}
                </g>
              )}
            </svg>
            <p className="loader__percent" aria-hidden="true">
              {displayPercent}%
            </p>
            <button ref={skipRef} type="button" className="loader__skip" onClick={handleSkip}>
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
