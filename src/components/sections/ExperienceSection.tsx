import React, { useEffect, useRef } from 'react';
import { Award, BriefcaseBusiness, GraduationCap, ShieldCheck } from 'lucide-react';
import { SectionShell } from '@/components/common/SectionShell';
import { SectionHeading } from '@/components/common/SectionHeading';
import { WORK_EXPERIENCE, EDUCATION_LIST, ACHIEVEMENTS, CERTIFICATIONS } from '@/data/portfolio-data';

const ExperienceSection: React.FC = () => {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!lineRef.current) return;
      const rect = lineRef.current.parentElement?.getBoundingClientRect();
      if (!rect) return;

      const scrollPercent = Math.min(1, Math.max(0, (window.innerHeight * 0.62 - rect.top) / rect.height));
      lineRef.current.style.height = `${scrollPercent * 100}%`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <SectionShell id="experience" className="experience-section" containerClassName="experience-container">
      <SectionHeading
        eyebrow="Career"
        title="Experience, education, and proof of work"
        description="Professional work, academics, achievements, and certifications now read as separate sections instead of one merged block."
        align="center"
      />

      <div className="timeline-wrapper">
        <div className="timeline-track" aria-hidden="true"></div>
        <div className="timeline-line" ref={lineRef} aria-hidden="true"></div>

        <div className="timeline">
          <section id="work" className="timeline-category career-panel" aria-labelledby="work-experience-heading">
            <h3 id="work-experience-heading" className="category-title">
              <BriefcaseBusiness size={26} />
              Experience
            </h3>
            {WORK_EXPERIENCE.map((work, idx) => (
              <article key={work.company} className="timeline-item" style={{ animationDelay: `${idx * 0.1}s` }}>
                <div className="timeline-dot" aria-hidden="true"></div>
                <div className="timeline-content">
                  <div className="timeline-header">
                    <h4>{work.role}</h4>
                    <span className="timeline-date">{work.period}</span>
                  </div>
                  <h5 className="timeline-company">{work.company} | {work.location}</h5>
                  <ul className="timeline-details">
                    {work.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </section>

          <section id="education" className="timeline-category career-panel" aria-labelledby="education-heading">
            <h3 id="education-heading" className="category-title">
              <GraduationCap size={26} />
              Education
            </h3>
            {EDUCATION_LIST.map((edu, idx) => (
              <article key={edu.institution} className="timeline-item" style={{ animationDelay: `${(WORK_EXPERIENCE.length + idx) * 0.1}s` }}>
                <div className="timeline-dot" aria-hidden="true"></div>
                <div className="timeline-content">
                  <div className="timeline-header">
                    <h4>{edu.degree}</h4>
                    <span className="timeline-date">{edu.period}</span>
                  </div>
                  <h5 className="timeline-company">{edu.institution} | {edu.location}</h5>
                  <p className="timeline-score">{edu.score}</p>
                  <ul className="timeline-details">
                    {edu.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </section>

          <section id="achievements" className="timeline-category career-panel career-panel--cards" aria-labelledby="achievements-heading">
            <h3 id="achievements-heading" className="category-title">
              <Award size={26} />
              Achievements
            </h3>
            <div className="achievements-grid">
              {ACHIEVEMENTS.map((ach, idx) => (
                <article key={ach.title} className="timeline-item timeline-item--achievement" style={{ animationDelay: `${idx * 0.08}s` }}>
                  <div className="timeline-content">
                    {ach.badge ? <span className="achievement-badge">{ach.badge}</span> : null}
                    <h4>{ach.title}</h4>
                    {ach.organization && <h5 className="timeline-company">{ach.organization}</h5>}
                    <p>{ach.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="certifications" className="timeline-category career-panel career-panel--cards" aria-labelledby="certifications-heading">
            <h3 id="certifications-heading" className="category-title">
              <ShieldCheck size={26} />
              Certifications
            </h3>
            <div className="certifications-grid">
              {CERTIFICATIONS.map((cert, idx) => (
                <article key={cert.title} className="cert-card" style={{ animationDelay: `${idx * 0.08}s` }}>
                  <span className="cert-issuer">{cert.issuer}</span>
                  <h4>{cert.title}</h4>
                  <p className="cert-description">{cert.description}</p>
                  {cert.tags ? (
                    <div className="cert-tags">
                      {cert.tags.map((tag) => <span key={tag}>{tag}</span>)}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      <style>{`
        .experience-section {
          position: relative;
          overflow: hidden;
        }

        .experience-container {
          width: 100%;
          max-width: 1120px;
        }

        .timeline-wrapper {
          position: relative;
          margin-top: 4.5rem;
          padding: 2rem 0 3rem 3.5rem;
        }

        .timeline-track,
        .timeline-line {
          position: absolute;
          left: 10px;
          top: 0;
          width: 3px;
          border-radius: 2px;
        }

        .timeline-track {
          bottom: 0;
          background: rgba(99, 102, 241, 0.15);
          z-index: 0;
        }

        .timeline-line {
          background: linear-gradient(to bottom, var(--accent), rgba(139, 92, 246, 0.6));
          transition: height 0.2s ease-out;
          height: 0;
          z-index: 1;
          box-shadow: 0 0 15px rgba(99, 102, 241, 0.4);
        }

        .timeline {
          position: relative;
          z-index: 2;
        }

        .timeline-category {
          margin-bottom: 6.5rem;
          scroll-margin-top: 7rem;
        }

        .timeline-category:last-child {
          margin-bottom: 0;
        }

        .career-panel {
          position: relative;
          padding: 2.4rem;
          border-radius: 24px;
          background: linear-gradient(180deg, rgba(255,255,255,0.028), rgba(255,255,255,0.01)), rgba(99, 102, 241, 0.025);
          border: 1px solid rgba(99, 102, 241, 0.09);
        }

        .career-panel--cards {
          background: transparent;
          border-color: transparent;
          padding: 0;
        }

        .category-title {
          font-family: var(--font-display);
          font-size: clamp(1.75rem, 4vw, 2.25rem);
          margin: 0 0 3rem;
          color: var(--text-primary);
          font-weight: 700;
          position: relative;
          padding-bottom: 1rem;
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
        }

        .category-title svg {
          color: var(--accent);
        }

        .category-title::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 60px;
          height: 3px;
          background: var(--accent);
          border-radius: 2px;
        }

        .timeline-item {
          position: relative;
          margin-bottom: 3rem;
          opacity: 0;
          animation: fadeInUp 0.7s ease forwards;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .timeline-item:last-child {
          margin-bottom: 0;
        }

        .timeline-dot {
          position: absolute;
          left: -5.55rem;
          top: 1.25rem;
          width: 18px;
          height: 18px;
          background: var(--accent);
          border-radius: 50%;
          border: 4px solid var(--bg-primary);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
          z-index: 3;
          transition: all 0.3s ease;
        }

        .timeline-item:hover .timeline-dot {
          background: rgba(139, 92, 246, 1);
          box-shadow: 0 0 0 5px rgba(139, 92, 246, 0.3), 0 0 20px rgba(99, 102, 241, 0.5);
          transform: scale(1.2);
        }

        .timeline-content {
          background: var(--bg-card);
          border: 1px solid rgba(99, 102, 241, 0.15);
          border-radius: 16px;
          padding: 2rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .timeline-content:hover {
          border-color: var(--accent);
          box-shadow: 0 12px 40px rgba(99, 102, 241, 0.2);
          transform: translateX(8px);
        }

        .timeline-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1.5rem;
          margin-bottom: 0.75rem;
          flex-wrap: wrap;
        }

        .timeline-content h4 {
          font-family: var(--font-display);
          font-size: clamp(1.1rem, 2vw, 1.35rem);
          color: var(--text-primary);
          margin: 0;
          line-height: 1.3;
          font-weight: 600;
          flex: 1;
        }

        .timeline-date {
          color: var(--accent);
          font-size: 0.85rem;
          font-weight: 600;
          font-family: var(--font-code);
          white-space: nowrap;
          background: rgba(99, 102, 241, 0.1);
          padding: 0.35rem 0.75rem;
          border-radius: 6px;
        }

        .timeline-company {
          color: var(--text-secondary);
          font-weight: 500;
          margin: 0 0 1rem 0;
          font-size: 1rem;
        }

        .timeline-score {
          color: var(--accent);
          font-weight: 600;
          font-family: var(--font-code);
          font-size: 0.95rem;
          margin: 0.5rem 0 1rem 0;
        }

        .timeline-details {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .timeline-details li {
          color: var(--text-secondary);
          font-size: 0.94rem;
          line-height: 1.7;
          padding-left: 1.75rem;
          position: relative;
        }

        .timeline-details li::before {
          content: '>';
          position: absolute;
          left: 0;
          color: var(--accent);
          font-size: 1rem;
          font-family: var(--font-code);
        }

        .timeline-content > p {
          color: var(--text-secondary);
          line-height: 1.7;
          margin: 0;
        }

        .achievements-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1.5rem;
        }

        .timeline-item--achievement {
          margin-bottom: 0;
          height: 100%;
        }

        .timeline-item--achievement .timeline-content {
          height: 100%;
          min-height: 245px;
        }

        .achievement-badge {
          display: inline-flex;
          color: var(--accent);
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.18);
          border-radius: 999px;
          padding: 0.34rem 0.72rem;
          margin-bottom: 1rem;
          font: 700 0.75rem var(--font-code);
        }

        .certifications-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .cert-card {
          background: var(--bg-card);
          border: 1px solid rgba(99, 102, 241, 0.15);
          border-radius: 14px;
          padding: 2rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          opacity: 0;
          animation: fadeInUp 0.7s ease forwards;
        }

        .cert-card:hover {
          border-color: var(--accent);
          box-shadow: 0 12px 40px rgba(99, 102, 241, 0.2);
          transform: translateY(-6px);
        }

        .cert-issuer {
          color: var(--accent);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          display: block;
          margin-bottom: 0.75rem;
        }

        .cert-card h4 {
          color: var(--text-primary);
          margin: 0 0 0.75rem 0;
          font-size: 1.1rem;
          font-weight: 600;
          line-height: 1.4;
        }

        .cert-description {
          color: var(--text-secondary);
          font-size: 0.9rem;
          line-height: 1.6;
          margin: 0;
        }

        .cert-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
          margin-top: 1.25rem;
        }

        .cert-tags span {
          border-radius: 999px;
          border: 1px solid rgba(99, 102, 241, 0.18);
          background: rgba(99, 102, 241, 0.08);
          color: var(--text-primary);
          padding: 0.28rem 0.62rem;
          font: 600 0.72rem var(--font-code);
        }

        @media (max-width: 768px) {
          .timeline-wrapper {
            padding: 2rem 0 2rem 3rem;
            margin-top: 3rem;
          }

          .timeline-category {
            margin-bottom: 4rem;
          }

          .career-panel {
            padding: 1.25rem;
            border-radius: 18px;
          }

          .career-panel--cards {
            padding: 0;
          }

          .category-title {
            margin-bottom: 2rem;
          }

          .timeline-content {
            padding: 1.5rem;
          }

          .timeline-header {
            flex-direction: column;
            gap: 0.5rem;
            align-items: flex-start;
          }

          .timeline-date {
            align-self: flex-start;
          }

          .certifications-grid {
            grid-template-columns: 1fr;
          }

          .timeline-dot {
            left: -4.35rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .timeline-item,
          .cert-card {
            animation: none;
            opacity: 1;
          }

          .timeline-line,
          .timeline-content,
          .cert-card {
            transition: none;
          }

          .timeline-content:hover,
          .cert-card:hover {
            transform: none;
          }
        }
      `}</style>
    </SectionShell>
  );
};

export default ExperienceSection;
