import { lazy, Suspense, useEffect, useRef } from 'react';
import { useStore } from '@/state/store';
import { detectQuality, prefersReducedMotion } from '@/lib/quality';
import { hasWebGL } from '@/lib/webgl';
import { destroyScroll, initScroll } from '@/lib/scroll';
import SiteHeader from '@/ui/SiteHeader';
import Sections from '@/ui/Sections';
import ProgressRail from '@/ui/ProgressRail';
import ProjectPanel from '@/ui/ProjectPanel';
import Loader from '@/ui/loader/Loader';
import ChatDock from '@/ui/chat/ChatDock';
import RecruiterView from '@/ui/recruiter/RecruiterView';
import ModeBanner from '@/ui/recruiter/ModeBanner';
import { applyInitialMode } from '@/ui/recruiter/mode';

// Read ?mode= / localStorage before first render so the scene never mounts for recruiter visitors.
applyInitialMode();

// Lazy so the DOM paints before three.js is downloaded.
const Experience = lazy(() => import('@/scene/Experience'));

const webgl = hasWebGL();

export default function App() {
  const mode = useStore((s) => s.mode);
  const reducedMotion = useStore((s) => s.reducedMotion);
  const aiFocus = useStore((s) => s.focusNodeIds.length > 0);
  const stage = useStore((s) => s.stage);

  // While the AI highlights graph nodes, the page copy steps back so the 3D focus reads cleanly.
  useEffect(() => {
    document.documentElement.classList.toggle('ai-focus', aiFocus);
    return () => document.documentElement.classList.remove('ai-focus');
  }, [aiFocus]);

  // Only the active stage's copy column is shown, so sticky columns never stack on short screens.
  useEffect(() => {
    document.documentElement.dataset.stage = mode === 'recruiter' ? 'recruiter' : stage;
  }, [stage, mode]);

  useEffect(() => {
    const { setQuality, setReducedMotion } = useStore.getState();
    const override = new URLSearchParams(window.location.search).get('quality');
    setQuality(
      override === 'high' || override === 'medium' || override === 'low'
        ? override
        : detectQuality(),
    );
    setReducedMotion(prefersReducedMotion());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (mode === 'recruiter') return; // plain native scrolling in the 2D layout
    initScroll(useStore.getState().reducedMotion);
    return destroyScroll;
  }, [reducedMotion, mode]);

  // On a mode switch, return to the top and move focus to the main heading.
  const firstMode = useRef(true);
  useEffect(() => {
    if (firstMode.current) {
      firstMode.current = false;
      return;
    }
    window.scrollTo(0, 0);
    const h = document.getElementById(mode === 'recruiter' ? 'recruiter-heading' : 'hero-heading');
    if (h) {
      if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  }, [mode]);

  return (
    <>
      <div id="top-anchor" tabIndex={-1} className="top-anchor" />
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      {mode === 'immersive' && <Loader />}
      {webgl && mode === 'immersive' && (
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      )}
      <SiteHeader />
      {mode === 'recruiter' ? (
        <main id="content">
          <RecruiterView />
        </main>
      ) : (
        <>
          <main id="content" className="page">
            <Sections />
          </main>
          <ProgressRail />
          <ProjectPanel />
        </>
      )}
      <ChatDock />
      <ModeBanner />
    </>
  );
}
