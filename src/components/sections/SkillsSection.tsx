import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SectionShell } from '@/components/common/SectionShell';
import { SectionHeading } from '@/components/common/SectionHeading';
import { SKILL_CATEGORIES } from '@/data/portfolio-data';

const SkillsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState(SKILL_CATEGORIES[0].id);

  const currentCategory = SKILL_CATEGORIES.find(c => c.id === activeTab);

  return (
    <SectionShell id="skills" className="skills-section" containerClassName="skills-container">
      <SectionHeading
        eyebrow="Technologies"
        title="Tools I use to build scalable AI products"
        description="Grouped by the work they support: data systems, ML platforms, cloud infrastructure, analytics, and application engineering."
      />

        <div className="skills-tabs">
          {SKILL_CATEGORIES.map(category => (
            <button
              key={category.id}
              className={`skills-tab ${activeTab === category.id ? 'skills-tab--active' : ''}`}
              onClick={() => setActiveTab(category.id)}
            >
              {category.title}
            </button>
          ))}
        </div>

        <div className="skills-content-wrapper">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="skills-grid"
            >
              {currentCategory?.skills.map((skill, idx) => (
                <div key={idx} className={`skill-badge ${skill.highlight ? 'skill-badge--highlight' : ''}`}>
                  <span className="skill-name">{skill.name}</span>
                  {skill.level && <span className="skill-level">{skill.level}</span>}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

      <style>{`
        .skills-section {
          background-color: var(--bg-secondary);
          position: relative;
          overflow: hidden;
        }

        .skills-container {
          max-width: 1100px;
        }

        .skills-tabs {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
          margin-bottom: 3.5rem;
          border-bottom: 2px solid rgba(99, 102, 241, 0.1);
          padding-bottom: 1rem;
          justify-content: center;
        }

        @media (min-width: 768px) {
          .skills-tabs {
            justify-content: flex-start;
          }
        }

        .skills-tab {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(1rem, 2vw, 1.15rem);
          font-weight: 600;
          cursor: pointer;
          padding: 0.75rem 0;
          position: relative;
          transition: all 0.3s ease;
          letter-spacing: 0.02em;
        }

        .skills-tab:hover {
          color: var(--text-primary);
          transform: translateY(-2px);
        }

        .skills-tab--active {
          color: var(--accent);
        }

        .skills-tab--active::after {
          content: '';
          position: absolute;
          bottom: -1rem;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, var(--accent), rgba(139, 92, 246, 0.6));
          border-radius: 2px;
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.5);
        }

        .skills-content-wrapper {
          min-height: 320px;
        }

        .skills-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 1.5rem;
        }

        @media (min-width: 768px) {
          .skills-grid {
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 2rem;
          }
        }

        .skill-badge {
          background:
            linear-gradient(var(--bg-card), var(--bg-card)) padding-box,
            linear-gradient(135deg, rgba(99,102,241,0.35), rgba(14,165,233,0.12), rgba(139,92,246,0.25)) border-box;
          border: 1px solid transparent;
          border-radius: 14px;
          padding: 1.75rem 1.5rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 0.75rem;
          min-height: 100px;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
          position: relative;
          overflow: hidden;
        }

        .skill-badge::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, rgba(99, 102, 241, 0.08), transparent 70%);
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .skill-badge:hover::before {
          opacity: 1;
        }

        .skill-badge:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 12px 35px rgba(99, 102, 241, 0.25);
        }

        .skill-badge--highlight {
          border-color: var(--accent);
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(139, 92, 246, 0.05));
        }

        .skill-badge--highlight::after {
          content: '★';
          position: absolute;
          top: 0.75rem;
          right: 0.75rem;
          color: var(--accent);
          font-size: 1rem;
          opacity: 0.7;
        }

        .skill-name {
          font-weight: 600;
          color: var(--text-primary);
          font-size: clamp(0.95rem, 1.5vw, 1.1rem);
          text-align: center;
          line-height: 1.4;
        }

        .skill-level {
          font-size: 0.75rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          font-weight: 500;
          background: rgba(99, 102, 241, 0.1);
          padding: 0.25rem 0.65rem;
          border-radius: 99px;
        }

        /* Accessibility */
        @media (prefers-reduced-motion: reduce) {
          .skill-badge {
            transition: none;
          }

          .skill-badge:hover {
            transform: none;
          }

          .skills-tab {
            transition: none;
          }

          .skills-tab:hover {
            transform: none;
          }
        }
      `}</style>
    </SectionShell>
  );
};

export default SkillsSection;
