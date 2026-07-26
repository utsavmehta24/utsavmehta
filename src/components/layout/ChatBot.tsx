import React, { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { PERSONAL_INFO, QUICK_STATS, SKILL_CATEGORIES, PROJECTS } from '@/data/portfolio-data';

interface ChatBotProps {
  isOpen: boolean;
  onClose: () => void;
}

type ChatMessage = {
  from: 'user' | 'bot';
  text: string;
};

const initialMessages: ChatMessage[] = [
  {
    from: 'bot',
    text: 'Hi! I am your portfolio assistant. I answer from the portfolio content available on this site — ask me about projects, skills, experience, contact details, or resume download.',
  },
];

const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hasKeyword = (text: string, keywords: string[]) =>
  keywords.some(keyword => normalizeText(text).includes(normalizeText(keyword)));

const projectOverview = () => {
  const featured = PROJECTS.filter(project => project.featured).slice(0, 5);
  const bullets = featured.map(project => `• ${project.title}: ${project.subtitle}`).join('\n');
  return `The Projects section covers a range of real systems. ${bullets}. These include data engineering pipelines, ML platforms, AI legal analysis, DevSecOps automation, and a hackathon-winning full-stack marketplace.`;
};

const skillOverview = () => {
  const categories = SKILL_CATEGORIES.map(category => `${category.title} (${category.skills.slice(0, 3).map(skill => skill.name).join(', ')})`).join('; ');
  return `The Skills section is organized into categories such as ${SKILL_CATEGORIES.map(c => c.title).join(', ')}. For example, it highlights ${categories}. This gives a clear sense of the technology areas Utsav works in and the specific tools he uses.`;
};

const scoreOverview = () => {
  const cgpa = PERSONAL_INFO.cgpa;
  const quickStats = QUICK_STATS.map(stat => `${stat.label} is ${stat.value}`).join(', ');
  return `Utsav's academic score is ${cgpa}. Additional highlighted achievements include ${quickStats}. These details are pulled directly from his portfolio summary and quick stats section.`;
};

const contactOverview = () =>
  `You can contact Utsav by email at ${PERSONAL_INFO.email} or through LinkedIn at ${PERSONAL_INFO.linkedin}. His portfolio also includes a Contact section with social links and a ready-to-use message form.`;

const resumeOverview = () =>
  `The resume is published as ${PERSONAL_INFO.resumePdfUrl}. You can download it from the resume link in the header or the dedicated resume area of the page.`;

const fallbackResponse = () =>
  `I don't have a live internet connection from within this assistant widget, so I answer from the portfolio content available on this site. Ask me about the author's projects, skills, experience, contact details, or resume, and I will reply with the information visible in the portfolio. For example, you can ask 'What are his scores?', 'Tell me about the latest project', or 'How do I contact him?'.`;

const findResponse = (text: string) => {
  const normalized = normalizeText(text);

  if (hasKeyword(normalized, ['score', 'scores', 'cgpa', 'percentile', 'grade'])) {
    return scoreOverview();
  }

  if (hasKeyword(normalized, ['skill', 'skills', 'expertise', 'technologies'])) {
    return skillOverview();
  }

  if (hasKeyword(normalized, ['project', 'projects', 'portfolio', 'work'])) {
    return projectOverview();
  }

  if (hasKeyword(normalized, ['experience', 'career', 'background', 'work experience'])) {
    return `The Experience section highlights hands-on engineering roles and project-based learning. It frames the portfolio owner as a final-year AI & Data Science student with practical experience in building resilient data pipelines, automated cloud workflows, and ML-backed applications.`;
  }

  if (hasKeyword(normalized, ['contact', 'email', 'reach', 'hire', 'conact'])) {
    return contactOverview();
  }

  if (hasKeyword(normalized, ['resume', 'cv', 'download'])) {
    return resumeOverview();
  }

  if (hasKeyword(normalized, ['theme', 'dark', 'light', 'mode'])) {
    return 'Use the theme toggle in the navbar to switch between light, dark, and system display modes. The portfolio is designed to adapt smoothly across these preferences.';
  }

  if (hasKeyword(normalized, ['help', 'what can you do', 'chat', 'assistant'])) {
    return `I am a portfolio assistant built to answer questions about this site. I can tell you about the projects, skills, experience, contact options, or how to download the resume. Just type a question and I'll do my best using the content here.`;
  }

  return fallbackResponse();
};

export const ChatBot: React.FC<ChatBotProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const submitMessage = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMessage: ChatMessage = { from: 'user', text: trimmed };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    const reply = findResponse(trimmed);
    setTimeout(() => {
      setMessages(prev => [...prev, { from: 'bot', text: reply }]);
    }, 250);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="chatbot-shell">
      <div className="chatbot-panel">
        <div className="chatbot-header">
          <div>
            <strong>Portfolio Assistant</strong>
            <p>Ask me about this site or the work inside.</p>
          </div>
          <button className="chat-close" onClick={onClose} aria-label="Close chat">
            <X size={18} />
          </button>
        </div>

        <div className="chatbot-messages">
          {messages.map((message, index) => (
            <div key={index} className={`chat-message ${message.from}`}>
              <span>{message.text}</span>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form className="chatbot-input-form" onSubmit={submitMessage}>
          <input
            aria-label="Type a message"
            placeholder="Ask about projects, skills, experience, contact..."
            value={input}
            onChange={event => setInput(event.target.value)}
          />
          <button type="submit" aria-label="Send message">
            <Send size={16} />
          </button>
        </form>
      </div>

      <style>{`
        .chatbot-shell {
          position: fixed;
          right: 1.5rem;
          bottom: 1.5rem;
          width: min(360px, calc(100vw - 2rem));
          z-index: 1200;
          font-family: var(--font-body);
        }

        .chatbot-panel {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: rgba(var(--bg-card-rgb, 22, 22, 22), 0.95);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px;
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          backdrop-filter: blur(18px);
        }

        .chatbot-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          gap: 1rem;
        }

        .chatbot-header strong {
          display: block;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .chatbot-header p {
          margin: 0.25rem 0 0;
          font-size: 0.78rem;
          color: var(--text-secondary);
        }

        .chat-close {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 0.35rem;
        }

        .chatbot-messages {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          max-height: 320px;
          overflow-y: auto;
          padding: 1rem 1.25rem 0;
        }

        .chat-message {
          display: inline-flex;
          max-width: 100%;
          padding: 0.85rem 1rem;
          border-radius: 18px;
          line-height: 1.4;
          font-size: 0.9rem;
        }

        .chat-message.user {
          align-self: flex-end;
          background: rgba(56, 189, 248, 0.15);
          color: var(--text-primary);
        }

        .chat-message.bot {
          align-self: flex-start;
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-secondary);
        }

        .chatbot-input-form {
          display: flex;
          gap: 0.75rem;
          padding: 0.75rem 1rem 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.02);
        }

        .chatbot-input-form input {
          flex: 1;
          min-width: 0;
          padding: 0.85rem 1rem;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.04);
          color: var(--text-primary);
          outline: none;
          font-size: 0.92rem;
        }

        .chatbot-input-form input::placeholder {
          color: var(--text-secondary);
        }

        .chatbot-input-form button {
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: none;
          background: var(--accent);
          color: #fff;
          cursor: pointer;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
        }
      `}</style>
    </div>
  );
};
