import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <>
      <style>{`
        .footer {
          width: 100%;
          padding: 2rem 5%;
          background: var(--bg-primary);
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          color: var(--text-secondary);
          font-family: 'Inter', sans-serif;
          font-size: 0.9rem;
        }
        .footer-content {
          width: 100%;
          max-width: 1200px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
        }
        @media (min-width: 768px) {
          .footer-content {
            flex-direction: row;
          }
        }
        .footer-socials {
          display: flex;
          gap: 1rem;
        }
        .footer-social-link {
          color: var(--text-secondary);
          transition: color 0.2s ease, transform 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .footer-social-link:hover {
          transform: translateY(-2px);
        }
        
        /* Preserve brand colors for social icons */
        .footer-social-link:nth-child(1):hover {
          color: #333;
        }
        
        [data-theme='light'] .footer-social-link:nth-child(1):hover {
          color: #24292e;
        }
        
        .footer-social-link:nth-child(2):hover {
          color: #0077b5;
        }
        
        .footer-social-link:nth-child(3):hover {
          color: #ea4335;
        }
        .footer-heart {
          color: #ef4444;
          display: inline-block;
          animation: heartbeat 1.5s infinite;
        }
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
      <footer className="footer">
        <div className="footer-content">
          <div>
            © {new Date().getFullYear()} Utsav Mehta
          </div>
          <div>
            Built with React, GSAP & <span className="footer-heart">❤️</span>
          </div>
          <div className="footer-socials">
            <a href="https://github.com/utsavmehta24" target="_blank" rel="noopener noreferrer" className="footer-social-link" aria-label="Github">
              <Github size={20} />
            </a>
            <a href="https://linkedin.com/in/utsavmehta" target="_blank" rel="noopener noreferrer" className="footer-social-link" aria-label="LinkedIn">
              <Linkedin size={20} />
            </a>
            <a href="mailto:contact@utsavmehta.com" className="footer-social-link" aria-label="Email">
              <Mail size={20} />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
