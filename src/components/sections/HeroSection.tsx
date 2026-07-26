import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronDown, Download, Mail } from 'lucide-react';
import { SectionShell } from '@/components/common/SectionShell';
import { PERSONAL_INFO } from '@/data/portfolio-data';

const HeroSection: React.FC = () => {
  const nameRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!nameRef.current || !subtitleRef.current || !taglineRef.current || !scrollHintRef.current) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tl = gsap.timeline({ delay: 0.3 });

    tl.fromTo(nameRef.current, {
      opacity: 0.86,
      y: 28,
      scale: 0.98,
    }, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.9,
      ease: 'power3.out',
    })
    .fromTo(subtitleRef.current,
      { clipPath: 'inset(0 22% 0 0)', opacity: 0.86, y: 16 },
      { clipPath: 'inset(0 0% 0 0)', opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
      '-=0.55'
    )
    .fromTo(taglineRef.current,
      { opacity: 0.9, y: 18 },
      { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' },
      '-=0.45'
    )
    .fromTo(scrollHintRef.current,
      { opacity: 0.75, y: 12 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' },
      '-=0.25'
    );
  }, []);

  const scrollToContact = () => {
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <SectionShell id="hero" className="hero" containerClassName="hero__container">
      <div className="hero__background" aria-hidden="true">
        <div className="hero__background-gradient"></div>
        <div className="hero__background-grid"></div>
        <div className="hero__mesh hero__mesh--1"></div>
        <div className="hero__mesh hero__mesh--2"></div>
      </div>
      
      <div className="hero__content">
        <p className="hero__kicker">AI Engineer | Machine Learning | Data Engineering | Software Engineering</p>
        <h1 ref={nameRef} className="hero__name">UTSAV MEHTA</h1>
        
        <div ref={subtitleRef} className="hero__subtitle-wrapper">
          <h2 className="hero__subtitle">AI, Data & Software Engineer</h2>
        </div>
        
        <p ref={taglineRef} className="hero__tagline">
          Building resilient data pipelines, scalable ML platforms, and production software that turns complex systems into reliable products.
        </p>

        <div className="hero__actions" aria-label="Hero actions">
          <button className="hero__button hero__button--primary" onClick={scrollToContact}>
            <Mail size={18} />
            Let's Build Something
          </button>
          <a className="hero__button hero__button--ghost" href={PERSONAL_INFO.resumePdfUrl} download>
            <Download size={18} />
            Resume
          </a>
        </div>
      </div>

      <div ref={scrollHintRef} className="hero__scroll-hint" role="button" tabIndex={0} aria-label="Scroll down">
        <span className="hero__scroll-text">Scroll to explore</span>
        <ChevronDown size={28} />
      </div>

      <style>{`
        .hero {
          position: relative;
          min-height: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          text-align: center;
        }

        .section-shell.hero {
          padding: 5.25rem 2rem 3.5rem;
        }

        .hero__container {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 0.9rem;
          min-height: calc(88svh - 8.75rem);
          position: relative;
          z-index: 1;
        }

        .hero__background {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
        }

        .hero__background-gradient {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 50% 42%, rgba(99, 102, 241, 0.18) 0%, rgba(139, 92, 246, 0.08) 28%, transparent 56%),
            linear-gradient(180deg, rgba(10, 10, 10, 0.2), var(--bg-primary) 92%);
          animation: pulse 8s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.82; transform: scale(1.035); }
        }

        .hero__background-grid {
          position: absolute;
          inset: 0;
          background-image: 
            linear-gradient(rgba(99, 102, 241, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.04) 1px, transparent 1px);
          background-size: 56px 56px;
          animation: gridMove 22s linear infinite;
          mask-image: radial-gradient(ellipse at center, black 36%, transparent 72%);
          -webkit-mask-image: radial-gradient(ellipse at center, black 36%, transparent 72%);
        }

        @keyframes gridMove {
          from { transform: translate(0, 0); }
          to { transform: translate(56px, 56px); }
        }

        .hero__mesh {
          position: absolute;
          border-radius: 999px;
          filter: blur(92px);
          opacity: 0.36;
          animation: float 10s ease-in-out infinite;
        }

        .hero__mesh--1 {
          width: min(40vw, 520px);
          height: min(40vw, 520px);
          background: rgba(99, 102, 241, 0.42);
          top: 10%;
          left: 9%;
        }

        .hero__mesh--2 {
          width: min(34vw, 420px);
          height: min(34vw, 420px);
          background: rgba(14, 165, 233, 0.28);
          bottom: 12%;
          right: 12%;
          animation-delay: -4s;
        }

        @keyframes float {
          0%, 100% { transform: translate3d(0, 0, 0); }
          45% { transform: translate3d(26px, -24px, 0); }
          70% { transform: translate3d(-18px, 18px, 0); }
        }

        .hero__content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.05rem;
          max-width: 1120px;
          margin: 0 auto;
        }

        .hero__kicker {
          color: var(--accent);
          font-family: var(--font-code);
          font-size: clamp(0.78rem, 1.6vw, 0.95rem);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin: 0;
        }

        .hero__name {
          font-family: var(--font-display);
          font-size: clamp(3.35rem, 9.6vw, 8.4rem);
          font-weight: 800;
          line-height: 0.95;
          letter-spacing: 0;
          color: var(--text-primary);
          margin: 0;
          background: linear-gradient(135deg, var(--text-primary) 6%, #dfe0ff 48%, rgba(99, 102, 241, 0.88) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          position: relative;
          opacity: 1;
          text-shadow: 0 0 52px rgba(99, 102, 241, 0.22);
        }

        .hero__name::after {
          content: 'UTSAV MEHTA';
          position: absolute;
          left: 0;
          top: 0;
          z-index: -1;
          color: rgba(99, 102, 241, 0.45);
          filter: blur(22px);
          opacity: 0.55;
        }

        .hero__subtitle-wrapper {
          overflow: hidden;
          opacity: 1;
        }

        .hero__subtitle {
          font-family: var(--font-display);
          font-size: clamp(1.12rem, 2.8vw, 2rem);
          font-weight: 650;
          color: var(--accent);
          margin: 0;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .hero__tagline {
          font-family: var(--font-body);
          font-size: clamp(1rem, 1.9vw, 1.22rem);
          color: color-mix(in srgb, var(--text-secondary), var(--text-primary) 22%);
          max-width: 720px;
          margin: 0;
          line-height: 1.7;
          font-weight: 500;
        }

        .hero__actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          flex-wrap: wrap;
          margin-top: 0.25rem;
        }

        .hero__button {
          min-height: 48px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          border-radius: 999px;
          padding: 0.9rem 1.3rem;
          font: 700 0.95rem var(--font-body);
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
        }

        .hero__button--primary {
          border: 1px solid var(--accent);
          background: linear-gradient(135deg, var(--accent), #8b5cf6);
          color: white;
          box-shadow: 0 18px 46px rgba(99, 102, 241, 0.28);
        }

        .hero__button--ghost {
          border: 1px solid var(--border);
          background: rgba(255,255,255,0.045);
          color: var(--text-primary);
          backdrop-filter: blur(14px);
        }

        .hero__button:hover,
        .hero__button:focus-visible {
          transform: translateY(-3px);
          border-color: var(--accent);
          box-shadow: 0 18px 46px rgba(99, 102, 241, 0.24);
          outline: none;
        }

        .hero__scroll-hint {
          position: static;
          transform: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          color: var(--text-secondary);
          animation: bounceSmooth 3s ease-in-out infinite;
          z-index: 1;
          cursor: pointer;
          transition: all 0.3s ease;
          opacity: 1;
          margin-top: 0.25rem;
        }

        .hero__scroll-hint:hover,
        .hero__scroll-hint:focus {
          color: var(--accent);
          transform: translateY(-3px);
          outline: none;
        }

        .hero__scroll-text {
          font-family: var(--font-code);
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          opacity: 0.78;
        }

        @keyframes bounceSmooth {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(8px); }
        }

        @media (max-width: 768px) {
          .section-shell.hero {
            padding: 5rem 1.25rem 3.5rem;
          }

          .hero__container {
            min-height: calc(86svh - 8.5rem);
          }

          .hero__content {
            gap: 0.95rem;
          }

          .hero__name::after {
            display: none;
          }

          .hero__actions {
            width: 100%;
          }

          .hero__button {
            flex: 1 1 210px;
          }

        }

        @media (max-width: 480px) {
          .hero__subtitle {
            letter-spacing: 0.04em;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero__background-gradient,
          .hero__background-grid,
          .hero__mesh,
          .hero__scroll-hint {
            animation: none;
          }

          .hero__name::after {
            display: none;
          }
        }
      `}</style>
    </SectionShell>
  );
};

export default HeroSection;
