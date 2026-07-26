import React, { useEffect, useState, useRef } from 'react';
import { Github, Linkedin, Mail, Download } from 'lucide-react';
import AnimatedCounter from '@/components/ui/AnimatedCounter';
import { PERSONAL_INFO } from '@/data/portfolio-data';

const BentoGrid: React.FC = () => {
  const [time, setTime] = useState('');
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const formattedTime = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date());
      setTime(formattedTime);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    const cards = document.querySelectorAll('.bento-card');
    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" className="bento-grid-section" ref={sectionRef}>
      <div className="bento-grid">
        
        {/* Card 1: Identity */}
        <div className="bento-card bento-card--identity" style={{ transitionDelay: '0.1s' }}>
          <div className="identity-header">
            <img src="avatar.jpg" alt="Utsav Mehta" className="avatar" />
            <div className="identity-info">
              <h3>{PERSONAL_INFO.name}</h3>
              <p>📍 {PERSONAL_INFO.location}</p>
              <div className="clock-badge">
                <span className="dot"></span>
                <span>{time} IST</span>
              </div>
            </div>
          </div>
          <div className="social-links">
            <a href={PERSONAL_INFO.github} target="_blank" rel="noreferrer"><Github size={20} /></a>
            <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noreferrer"><Linkedin size={20} /></a>
            <a href={`mailto:${PERSONAL_INFO.email}`}><Mail size={20} /></a>
          </div>
        </div>

        {/* Card 2: Stats */}
        <div className="bento-card bento-card--stats" style={{ transitionDelay: '0.2s' }}>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value"><AnimatedCounter target={9.09} decimals={2} /></span>
              <span className="stat-label">CGPA</span>
            </div>
            <div className="stat-item">
              <span className="stat-value"><AnimatedCounter target={10} />+</span>
              <span className="stat-label">Projects</span>
            </div>
            <div className="stat-item">
              <span className="stat-value"><AnimatedCounter target={50} />K+</span>
              <span className="stat-label">ML Records</span>
            </div>
          </div>
        </div>

        {/* Card 3: Availability */}
        <div className="bento-card bento-card--availability" style={{ transitionDelay: '0.3s' }}>
          <div className="availability-status">
            <div className="pulsing-dot"></div>
            <span>Open for Full-Time Roles</span>
          </div>
          <a href="./UtsavMehta_Resume.pdf" download className="resume-btn">
            <Download size={18} />
            Download Resume
          </a>
        </div>

      </div>

      <style>{`
        .bento-grid-section {
          padding: 4rem 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .bento-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }

        @media (max-width: 900px) {
          .bento-grid {
            grid-template-columns: 1fr;
          }
        }

        .bento-card {
          background: var(--bg-card);
          border: 1px solid var(--border, rgba(255,255,255,0.1));
          border-radius: 16px;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
          backdrop-filter: blur(10px);
        }

        .bento-card.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Identity Card */
        .identity-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid var(--accent);
        }

        .identity-info h3 {
          margin: 0 0 0.25rem 0;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 1.5rem;
          color: var(--text-primary);
        }

        .identity-info p {
          margin: 0 0 0.5rem 0;
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .clock-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: var(--bg-secondary);
          padding: 0.25rem 0.75rem;
          border-radius: 99px;
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-family: 'JetBrains Mono', monospace;
        }

        .clock-badge .dot {
          width: 6px;
          height: 6px;
          background: var(--accent);
          border-radius: 50%;
        }

        .social-links {
          display: flex;
          gap: 1rem;
        }

        .social-links a {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--bg-secondary);
          color: var(--text-primary);
          transition: all 0.2s ease;
        }

        .social-links a:hover {
          transform: translateY(-2px);
        }
        
        /* Preserve brand colors for social icons */
        .social-links a:nth-child(1):hover {
          background: #333;
          color: white;
        }
        
        [data-theme='light'] .social-links a:nth-child(1):hover {
          background: #24292e;
          color: white;
        }
        
        .social-links a:nth-child(2):hover {
          background: #0077b5;
          color: white;
        }
        
        .social-links a:nth-child(3):hover {
          background: #ea4335;
          color: white;
        }

        /* Stats Card */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          height: 100%;
        }
        
        @media (max-width: 600px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .stat-value {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--accent);
          line-height: 1.2;
        }

        .stat-label {
          color: var(--text-secondary);
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        /* Availability Card */
        .bento-card--availability {
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 2rem;
        }

        .availability-status {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          font-size: 1.2rem;
          font-weight: 500;
          color: var(--text-primary);
        }

        .pulsing-dot {
          width: 20px;
          height: 20px;
          background: #22c55e;
          border-radius: 50%;
          box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
          70% { box-shadow: 0 0 0 15px rgba(34, 197, 94, 0); }
          100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
        }

        .resume-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: var(--text-primary);
          color: var(--bg-primary);
          border-radius: 8px;
          font-weight: 600;
          text-decoration: none;
          transition: opacity 0.2s;
        }

        .resume-btn:hover {
          opacity: 0.9;
        }
      `}</style>
    </section>
  );
};

export default BentoGrid;
