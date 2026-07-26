import React, { useState } from 'react';
import { ExternalLink, Github, Layers, Sparkles } from 'lucide-react';
import { SectionShell } from '@/components/common/SectionShell';
import { SectionHeading } from '@/components/common/SectionHeading';
import { PROJECTS, type Project } from '@/data/portfolio-data';

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article 
      className={`project-card ${project.featured ? 'project-card--featured' : ''}`}
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      <div className="project-card__preview">
        <img 
          src={project.imageUrl || 'project-images/default-data.svg'} 
          alt={`${project.title} preview`}
          loading={index < 2 ? 'eager' : 'lazy'}
          decoding="async"
        />
        <div className="project-card__preview-overlay">
          <span><Sparkles size={15} /> {project.categoryLabel}</span>
        </div>
      </div>

      <div className="project-card__content">
        <div className="project-card__header">
          <span className="category-pill">{project.categoryLabel}</span>
          <h3>{project.title}</h3>
          {project.subtitle && <h4>{project.subtitle}</h4>}
        </div>
        
        <p className="description">{project.description}</p>

        <div className="achievement-list" aria-label={`${project.title} key achievements`}>
          {project.bulletPoints.slice(0, 3).map((point) => (
            <div key={point} className="achievement-item">
              <Layers size={14} />
              <span>{point}</span>
            </div>
          ))}
        </div>
        
        <div className="project-card__tags">
          {project.tags.slice(0, 7).map(tag => (
            <span key={tag} className="tag-pill">{tag}</span>
          ))}
          {project.tags.length > 7 && (
            <span className="tag-pill tag-pill--more">+{project.tags.length - 7}</span>
          )}
        </div>
        
        {project.metrics && project.metrics.length > 0 && (
          <div className="metrics-row">
            {project.metrics.slice(0, 3).map((metric) => (
              <div key={`${metric.label}-${metric.value}`} className="metric-item">
                <span className="metric-value">{metric.value}</span>
                <span className="metric-label">{metric.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="project-card__actions">
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="project-action" aria-label={`View ${project.title} code on GitHub`}>
            <Github size={17} />
            GitHub
          </a>
          {project.liveUrl ? (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="project-action project-action--primary" aria-label={`View ${project.title} live demo`}>
              <ExternalLink size={17} />
              Live Demo
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

const ProjectsSection: React.FC = () => {
  const [filter, setFilter] = useState('All');

  const categories = ['All', 'Data Ops', 'AI/ML', 'DevOps', 'Full-Stack'];
  const categoryMap: Record<string, Project['category'] | 'all'> = {
    All: 'all',
    'Data Ops': 'data',
    'AI/ML': 'ai',
    DevOps: 'devops',
    'Full-Stack': 'fullstack',
  };

  const filteredProjects = PROJECTS.filter((p) => 
    categoryMap[filter] === 'all' ? true : p.category === categoryMap[filter]
  );

  return (
    <SectionShell id="projects" className="projects-section">
      <div className="projects-header">
        <SectionHeading
          eyebrow="Projects"
          title="Production-minded systems"
          description="A consistent look at the AI, data, DevOps, and full-stack systems I have shipped, with the outcomes surfaced before the tool list."
        />
        
        <div className="projects-filters">
          {categories.map(cat => (
            <button 
              key={cat} 
              className={`filter-btn ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
              aria-label={`Filter by ${cat}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="projects-grid-wrapper">
        <div className="projects-grid">
          {filteredProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>

      <style>{`
        .projects-section {
          overflow: hidden;
        }

        .projects-header {
          margin-bottom: 4.5rem;
        }

        .projects-filters {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          margin-top: 2rem;
        }

        .filter-btn {
          background: transparent;
          border: 1px solid var(--border, rgba(255,255,255,0.1));
          color: var(--text-secondary);
          padding: 0.65rem 1.5rem;
          border-radius: 99px;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        .filter-btn:hover {
          background: rgba(99, 102, 241, 0.1);
          border-color: var(--accent);
          color: var(--text-primary);
          transform: translateY(-2px);
        }
        
        .filter-btn.active {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
        }

        .projects-grid-wrapper {
          position: relative;
          width: 100%;
        }

        .projects-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr));
          gap: 1.5rem;
          width: 100%;
        }

        @media (min-width: 1200px) {
          .projects-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 1.7rem;
          }
        }

        .project-card {
          background: linear-gradient(180deg, rgba(255,255,255,0.035), rgba(255,255,255,0.012)), var(--bg-card);
          border: 1px solid rgba(99, 102, 241, 0.14);
          border-radius: 18px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          height: 100%;
          min-height: 720px;
          opacity: 0;
          animation: fadeInUp 0.6s ease forwards;
          box-shadow: 0 16px 50px rgba(0, 0, 0, 0.14);
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .project-card:hover {
          border-color: var(--accent);
          box-shadow: 0 24px 70px rgba(99, 102, 241, 0.2);
          transform: translateY(-7px);
        }

        .project-card__preview {
          position: relative;
          background: var(--bg-secondary);
          overflow: hidden;
          flex-shrink: 0;
          width: 100%;
          aspect-ratio: 16 / 9;
        }

        .project-card__preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .project-card:hover .project-card__preview img {
          transform: scale(1.08);
        }

        .project-card__preview-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: flex-end;
          padding: 1rem;
          background: linear-gradient(180deg, transparent 45%, rgba(0,0,0,0.52));
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .project-card__preview-overlay span {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          color: white;
          font: 700 0.76rem var(--font-code);
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .project-card:hover .project-card__preview-overlay {
          opacity: 1;
        }

        .project-card__content {
          padding: 1.65rem;
          display: flex;
          flex-direction: column;
          gap: 1.05rem;
          flex: 1;
        }

        @media (min-width: 768px) {
          .project-card__content {
            padding: 1.85rem;
          }
        }

        .project-card__header {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .category-pill {
          align-self: flex-start;
          background: rgba(99, 102, 241, 0.15);
          color: var(--accent);
          padding: 0.35rem 1rem;
          border-radius: 99px;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          border: 1px solid rgba(99, 102, 241, 0.3);
        }

        .project-card__header h3 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(1.25rem, 2vw, 1.5rem);
          color: var(--text-primary);
          margin: 0;
          line-height: 1.3;
          font-weight: 600;
        }

        .project-card__header h4 {
          color: var(--text-secondary);
          font-weight: 400;
          margin: 0;
          font-size: clamp(0.9rem, 1.5vw, 1rem);
          line-height: 1.5;
        }

        .description {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.65;
          margin: 0;
        }

        .achievement-list {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }

        .achievement-item {
          display: grid;
          grid-template-columns: 16px 1fr;
          gap: 0.55rem;
          color: color-mix(in srgb, var(--text-secondary), var(--text-primary) 10%);
          font-size: 0.86rem;
          line-height: 1.5;
        }

        .achievement-item svg {
          color: var(--accent);
          margin-top: 0.2rem;
        }

        .project-card__tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin: 0.2rem 0 0;
        }

        .tag-pill {
          background: rgba(99, 102, 241, 0.1);
          color: var(--text-primary);
          padding: 0.4rem 0.75rem;
          border-radius: 8px;
          font-size: 0.75rem;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 500;
          border: 1px solid rgba(99, 102, 241, 0.2);
          white-space: nowrap;
          transition: all 0.2s ease;
        }

        .tag-pill:hover {
          background: rgba(99, 102, 241, 0.2);
          border-color: var(--accent);
        }

        .tag-pill--more {
          background: rgba(139, 92, 246, 0.15);
          border-color: rgba(139, 92, 246, 0.3);
          color: #c4b5fd;
        }

        .metrics-row {
          display: flex;
          gap: 0.65rem;
          margin: 0.2rem 0;
          padding: 0.85rem;
          background: rgba(99, 102, 241, 0.08);
          border-radius: 14px;
          border: 1px solid rgba(99, 102, 241, 0.15);
        }

        .metric-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          min-width: 0;
        }
        
        .metric-label {
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.72rem;
          line-height: 1.25;
        }
        
        .metric-value {
          color: var(--accent);
          font-weight: 600;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
        }

        .project-card__actions {
          display: flex;
          gap: 0.75rem;
          margin-top: auto;
          padding-top: 0.8rem;
        }

        .project-action {
          flex: 1 1 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.85rem 1.25rem;
          border-radius: 10px;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: rgba(255,255,255,0.04);
          color: var(--text-primary);
          border: 1px solid var(--border);
        }

        .project-card__actions .project-action:only-child {
          flex: 0 1 180px;
        }

        .project-action:hover,
        .project-action:focus-visible {
          background: rgba(255,255,255,0.08);
          border-color: var(--accent);
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(99, 102, 241, 0.15);
          outline: none;
        }

        .project-action--primary {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
        }

        .project-action--primary:hover {
          background: rgba(99, 102, 241, 0.9);
          box-shadow: 0 8px 24px rgba(99, 102, 241, 0.35);
        }

        /* Responsive adjustments */
        @media (max-width: 767px) {
          .projects-header {
            margin-bottom: 3rem;
          }

          .project-card__actions {
            flex-direction: column;
          }

          .project-action {
            width: 100%;
          }

          .metrics-row {
            flex-direction: column;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .project-card {
            animation: none;
            opacity: 1;
            transition: none;
          }

          .project-card:hover,
          .project-card:hover .project-card__preview img {
            transform: none;
          }
        }
      `}</style>
    </SectionShell>
  );
};

export default ProjectsSection;
