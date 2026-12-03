import { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS } from '@/data/profile';
import { useStore } from '@/state/store';
import './ProjectPanel.css';

export const PROJECT_PANEL_ID = 'project-panel';
const TITLE_ID = 'project-panel-title';

/** Close when the viewport centre is further than this many viewports from the MODEL section. */
const AWAY_VIEWPORTS = 0.25;

function isNarrow(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 1024;
}

/** The only glass element in the design: project detail on the left (desktop) or a bottom sheet (mobile). */
export default function ProjectPanel() {
  const selectedId = useStore((s) => s.selectedProjectId);
  const reduced = useStore((s) => s.reducedMotion);
  const setSelected = useStore((s) => s.setSelectedProjectId);
  const mode = useStore((s) => s.mode);

  const project = PROJECTS.find((p) => p.id === selectedId) ?? null;
  const index = project ? PROJECTS.indexOf(project) : -1;

  const headingRef = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const lastId = useRef<string | null>(null);
  const openedAt = useRef(0);
  const closedByScroll = useRef(false);
  const wasOpen = useRef(false);

  const close = useCallback(() => setSelected(null), [setSelected]);

  // Focus management: heading on open, trigger on close.
  useEffect(() => {
    const open = selectedId !== null;
    if (open) lastId.current = selectedId;
    if (open && !wasOpen.current) {
      const active = document.activeElement as HTMLElement | null;
      opener.current =
        active && active !== document.body && !active.closest(`#${PROJECT_PANEL_ID}`)
          ? active
          : null;
      openedAt.current = performance.now();
      closedByScroll.current = false;
      // Wait a frame so the panel is mounted.
      requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    } else if (!open && wasOpen.current && !closedByScroll.current) {
      const target =
        (opener.current && opener.current.isConnected ? opener.current : null) ??
        document.querySelector<HTMLElement>(`[data-project-btn="${lastId.current}"]`);
      target?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [selectedId]);

  // Esc closes.
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [project, close]);

  // Scrolling well away from the MODEL section closes the panel (scrolling itself is never blocked).
  useEffect(() => {
    if (!project) return;
    const check = () => {
      if (performance.now() - openedAt.current < 2500) return;
      const el = document.getElementById('model');
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const slack = vh * AWAY_VIEWPORTS;
      if (r.top > vh / 2 + slack || r.bottom < vh / 2 - slack) {
        closedByScroll.current = true;
        close();
      }
    };
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [project, close]);

  // Never leave a selection behind when the immersive layout goes away.
  useEffect(() => {
    if (mode === 'recruiter') close();
  }, [mode, close]);

  const step = (dir: 1 | -1) => {
    const next = PROJECTS[(index + dir + PROJECTS.length) % PROJECTS.length];
    setSelected(next.id);
  };

  const narrow = isNarrow();
  const offset = reduced ? {} : narrow ? { y: 16 } : { x: -16 };

  return (
    <AnimatePresence>
      {project && (
        <motion.aside
          key="project-panel"
          id={PROJECT_PANEL_ID}
          className="project-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby={TITLE_ID}
          initial={{ opacity: 0, ...offset }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, ...offset }}
          transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}
        >
          <div className="project-panel__bar">
            <div className="project-panel__nav">
              <button type="button" onClick={() => step(-1)} aria-label="Previous project">
                Previous project
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next project">
                Next project
              </button>
            </div>
            <button type="button" className="project-panel__close" onClick={close}>
              Close
            </button>
          </div>

          <div className="project-panel__body" key={project.id}>
            <p className="project-panel__count">
              {index + 1} of {PROJECTS.length}
            </p>
            <h2 id={TITLE_ID} ref={headingRef} tabIndex={-1} className="project-panel__title">
              {project.title}
            </h2>
            <p className="project-panel__tagline">{project.tagline}</p>

            <h3>Problem</h3>
            <p>{project.problem}</p>

            <h3>What I built</h3>
            <ul>
              {project.built.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>

            <h3>Impact</h3>
            <ul>
              {project.impact.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>

            {project.metrics.length > 0 && (
              <dl className="project-panel__metrics">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <h3>Stack</h3>
            <p>{project.stack.join(', ')}</p>

            {(project.github || project.demo) && (
              <p className="project-panel__links">
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                )}
                {project.demo && (
                  <a href={project.demo} target="_blank" rel="noopener noreferrer">
                    Live demo
                  </a>
                )}
              </p>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
