import React, { useState, useEffect } from 'react';
import { Sun, Moon, Monitor, Volume2, VolumeX, Menu, MessageSquare, X, Github, Linkedin, Mail, Download } from 'lucide-react';
import { useTheme } from '../../hooks/use-theme';
import { useSound } from '../../hooks/use-sound';
import { NAV_LINKS, PERSONAL_INFO } from '@/data/portfolio-data';
import { ChatBot } from './ChatBot';

interface NavbarProps {
  scrollTo: (target: string | number) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ scrollTo }) => {
  const { theme, setTheme } = useTheme();
  const { isMuted, toggleMute, playSound } = useSound();
  const [activeSection, setActiveSection] = useState('About');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  useEffect(() => {
    const observers = NAV_LINKS.map(link => {
      const el = document.querySelector(link.href);
      if (!el) return null;
      
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(link.name);
          }
        },
        { threshold: 0.5 }
      );
      
      observer.observe(el);
      return { observer, el };
    });

    return () => {
      observers.forEach(obs => obs?.observer.unobserve(obs.el));
    };
  }, []);

  const handleNavClick = (target: string, name: string) => {
    playSound('click');
    scrollTo(target);
    setActiveSection(name);
    setMobileMenuOpen(false);
  };

  const cycleTheme = () => {
    playSound('click');
    const themes: Array<'system' | 'light' | 'dark'> = ['system', 'light', 'dark'];
    const nextTheme = themes[(themes.indexOf(theme) + 1) % themes.length];
    setTheme(nextTheme);
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  return (
    <>
      <style>{`
        .navbar-container {
          position: fixed;
          top: 1.25rem;
          left: 50%;
          transform: translateX(-50%);
          z-index: 1000;
          transition: transform 0.3s ease-in-out, opacity 0.3s ease-in-out;
          width: min(1180px, calc(100% - 2rem));
        }
        .navbar-hidden {
          transform: translate(-50%, -150%);
          opacity: 0;
        }
        .nav-pill {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          width: 100%;
          padding: 0.72rem 0.9rem 0.72rem 1.2rem;
          border-radius: 9999px;
          background: rgba(16, 16, 20, 0.68);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 18px 60px rgba(0, 0, 0, 0.2);
        }
        [data-theme='light'] .nav-pill {
          background: rgba(255, 255, 255, 0.82);
        }
        .nav-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          color: var(--text-primary);
          font-family: var(--font-display);
          font-weight: 800;
          letter-spacing: 0.04em;
          background: transparent;
          border: 0;
          cursor: pointer;
          white-space: nowrap;
        }
        .nav-brand__mark {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 18px var(--accent-glow);
        }
        .nav-links {
          display: none;
        }
        @media (min-width: 960px) {
          .nav-links {
            display: flex;
            align-items: center;
            gap: 0.25rem;
          }
        }
        .nav-link {
          position: relative;
          color: var(--text-secondary);
          font-family: var(--font-body);
          font-weight: 500;
          cursor: pointer;
          transition: color 0.2s ease, background 0.2s ease;
          background: none;
          border: none;
          font-size: 0.9rem;
          border-radius: 999px;
          padding: 0.55rem 0.82rem;
        }
        .nav-link:hover, .nav-link--active {
          color: var(--text-primary);
          background: rgba(99, 102, 241, 0.12);
        }
        .nav-link--active::after {
          content: '';
          position: absolute;
          bottom: 0.28rem;
          left: 50%;
          transform: translateX(-50%);
          width: 4px;
          height: 4px;
          background-color: var(--accent);
          border-radius: 50%;
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        .action-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          transition: color 0.2s ease, transform 0.2s ease, background 0.2s ease;
        }
        .action-btn:hover {
          color: var(--accent);
          transform: translateY(-1px);
          background: rgba(99, 102, 241, 0.12);
        }
        .resume-link {
          display: none;
          align-items: center;
          gap: 0.45rem;
          border: 1px solid var(--border);
          border-radius: 999px;
          padding: 0.55rem 0.9rem;
          color: var(--text-primary);
          text-decoration: none;
          font: 700 0.88rem var(--font-body);
          transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
        }
        .resume-link:hover {
          transform: translateY(-1px);
          border-color: var(--accent);
          background: rgba(99, 102, 241, 0.12);
        }
        .mobile-toggle {
          display: block;
        }
        @media (min-width: 960px) {
          .mobile-toggle { display: none; }
          .resume-link { display: inline-flex; }
          .nav-actions { border-left: 1px solid rgba(255, 255, 255, 0.1); padding-left: 0.7rem; }
        }
        @media (max-width: 959px) {
          .nav-actions { border-left: none; padding-left: 0; }
          .navbar-container { top: 0.85rem; width: min(680px, calc(100% - 1rem)); }
          .nav-pill { padding: 0.68rem 0.7rem 0.68rem 0.95rem; }
        }
        .mobile-menu {
          position: fixed;
          top: 0.8rem;
          right: 0.8rem;
          bottom: 0.8rem;
          width: min(390px, calc(100vw - 1.6rem));
          background: rgba(22, 22, 22, 0.82);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          padding: 1rem;
          transform: translateX(calc(100% + 1rem));
          transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 1001;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px;
          box-shadow: 0 30px 90px rgba(0, 0, 0, 0.4);
        }
        [data-theme='light'] .mobile-menu {
          background: rgba(255, 255, 255, 0.9);
        }
        .mobile-menu.open {
          transform: translateX(0);
        }
        .mobile-menu .nav-link {
          font-size: 1.1rem;
          display: flex;
          width: 100%;
          justify-content: space-between;
          padding: 0.9rem 1rem;
          opacity: 0;
          transform: translateX(16px);
          transition: opacity 0.28s ease, transform 0.28s ease, color 0.2s ease, background 0.2s ease;
        }
        .mobile-menu.open .nav-link {
          opacity: 1;
          transform: translateX(0);
        }
        .mobile-menu-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.48);
          backdrop-filter: blur(10px);
          z-index: 1000;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s ease;
        }
        .mobile-menu-overlay.open {
          opacity: 1;
          pointer-events: auto;
        }
        .mobile-menu__top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.2rem 0.2rem 0.75rem 0.4rem;
        }
        .mobile-menu__title {
          display: flex;
          flex-direction: column;
          gap: 0.12rem;
          color: var(--text-primary);
          font-family: var(--font-display);
        }
        .mobile-menu__title small {
          color: var(--text-secondary);
          font-family: var(--font-code);
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .mobile-menu__links {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }
        .mobile-menu__actions {
          margin-top: auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }
        .mobile-menu__cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          min-height: 46px;
          border-radius: 14px;
          border: 1px solid var(--border);
          color: var(--text-primary);
          text-decoration: none;
          background: rgba(255,255,255,0.04);
          font-weight: 700;
        }
        .mobile-menu__cta--primary {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
        }
        .mobile-menu__socials,
        .mobile-menu__toggles {
          display: flex;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.9rem;
          border-radius: 18px;
          border: 1px solid var(--border);
          background: rgba(255,255,255,0.035);
        }
        .mobile-menu__socials a {
          color: var(--text-secondary);
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .mobile-menu__socials a:hover {
          color: var(--accent);
          transform: translateY(-2px);
        }
        @media (prefers-reduced-motion: reduce) {
          .navbar-container,
          .mobile-menu,
          .mobile-menu .nav-link,
          .mobile-menu-overlay,
          .action-btn,
          .resume-link {
            transition: none;
          }
        }
      `}</style>
      
      <div className={`navbar-container ${!isVisible ? 'navbar-hidden' : ''}`}>
        <nav className="nav-pill">
          <button className="nav-brand" onClick={() => handleNavClick('#hero', 'Home')} aria-label="Go to home">
            <span className="nav-brand__mark" aria-hidden="true"></span>
            UM
          </button>

          <div className="nav-links">
            {NAV_LINKS.map(link => (
              <button
                key={link.name}
                onClick={() => handleNavClick(link.href, link.name)}
                className={`nav-link ${activeSection === link.name ? 'nav-link--active' : ''}`}
              >
                {link.name}
              </button>
            ))}
          </div>

          <div className="nav-actions">
            <a className="resume-link" href={PERSONAL_INFO.resumePdfUrl} download>
              <Download size={16} />
              Resume
            </a>
            <button onClick={cycleTheme} className="action-btn" aria-label="Toggle Theme">
              <ThemeIcon size={18} />
            </button>
            <button 
              onClick={() => { playSound('click'); setIsChatOpen(prev => !prev); }} 
              className="action-btn"
              aria-label="Open chat assistant"
            >
              <MessageSquare size={18} />
            </button>
            <button 
              onClick={() => { playSound('click'); toggleMute(); }} 
              className="action-btn"
              aria-label="Toggle Sound"
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            
            <button 
              className="action-btn mobile-toggle" 
              onClick={() => { playSound('click'); setMobileMenuOpen(true); }}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </nav>
      </div>

      <div 
        className={`mobile-menu-overlay ${mobileMenuOpen ? 'open' : ''}`} 
        onClick={() => setMobileMenuOpen(false)}
      />
      <ChatBot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu__top">
          <div className="mobile-menu__title">
            <strong>Navigation</strong>
            <small>{activeSection}</small>
          </div>
          <button 
            className="action-btn" 
            onClick={() => { playSound('click'); setMobileMenuOpen(false); }}
            aria-label="Close navigation menu"
          >
            <X size={24} />
          </button>
        </div>
        <div className="mobile-menu__links">
          {NAV_LINKS.map(link => (
            <button
              key={link.name}
              onClick={() => handleNavClick(link.href, link.name)}
              className={`nav-link ${activeSection === link.name ? 'nav-link--active' : ''}`}
              style={{ transitionDelay: mobileMenuOpen ? `${NAV_LINKS.indexOf(link) * 45}ms` : '0ms' }}
            >
              <span>{link.name}</span>
              <span aria-hidden="true">/</span>
            </button>
          ))}
        </div>
        <div className="mobile-menu__toggles">
          <button onClick={cycleTheme} className="action-btn" aria-label="Toggle Theme">
            <ThemeIcon size={18} />
          </button>
          <button onClick={() => { playSound('click'); toggleMute(); }} className="action-btn" aria-label="Toggle Sound">
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button onClick={() => { playSound('click'); setIsChatOpen(prev => !prev); }} className="action-btn" aria-label="Open chat assistant">
            <MessageSquare size={18} />
          </button>
        </div>
        <div className="mobile-menu__actions">
          <a className="mobile-menu__cta mobile-menu__cta--primary" href={`mailto:${PERSONAL_INFO.email}`}>
            <Mail size={18} />
            Contact
          </a>
          <a className="mobile-menu__cta" href={PERSONAL_INFO.resumePdfUrl} download>
            <Download size={18} />
            Resume
          </a>
        </div>
        <div className="mobile-menu__socials">
          <a href={PERSONAL_INFO.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={21} /></a>
          <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={21} /></a>
          <a href={`mailto:${PERSONAL_INFO.email}`} aria-label="Email"><Mail size={21} /></a>
        </div>
      </div>
    </>
  );
};
