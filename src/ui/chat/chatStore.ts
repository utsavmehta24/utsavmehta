import { create } from 'zustand';
import { useStore } from '@/state/store';

interface ChatStore {
  open: boolean;
}

const useChatStore = create<ChatStore>()(() => ({
  open: false,
}));

/** Open the "Ask my AI" dock. */
export function openChat(): void {
  useChatStore.setState({ open: true });
}

/** Close the "Ask my AI" dock. */
export function closeChat(): void {
  useChatStore.setState({ open: false });
  // Closing the dock ends any AI focus so the page copy and scroll camera come back.
  const { setFocusNodeIds, setFocusTarget, focusNodeIds } = useStore.getState();
  if (focusNodeIds.length > 0) {
    setFocusNodeIds([]);
    setFocusTarget(null);
  }
}

/** Subscribe to whether the "Ask my AI" dock is open. */
export function useChatOpen(): boolean {
  return useChatStore((s) => s.open);
}
