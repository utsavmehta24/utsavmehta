import { useEffect, useId, useRef, useState } from 'react';
import { PERSON } from '@/data/profile';
import { useStore, type Mode } from '@/state/store';
import { chooseMode } from '@/ui/recruiter/mode';
import { openChat } from '@/ui/chat/chatStore';

interface HeaderActionsProps {
  mode: Mode;
  resumeHref: string;
  itemClassName: string;
  onAction?: () => void;
}

function HeaderActions({ mode, resumeHref, itemClassName, onAction }: HeaderActionsProps) {
  return (
    <>
      <button
        type="button"
        className={itemClassName}
        aria-haspopup="dialog"
        onClick={() => {
          onAction?.();
          openChat();
        }}
      >
        Ask my AI
      </button>
      <button
        type="button"
        className={itemClassName}
        aria-pressed={mode === 'recruiter'}
        onClick={() => {
          onAction?.();
          chooseMode(mode === 'recruiter' ? 'immersive' : 'recruiter');
        }}
      >
        {mode === 'recruiter' ? 'Immersive mode' : 'Recruiter mode'}
      </button>
      <a className={itemClassName} href={resumeHref} download onClick={onAction}>
        Resume
      </a>
    </>
  );
}

export default function SiteHeader() {
  const mode = useStore((s) => s.mode);
  const resumeHref = `${import.meta.env.BASE_URL}${PERSON.resume}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (target && !panelRef.current?.contains(target) && !menuBtnRef.current?.contains(target)) {
        setMenuOpen(false);
        requestAnimationFrame(() => menuBtnRef.current?.focus());
      }
    };
    const mq = window.matchMedia('(min-width: 768px)');
    const onMediaChange = () => {
      if (mq.matches) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    mq.addEventListener('change', onMediaChange);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      mq.removeEventListener('change', onMediaChange);
    };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <a href={mode === 'recruiter' ? '#content' : '#hero'} className="wordmark">
        {PERSON.name}
      </a>
      <div className="site-header__actions">
        <HeaderActions mode={mode} resumeHref={resumeHref} itemClassName="text-action" />
      </div>
      <div className="site-header__mobile">
        <button
          ref={menuBtnRef}
          type="button"
          className="text-action site-header__menu-btn"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((o) => !o)}
        >
          Menu
        </button>
        {menuOpen && (
          <div id={menuId} ref={panelRef} className="site-header__menu-panel">
            <HeaderActions
              mode={mode}
              resumeHref={resumeHref}
              itemClassName="site-header__menu-item"
              onAction={() => setMenuOpen(false)}
            />
          </div>
        )}
      </div>
    </header>
  );
}
