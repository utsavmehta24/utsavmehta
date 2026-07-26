import React, { useState } from 'react';
import { Check, Copy, Download, Github, Linkedin, Mail, MapPin, Radio } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SectionShell } from '@/components/common/SectionShell';
import { PERSONAL_INFO } from '@/data/portfolio-data';

const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [formStatus, setFormStatus] = useState<'idle' | 'success'>('idle');

  const email = PERSONAL_INFO.email;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('success');
    confetti({ particleCount: 90, spread: 68, origin: { y: 0.68 } });
    setTimeout(() => setFormStatus('idle'), 5000);
  };

  return (
    <SectionShell id="contact" className="contact-section" containerClassName="contact-container">
      <div className="contact-heading-wrap">
        <span className="contact-eyebrow">Contact</span>
        <h2 className="contact-heading">Let's build something that actually works.</h2>
        <p className="contact-subtitle">
          Available for AI engineering, data engineering, ML platform, and software engineering roles.
        </p>
      </div>

      <div className="contact-content">
        <aside className="contact-info glass-panel" aria-label="Contact details">
          <div className="availability">
            <span className="availability__dot"></span>
            <span>{PERSONAL_INFO.availability}</span>
          </div>

          <button className="contact-email" onClick={handleCopy} aria-label="Copy email address">
            <span className="email-text">{email}</span>
            <span className="copy-hint">
              {copied ? <><Check size={18} /> Copied</> : <><Copy size={18} /> Copy email</>}
            </span>
          </button>

          <div className="contact-meta">
            <span><MapPin size={18} /> {PERSONAL_INFO.location}</span>
            <span><Radio size={18} /> Open to full-time and apprentice roles</span>
          </div>

          <div className="contact-actions">
            <a className="contact-action contact-action--primary" href={PERSONAL_INFO.resumePdfUrl} download>
              <Download size={18} />
              Resume
            </a>
            <a className="contact-action" href={PERSONAL_INFO.linkedin} target="_blank" rel="noreferrer">
              <Linkedin size={18} />
              LinkedIn
            </a>
            <a className="contact-action" href={PERSONAL_INFO.github} target="_blank" rel="noreferrer">
              <Github size={18} />
              GitHub
            </a>
          </div>
        </aside>

        <div className="contact-form-wrapper glass-panel">
          {formStatus === 'success' ? (
            <div className="form-success" role="status">
              <h3>Message ready</h3>
              <p>Thanks for reaching out. I will get back to you soon.</p>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="name">Name</label>
                  <input type="text" id="name" required placeholder="Your name" autoComplete="name" />
                </div>
                <div className="form-field">
                  <label htmlFor="email">Email</label>
                  <input type="email" id="email" required placeholder="you@example.com" autoComplete="email" />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="message">Message</label>
                <textarea id="message" required rows={5} placeholder="Tell me what you want to build." />
              </div>
              <button type="submit" className="form-submit">
                <Mail size={18} />
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>

      <style>{`
        .contact-section {
          background:
            radial-gradient(circle at 22% 12%, rgba(99, 102, 241, 0.12), transparent 32%),
            var(--bg-primary);
        }

        .contact-container {
          max-width: 1200px;
        }

        .contact-heading-wrap {
          max-width: 900px;
          margin-bottom: 4rem;
        }

        .contact-eyebrow {
          display: inline-flex;
          color: var(--accent);
          font-family: var(--font-code);
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 0.35rem 0.75rem;
          border: 1px solid rgba(99, 102, 241, 0.18);
          border-radius: 999px;
          background: rgba(99, 102, 241, 0.08);
          margin-bottom: 1rem;
        }

        .contact-heading {
          font-family: var(--font-display);
          font-size: clamp(2.8rem, 6vw, 6rem);
          line-height: 1.03;
          color: var(--text-primary);
          margin: 0 0 1.2rem 0;
          font-weight: 800;
          letter-spacing: 0;
        }

        .contact-subtitle {
          color: var(--text-secondary);
          font-size: clamp(1rem, 2vw, 1.2rem);
          line-height: 1.7;
          margin: 0;
          max-width: 680px;
        }

        .contact-content {
          display: grid;
          grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
          gap: 1.5rem;
          align-items: stretch;
        }

        .glass-panel {
          background: rgba(255, 255, 255, 0.035);
          border: 1px solid rgba(99, 102, 241, 0.14);
          border-radius: 20px;
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow: 0 20px 70px rgba(0, 0, 0, 0.14);
        }

        .contact-info {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.6rem;
        }

        .availability {
          display: inline-flex;
          align-items: center;
          gap: 0.7rem;
          color: var(--text-primary);
          line-height: 1.5;
          font-weight: 600;
        }

        .availability__dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 0 8px rgba(34, 197, 94, 0.12);
          flex: 0 0 auto;
        }

        .contact-email {
          background: transparent;
          border: 0;
          color: inherit;
          text-align: left;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
          padding: 0;
        }

        .email-text {
          font-family: var(--font-display);
          font-size: clamp(1.4rem, 3vw, 2.35rem);
          color: var(--text-primary);
          overflow-wrap: anywhere;
          transition: color 0.2s ease;
        }

        .contact-email:hover .email-text {
          color: var(--accent);
        }

        .copy-hint,
        .contact-meta span {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
        }

        .copy-hint {
          font: 700 0.82rem var(--font-code);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .contact-meta {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          line-height: 1.5;
        }

        .contact-meta svg {
          color: var(--accent);
          flex: 0 0 auto;
        }

        .contact-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-top: auto;
        }

        .contact-action,
        .form-submit {
          min-height: 46px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: rgba(255,255,255,0.045);
          color: var(--text-primary);
          text-decoration: none;
          font-weight: 700;
          padding: 0.85rem 1rem;
          transition: transform 0.22s ease, border-color 0.22s ease, background 0.22s ease, box-shadow 0.22s ease;
        }

        .contact-action:hover,
        .form-submit:hover,
        .contact-action:focus-visible,
        .form-submit:focus-visible {
          transform: translateY(-2px);
          border-color: var(--accent);
          box-shadow: 0 12px 34px rgba(99, 102, 241, 0.18);
        }

        .contact-action--primary,
        .form-submit {
          background: var(--accent);
          border-color: var(--accent);
          color: white;
        }

        .contact-form-wrapper {
          padding: 2rem;
        }

        .contact-form {
          display: flex;
          flex-direction: column;
          gap: 1.35rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .form-field {
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }

        .form-field label {
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 600;
        }

        .form-field input,
        .form-field textarea {
          width: 100%;
          background: rgba(255,255,255,0.045);
          border: 1px solid var(--border);
          padding: 1rem;
          border-radius: 12px;
          color: var(--text-primary);
          font-family: var(--font-body);
          font-size: 1rem;
          resize: vertical;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }

        .form-field input:focus,
        .form-field textarea:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.12);
          background: rgba(255,255,255,0.065);
        }

        .form-submit {
          width: fit-content;
          border: 0;
          cursor: pointer;
          margin-top: 0.25rem;
        }

        .form-success {
          min-height: 330px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 2rem;
        }

        .form-success h3 {
          font-family: var(--font-display);
          font-size: 2rem;
          color: var(--accent);
          margin: 0 0 1rem 0;
        }

        .form-success p {
          color: var(--text-secondary);
          font-size: 1.05rem;
          margin: 0;
        }

        @media (max-width: 900px) {
          .contact-content,
          .form-row {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 560px) {
          .contact-info,
          .contact-form-wrapper {
            padding: 1.25rem;
            border-radius: 16px;
          }

          .contact-action,
          .form-submit {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .contact-action,
          .form-submit,
          .form-field input,
          .form-field textarea {
            transition: none;
          }

          .contact-action:hover,
          .form-submit:hover {
            transform: none;
          }
        }
      `}</style>
    </SectionShell>
  );
};

export default ContactSection;
