import { useCallback, useRef, useState } from 'react';
import { useStore } from '../state/store';
import { localMatch } from './localMatch';
import type { AskResult } from './localMatch';

export interface AskMessage {
  role: 'user' | 'assistant';
  content: string;
}

const MAX_TURNS = 6;
const MAX_QUESTION = 500;

/** Answer portfolio questions with the in-browser keyword matcher. */
export function useAsk() {
  const [messages, setMessages] = useState<AskMessage[]>([]);
  const [pending, setPending] = useState(false);
  const messagesRef = useRef<AskMessage[]>([]);

  const ask = useCallback(async (raw: string) => {
    const question = raw.trim().slice(0, MAX_QUESTION);
    if (!question) return;
    setPending(true);
    const withUser: AskMessage[] = [...messagesRef.current, { role: 'user', content: question }];
    messagesRef.current = withUser.slice(-MAX_TURNS);
    setMessages(messagesRef.current);

    const result: AskResult = localMatch(question);

    useStore.getState().setFocusNodeIds(result.focusNodeIds);
    messagesRef.current = [
      ...messagesRef.current,
      { role: 'assistant' as const, content: result.answer },
    ].slice(-MAX_TURNS);
    setMessages(messagesRef.current);
    setPending(false);
  }, []);

  return { ask, messages, pending };
}
