import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  CURRENT_ROLE,
  EDUCATION,
  PERSON,
  PROJECTS,
  SKILLS,
  SKILL_DOMAINS,
  TIMELINE,
  type Project,
  type SkillDomain,
} from '@/data/profile';
import Todo from './Todo';
import './recruiter.css';

const resumeHref = `${import.meta.env.BASE_URL}${PERSON.resume}`;
const mailto = `mailto:${PERSON.email}`;

const domains = Object.keys(SKILL_DOMAINS) as SkillDomain[];
const timeline = [...TIMELINE].sort((a, b) => b.sortKey.localeCompare(a.sortKey));
const featured = PROJECTS.filter((p) => p.featured);
const others = PROJECTS.filter((p) => !p.featured);

function Actions() {
  return (
    <ul className="rv-actions">
      <li>
        <a className="rv-button" href={resumeHref} download data-noprint-url>
          Download resume
        </a>
      </li>
      <li>
        <a href={mailto}>Email</a>
      </li>
      <li>
        <a href={PERSON.links.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </li>
      <li>
        <a href={PERSON.links.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </li>
    </ul>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.github && (
        <a href={project.github} target="_blank" rel="noreferrer">
          {project.title}
          <span className="visually-hidden"> on GitHub</span>
        </a>
      )}
    </>
  );
}

function FeaturedProject({ project }: { project: Project }) {
  const metrics = project.metrics.slice(0, 3);
  return (
    <li className="rv-project rv-project--featured">
      <h3>{project.github ? <ProjectLinks project={project} /> : project.title}</h3>
      <p className="rv-tagline">
        <Todo text={project.tagline} />
      </p>
      <p className="rv-problem">
        <Todo text={project.problem} />
      </p>
      {metrics.length > 0 && (
        <dl className="rv-metrics">
          {metrics.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="rv-stack">{project.stack.join(', ')}</p>
      {project.demo && (
        <p className="rv-demo">
          <a href={project.demo} target="_blank" rel="noreferrer">
            Live demo
            <span className="visually-hidden">: {project.title}</span>
          </a>
        </p>
      )}
    </li>
  );
}

function CompactProject({ project }: { project: Project }) {
  const metrics = project.metrics.slice(0, 3);
  return (
    <li className="rv-project rv-project--compact">
      <h3>{project.github ? <ProjectLinks project={project} /> : project.title}</h3>
      <p className="rv-tagline">
        <Todo text={project.tagline} />
      </p>
      {metrics.length > 0 && (
        <p className="rv-stack">
          {metrics.map((m, i) => (
            <span key={m.label}>
              {i > 0 && '; '}
              {m.label}: <span className="rv-num">{m.value}</span>
            </span>
          ))}
        </p>
      )}
      <p className="rv-stack">
        {project.stack.join(', ')}
        {project.demo && (
          <>
            {' '}
            <a href={project.demo} target="_blank" rel="noreferrer">
              Demo
              <span className="visually-hidden">: {project.title}</span>
            </a>
          </>
        )}
      </p>
    </li>
  );
}

export default function RecruiterView() {
  return (
    <div className="rv">
      <header className="rv-top">
        <h1 id="recruiter-heading" tabIndex={-1}>
          {PERSON.name}
        </h1>
        <p className="rv-headline">{PERSON.headline}</p>
        <p className="rv-where">
          {PERSON.location}. {PERSON.relocation}
        </p>
        <Actions />
      </header>

      <section className="rv-section" aria-labelledby="rv-summary">
        <h2 id="rv-summary">Summary</h2>
        <div>
          <p className="rv-prose">{PERSON.summary}</p>
        </div>
      </section>

      <section className="rv-section rv-current" aria-labelledby="rv-current">
        <h2 id="rv-current">Current role</h2>
        <div>
          <p className="rv-role">
            {CURRENT_ROLE.title}, {CURRENT_ROLE.org}
          </p>
          <p className="rv-since">Since {CURRENT_ROLE.start}</p>
          <p className="rv-prose">
            <Todo text={CURRENT_ROLE.summary} />
          </p>
        </div>
      </section>

      <section className="rv-section" aria-labelledby="rv-projects">
        <h2 id="rv-projects">Projects</h2>
        <div>
          <ol className="rv-list rv-list--featured">
            {featured.map((p) => (
              <FeaturedProject key={p.id} project={p} />
            ))}
          </ol>
          <h3 className="rv-subhead">More projects</h3>
          <ol className="rv-list">
            {others.map((p) => (
              <CompactProject key={p.id} project={p} />
            ))}
          </ol>
        </div>
      </section>

      <section className="rv-section" aria-labelledby="rv-stack">
        <h2 id="rv-stack">Stack</h2>
        <dl className="rv-skills">
          {domains.map((d) => (
            <div key={d}>
              <dt>{SKILL_DOMAINS[d].label}</dt>
              <dd>
                {SKILLS.filter((s) => s.domain === d)
                  .map((s) => s.name)
                  .join(', ')}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rv-section" aria-labelledby="rv-experience">
        <h2 id="rv-experience">Experience and education</h2>
        <div>
          <ol className="rv-timeline">
            {timeline.map((m) => (
              <li key={m.id}>
                <p className="rv-date">
                  <Todo text={m.date} />
                </p>
                <div>
                  <h3>
                    <Todo text={m.title} />
                  </h3>
                  {m.org && <p className="rv-org">{m.org}</p>}
                  <p className="rv-body">
                    <Todo text={m.body} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <h3 className="rv-subhead">Education</h3>
          <p className="rv-prose">
            {EDUCATION.degree}, {EDUCATION.institution}, {EDUCATION.university}. {EDUCATION.period}.
            CGPA <Todo text={EDUCATION.cgpa} />.
          </p>
          <p className="rv-prose">Coursework: {EDUCATION.coursework.join(', ')}.</p>
        </div>
      </section>

      <section className="rv-section" aria-labelledby="rv-recognition">
        <h2 id="rv-recognition">Recognition and certifications</h2>
        <div className="rv-two">
          <div>
            <h3 className="rv-subhead">Achievements</h3>
            <ul className="rv-plain">
              {ACHIEVEMENTS.map((a) => (
                <li key={a}>
                  <Todo text={a} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="rv-subhead">Certifications</h3>
            <ul className="rv-plain">
              {CERTIFICATIONS.map((c, i) => (
                <li key={`${c.title}-${i}`}>
                  <Todo text={c.title} />, <Todo text={c.issuer} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <footer className="rv-section rv-footer" aria-labelledby="rv-contact">
        <h2 id="rv-contact">Contact</h2>
        <div>
          <p className="rv-prose">
            Looking for roles in {PERSON.lookingFor.join(', ')}. {PERSON.relocation}
          </p>
          <Actions />
          <p className="rv-email">{PERSON.email}</p>
        </div>
      </footer>
    </div>
  );
}
