import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useCursor } from '../../hooks/use-cursor';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const { mode } = useCursor(); // e.g. 'default', 'hover', 'project', 'click', 'hidden'
  const [isClicking, setIsClicking] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      setIsTouch(true);
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      gsap.to(dot, {
        x: mouseX,
        y: mouseY,
        duration: 0,
      });

      gsap.to(ring, {
        x: mouseX,
        y: mouseY,
        duration: 0.15,
        ease: 'power2.out'
      });
    };

    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  if (isTouch || mode === 'hidden') return null;

  return (
    <>
      <style>{`
        .custom-cursor-dot {
          position: fixed;
          top: 0;
          left: 0;
          width: 10px;
          height: 10px;
          background: var(--accent);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 9999;
          box-shadow: 0 0 0 8px rgba(34,197,94,0.08);
          transition: transform 0.12s ease-out, background-color 0.2s ease;
        }
        .custom-cursor-ring {
          position: fixed;
          top: 0;
          left: 0;
          width: 50px;
          height: 50px;
          border: 1px solid rgba(34,197,94,0.5);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 9998;
          background: radial-gradient(circle, rgba(34,197,94,0.12) 0%, transparent 60%);
          box-shadow: 0 0 30px rgba(34,197,94,0.12);
          transition: width 0.25s ease-out, height 0.25s ease-out, border-color 0.25s ease-out, background-color 0.25s ease-out, box-shadow 0.25s ease-out;
        }
        .cursor-mode-hover .custom-cursor-ring {
          width: 76px;
          height: 76px;
          border-color: rgba(34,197,94,0.85);
          background: rgba(34,197,94,0.14);
          box-shadow: 0 0 40px rgba(34,197,94,0.16);
          animation: cursorPulse 1.4s infinite alternate;
        }
        .cursor-mode-project .custom-cursor-ring {
          width: 90px;
          height: 90px;
          border-color: rgba(255,255,255,0.9);
          background: rgba(255,255,255,0.08);
          box-shadow: 0 0 40px rgba(255,255,255,0.12);
          mix-blend-mode: overlay;
        }
        .cursor-mode-click .custom-cursor-dot {
          transform: translate(-50%, -50%) scale(1.75);
          background: rgba(34,197,94,1);
        }
        @keyframes cursorPulse {
          from { transform: translate(-50%, -50%) scale(1); }
          to { transform: translate(-50%, -50%) scale(1.08); }
        }
      `}</style>
      <div 
        ref={ringRef} 
        className={`custom-cursor-ring cursor-mode-${mode}`} 
      />
      <div 
        ref={dotRef} 
        className={`custom-cursor-dot ${isClicking ? 'cursor-mode-click' : ''}`} 
      />
    </>
  );
};
