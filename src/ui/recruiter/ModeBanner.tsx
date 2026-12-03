import { useState } from 'react';
import { useStore } from '@/state/store';
import { useChatOpen } from '@/ui/chat/chatStore';
import { bannerDismissed, chooseMode, dismissBanner, hasChosenMode } from './mode';
import './recruiter.css';

/** Polite suggestion on weak devices. Never switches without consent. */
export default function ModeBanner() {
  const quality = useStore((s) => s.quality);
  const mode = useStore((s) => s.mode);
  const chatOpen = useChatOpen();
  const [hidden, setHidden] = useState(() => bannerDismissed() || hasChosenMode());

  const show = quality === 'low' && mode === 'immersive' && !hidden && !chatOpen;

  const dismiss = () => {
    dismissBanner();
    setHidden(true);
  };

  return (
    <div role="status" className="mode-banner-region">
      {show && (
        <div className="mode-banner">
          <p>
            This device may struggle with the 3D view. Switch to recruiter mode for a faster page.
          </p>
          <div className="mode-banner__actions">
            <button
              type="button"
              className="mode-banner__primary"
              onClick={() => chooseMode('recruiter')}
            >
              Switch
            </button>
            <button type="button" className="mode-banner__secondary" onClick={dismiss}>
              Keep 3D
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
