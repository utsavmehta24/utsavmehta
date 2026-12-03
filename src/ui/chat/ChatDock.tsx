import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAsk } from '@/ai/useAsk';
import { useStore } from '@/state/store';
import { closeChat, useChatOpen } from './chatStore';
import './chat.css';

const MAX_LENGTH = 500;
const COUNTER_THRESHOLD = 400;

const STARTER_QUESTIONS: readonly string[] = [
  'Show me your MLOps work',
  'What did you build with data pipelines?',
  'How did RetailFlow run at zero cloud cost?',
  'Why hire Utsav for data engineering?',
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const OPEN_TRANSITION = { duration: 0.18, ease: EASE_OUT };
const REDUCED_TRANSITION = { duration: 0 };

function syncTextareaHeight(el: HTMLTextAreaElement | null): void {
  if (!el) return;
  el.style.height = 'auto';
  const style = getComputedStyle(el);
  const lineHeight = parseFloat(style.lineHeight) || 22;
  const paddingTop = parseFloat(style.paddingTop) || 0;
  const paddingBottom = parseFloat(style.paddingBottom) || 0;
  const maxHeight = Math.ceil(lineHeight * 3 + paddingTop + paddingBottom);
  const nextHeight = Math.min(el.scrollHeight, maxHeight);
  el.style.height = `${nextHeight}px`;
  el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
}

export default function ChatDock() {
  const open = useChatOpen();
  const reducedMotion = useStore((s) => s.reducedMotion);
  const focusNodeIds = useStore((s) => s.focusNodeIds);
  const { ask, messages, pending } = useAsk();

  const [draft, setDraft] = useState('');

  const headingId = useId();
  const inputId = useId();
  const counterId = useId();

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const wasPendingRef = useRef(false);

  // Move focus into the input when opened, and return focus to the opener when closed.
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      wasOpenRef.current = true;
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      inputRef.current?.focus({ preventScroll: true });
    } else if (!open && wasOpenRef.current) {
      wasOpenRef.current = false;
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    }
  }, [open]);

  // Restore focus to the input once a pending request finishes if disabling dropped focus to body.
  useEffect(() => {
    if (!open) {
      wasPendingRef.current = false;
      return;
    }
    if (wasPendingRef.current && !pending) {
      const active = document.activeElement;
      if (!active || active === document.body) {
        inputRef.current?.focus({ preventScroll: true });
      }
    }
    wasPendingRef.current = pending;
  }, [open, pending]);

  // Close on Escape while open.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing) {
        e.preventDefault();
        closeChat();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Keep textarea height synced to 1-3 rows.
  useEffect(() => {
    if (open) syncTextareaHeight(inputRef.current);
  }, [draft, open]);

  // Scroll log to the newest message or thinking indicator.
  useEffect(() => {
    if (!open || !bodyRef.current) return;
    bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [open, messages, pending]);

  const submitQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || pending) return;
    setDraft('');
    await ask(trimmed);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitQuestion(draft);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void submitQuestion(draft);
    }
  };

  const handleBackToScroll = () => {
    const { setFocusNodeIds, setFocusTarget } = useStore.getState();
    setFocusNodeIds([]);
    setFocusTarget(null);
  };

  const showCounter = draft.length > COUNTER_THRESHOLD;

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          className="chat-dock"
          role="dialog"
          aria-modal="false"
          aria-labelledby={headingId}
          data-lenis-prevent
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={reducedMotion ? REDUCED_TRANSITION : OPEN_TRANSITION}
        >
          <header className="chat-dock__header">
            <h2 id={headingId} className="chat-dock__title">
              Ask about Utsav&apos;s work
            </h2>
            <button type="button" className="chat-dock__close" onClick={closeChat}>
              Close
            </button>
          </header>

          <p className="chat-dock__intro">
            Answers come only from this portfolio. Ask about projects, skills or experience.
          </p>

          <div ref={bodyRef} className="chat-dock__body" data-lenis-prevent>
            {messages.length === 0 && (
              <div className="chat-dock__starters" role="group" aria-label="Suggested questions">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="chat-dock__starter"
                    disabled={pending}
                    onClick={() => void submitQuestion(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div
              className="chat-dock__log"
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-label="Conversation"
            >
              {messages.map((msg, idx) => {
                const isLatestAssistant =
                  msg.role === 'assistant' && idx === messages.length - 1 && !pending;
                const showFocusNote = isLatestAssistant && focusNodeIds.length > 0;
                const projectCount = focusNodeIds.length;
                const focusLabel =
                  projectCount === 1
                    ? 'Showing 1 project in the graph'
                    : `Showing ${projectCount} projects in the graph`;

                return (
                  <div
                    key={`${idx}-${msg.role}`}
                    className={`chat-dock__msg chat-dock__msg--${msg.role}`}
                  >
                    {msg.role === 'user' ? (
                      <p className="chat-dock__bubble">{msg.content}</p>
                    ) : (
                      <>
                        <p className="chat-dock__answer">{msg.content}</p>
                        {showFocusNote && (
                          <div className="chat-dock__focus">
                            <span className="chat-dock__focus-note">{focusLabel}</span>
                            <button
                              type="button"
                              className="chat-dock__back"
                              onClick={handleBackToScroll}
                            >
                              Back to scroll
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}

              {pending && <p className="chat-dock__thinking">Thinking…</p>}
            </div>
          </div>

          <form className="chat-dock__form" onSubmit={handleSubmit}>
            <label htmlFor={inputId} className="visually-hidden">
              Ask a question
            </label>
            <div className="chat-dock__composer">
              <textarea
                ref={inputRef}
                id={inputId}
                className="chat-dock__input"
                rows={1}
                maxLength={MAX_LENGTH}
                value={draft}
                disabled={pending}
                placeholder="Ask about projects, skills or experience"
                aria-describedby={showCounter ? counterId : undefined}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button type="submit" className="chat-dock__send" disabled={pending || !draft.trim()}>
                Ask
              </button>
            </div>
            {showCounter && (
              <span id={counterId} className="chat-dock__counter" aria-live="polite">
                {draft.length}/{MAX_LENGTH}
              </span>
            )}
          </form>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
