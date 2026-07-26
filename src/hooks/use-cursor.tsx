import React, { createContext, useContext, useEffect, useState } from 'react';

type CursorMode = 'default' | 'hover' | 'project' | 'click' | 'hidden';

interface CursorState {
  x: number;
  y: number;
  mode: CursorMode;
  setMode: (mode: CursorMode) => void;
}

const initialState: CursorState = {
  x: 0,
  y: 0,
  mode: 'default',
  setMode: () => null,
};

const CursorContext = createContext<CursorState>(initialState);

export const CursorProvider = ({ children }: { children: React.ReactNode }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [mode, setMode] = useState<CursorMode>('default');
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouch(window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
    };
    
    checkTouch();
    window.addEventListener('resize', checkTouch);

    if (isTouch) {
      setMode('hidden');
      return () => window.removeEventListener('resize', checkTouch);
    }

    const getCursorModeFromElement = (element: Element | null) => {
      if (!element) return 'default';
      if (element.closest('a, button, .action-btn, .nav-link, .resume-btn, .magnetic-btn, .tilt-card, .project-card, .contact-card, .interactive, [data-cursor="hover"], [data-cursor="project"]')) {
        return 'hover';
      }
      return 'default';
    };

    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      const element = document.elementFromPoint(e.clientX, e.clientY) as Element | null;
      const nextMode = getCursorModeFromElement(element);
      setMode((currentMode) => (currentMode === 'click' ? currentMode : nextMode));
    };

    const onMouseLeave = () => {
      setMode('hidden');
    };

    const onMouseEnter = () => {
      setMode('default');
    };

    const onMouseDown = () => setMode('click');
    const onMouseUp = (e: MouseEvent) => {
      const element = document.elementFromPoint(e.clientX, e.clientY) as Element | null;
      const nextMode = getCursorModeFromElement(element);
      setMode(nextMode);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    document.documentElement.addEventListener('mouseenter', onMouseEnter);

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseup', onMouseUp);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.removeEventListener('mouseenter', onMouseEnter);
      window.removeEventListener('resize', checkTouch);
    };
  }, [isTouch]);

  const handleSetMode = (newMode: CursorMode) => {
    if (!isTouch) {
      setMode(newMode);
    }
  };

  return (
    <CursorContext.Provider value={{ x: position.x, y: position.y, mode, setMode: handleSetMode }}>
      {children}
    </CursorContext.Provider>
  );
};

export const useCursor = () => {
  const context = useContext(CursorContext);
  if (context === undefined) {
    throw new Error('useCursor must be used within a CursorProvider');
  }
  return context;
};
