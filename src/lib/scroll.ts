import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore, type Stage } from '@/state/store';
import { STAGE_ORDER, STAGE_PROGRESS } from '@/scene/world';

gsap.registerPlugin(ScrollTrigger);

/**
 * Non-reactive scroll state. 3D code reads this (or useStore.getState().progress) in useFrame,
 * so nothing here causes a React re-render.
 */
export const scrollState = { progress: 0, velocity: 0 };

let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;
let triggers: ScrollTrigger[] = [];
let reduced = false;

/** Width axis of Archivo: compressed at the start of the pipeline, wide at the end. */
function widthForProgress(p: number): number {
  const eased = p * p * (3 - 2 * p);
  return 62 + (125 - 62) * eased;
}

function writeWidth(p: number) {
  document.documentElement.style.setProperty(
    '--wdth',
    reduced ? '100' : widthForProgress(p).toFixed(1),
  );
}

export function initScroll(reducedMotion = false): void {
  destroyScroll();
  reduced = reducedMotion;

  lenis = new Lenis({
    autoRaf: false,
    lerp: reduced ? 1 : 0.1,
    smoothWheel: !reduced,
  });

  lenis.on('scroll', ScrollTrigger.update);
  tick = (time: number) => {
    lenis?.raf(time * 1000);
    scrollState.velocity = lenis?.velocity ?? 0;
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  writeWidth(0);

  triggers.push(
    ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress;
        scrollState.progress = p;
        useStore.setState({ progress: Math.min(1, Math.max(0, p)) });
        writeWidth(p);
      },
    }),
  );

  document.querySelectorAll<HTMLElement>('section[data-stage]').forEach((el) => {
    const stage = el.dataset.stage as Stage;
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => {
          if (self.isActive) useStore.setState({ stage });
        },
      }),
    );
  });

  // Section heights depend on web fonts and viewport units; refresh once things settle.
  void document.fonts?.ready.then(() => ScrollTrigger.refresh());
  ScrollTrigger.refresh();
}

export function destroyScroll(): void {
  triggers.forEach((t) => t.kill());
  triggers = [];
  if (tick) gsap.ticker.remove(tick);
  tick = null;
  lenis?.destroy();
  lenis = null;
}

export function scrollToProgress(p: number): void {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const y = Math.min(1, Math.max(0, p)) * max;
  if (lenis) lenis.scrollTo(y, { duration: reduced ? 0 : 1.8, immediate: reduced });
  else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
}

export function scrollToStage(stage: Stage): void {
  const el = document.querySelector<HTMLElement>(`section[data-stage="${stage}"]`);
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY;
    if (lenis) lenis.scrollTo(y, { duration: reduced ? 0 : 1.8, immediate: reduced });
    else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    return;
  }
  const idx = STAGE_ORDER.indexOf(stage);
  if (idx >= 0) scrollToProgress(STAGE_PROGRESS[stage][0]);
}
