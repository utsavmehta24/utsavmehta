import type { CSSProperties, ReactNode } from 'react';
import {
  CURRENT_ROLE,
  EDUCATION,
  NEXT,
  PERSON,
  PROJECTS,
  PROJECT_DOMAINS,
  SKILLS,
  SKILL_DOMAINS,
  STAGES,
  TIMELINE,
  type ProjectDomain,
  type SkillDomain,
} from '@/data/profile';
import { useStore, type Stage } from '@/state/store';
import { scrollToStage } from '@/lib/scroll';
import { chooseMode } from '@/ui/recruiter/mode';
import { SCROLL_LENGTH_VH, STAGE_PROGRESS } from '@/scene/world';

function sectionStyle(stage: Stage): CSSProperties {
  const [a, b] = STAGE_PROGRESS[stage];
  // The last section also carries the final viewport, so total height = scroll length + 100vh.
  const extra = stage === 'contact' ? 100 : 0;
  // A custom property so the stylesheet can override the height below 1024px.
  return { '--section-h': `${(b - a) * SCROLL_LENGTH_VH + extra}vh` } as CSSProperties;
}

function Section({
  stage,
  headingId,
  className,
  children,
}: {
  stage: Stage;
  headingId: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={stage}
      data-stage={stage}
      aria-labelledby={headingId}
      className={className}
      style={sectionStyle(stage)}
    >
      <div className="stage-col">{children}</div>
    </section>
  );
}

function StageIntro({ stage }: { stage: 'ingest' | 'transform' | 'model' | 'serve' }) {
  const s = STAGES[stage];
  return (
    <>
      <p className="stage-label">{s.label}</p>
      <h2 id={`${stage}-heading`} className="display">
        {s.heading}
      </h2>
      <p className="body-copy">{s.body}</p>
    </>
  );
}

const TICKER = [
  'Utsav Mehta',
  'AI',
  'Data engineering',
  'MLOps',
  'Analyst at dentsu',
  'Pune, India',
];

/** A dot-matrix marquee along the bottom of the hero; decorative, the h1 carries the meaning. */
function HeroTicker() {
  const run = TICKER.join('  ✦  ') + '  ✦  ';
  return (
    <div className="hero-ticker" aria-hidden="true">
      <div className="hero-ticker__track">
        <span>{run}</span>
        <span>{run}</span>
      </div>
    </div>
  );
}

function Hero() {
  const particles = useStore((s) => s.heroParticlesReady && s.mode === 'immersive');
  return (
    <Section
      stage="hero"
      headingId="hero-heading"
      className={particles ? 'hero--particles' : undefined}
    >
      {/* The particle name replaces this visually; the h1 stays for SEO and screen readers. */}
      <h1 id="hero-heading" className={`display display--xl${particles ? ' visually-hidden' : ''}`}>
        {PERSON.name}
      </h1>
      <p className="body-copy body-copy--lead">{PERSON.headline}</p>
      <div className="button-row">
        <button type="button" className="btn-primary" onClick={() => scrollToStage('ingest')}>
          Explore the pipeline
        </button>
        <button type="button" className="btn-quiet" onClick={() => chooseMode('recruiter')}>
          Recruiter mode
        </button>
        <a className="btn-quiet" href={`${import.meta.env.BASE_URL}${PERSON.resume}`} download>
          Download resume
        </a>
      </div>
    </Section>
  );
}

function Ingest() {
  return (
    <Section stage="ingest" headingId="ingest-heading">
      <StageIntro stage="ingest" />
      <dl className="facts">
        <div>
          <dt>Degree</dt>
          <dd>{EDUCATION.degree}</dd>
        </div>
        <div>
          <dt>Institution</dt>
          <dd>{EDUCATION.institution}</dd>
        </div>
        <div>
          <dt>Period</dt>
          <dd>{EDUCATION.period}</dd>
        </div>
        <div>
          <dt>CGPA</dt>
          <dd>{EDUCATION.cgpa}</dd>
        </div>
      </dl>
    </Section>
  );
}

function Transform() {
  const domains = Object.entries(SKILL_DOMAINS) as [SkillDomain, { label: string }][];
  return (
    <Section stage="transform" headingId="transform-heading">
      <StageIntro stage="transform" />
      <div className="skill-groups">
        {domains.map(([id, d]) => (
          <div key={id}>
            <h3 className="skill-group__title">{d.label}</h3>
            <ul className="chips">
              {SKILLS.filter((s) => s.domain === id).map((s) => (
                <li key={s.id}>{s.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Model() {
  const selectedId = useStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useStore((s) => s.setSelectedProjectId);
  const setHoveredNodeId = useStore((s) => s.setHoveredNodeId);
  const clearHover = (id: string) => {
    if (useStore.getState().hoveredNodeId === id) setHoveredNodeId(null);
  };
  return (
    <Section stage="model" headingId="model-heading">
      <StageIntro stage="model" />
      <ul className="domain-legend" aria-label="Project types">
        {(Object.entries(PROJECT_DOMAINS) as [ProjectDomain, { label: string }][]).map(
          ([id, d]) => (
            <li key={id} data-domain={id}>
              <span className="domain-legend__swatch" aria-hidden="true" />
              {d.label}
              <span className="domain-legend__count">
                {PROJECTS.filter((p) => p.domain === id).length}
              </span>
            </li>
          ),
        )}
      </ul>
      <ul className="project-list">
        {PROJECTS.map((p) => (
          <li key={p.id} data-domain={p.domain}>
            <button
              type="button"
              data-project-btn={p.id}
              aria-controls="project-panel"
              aria-expanded={selectedId === p.id}
              onClick={() => setSelectedProjectId(p.id)}
              onFocus={() => setHoveredNodeId(p.id)}
              onBlur={() => clearHover(p.id)}
              onMouseEnter={() => setHoveredNodeId(p.id)}
              onMouseLeave={() => clearHover(p.id)}
            >
              {p.title}
            </button>
            <p>{p.tagline}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Serve() {
  return (
    <Section stage="serve" headingId="serve-heading">
      <StageIntro stage="serve" />
      <ol className="timeline">
        {TIMELINE.map((m) => (
          <li key={m.id} className={m.highlight ? 'is-now' : undefined}>
            <span className="timeline__date">
              {m.highlight && <strong className="timeline__now">Now</strong>}
              {m.date}
            </span>
            <span className="timeline__title">{m.title}</span>
            {m.org && <span className="timeline__org">{m.org}</span>}
          </li>
        ))}
      </ol>
      <p className="visually-hidden">
        Current role: {CURRENT_ROLE.title} at {CURRENT_ROLE.org}, since {CURRENT_ROLE.start}.
      </p>
    </Section>
  );
}

function Contact() {
  const resumeHref = `${import.meta.env.BASE_URL}${PERSON.resume}`;
  return (
    <Section stage="contact" headingId="contact-heading">
      <h2 id="contact-heading" className="display">
        {NEXT.heading}
      </h2>
      <p className="body-copy">{NEXT.body}</p>
      <p className="body-copy">{PERSON.relocation}</p>
      <ul className="contact-links">
        <li>
          <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
        </li>
        <li>
          <a href={PERSON.links.linkedin} target="_blank" rel="noreferrer noopener">
            LinkedIn
          </a>
        </li>
        <li>
          <a href={PERSON.links.github} target="_blank" rel="noreferrer noopener">
            GitHub
          </a>
        </li>
        <li>
          <a href={resumeHref} download>
            Resume
          </a>
        </li>
      </ul>
    </Section>
  );
}

export default function Sections() {
  return (
    <>
      <HeroTicker />
      <Hero />
      <Ingest />
      <Transform />
      <Model />
      <Serve />
      <Contact />
    </>
  );
}
