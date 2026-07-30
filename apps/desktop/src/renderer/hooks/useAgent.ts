import { useState, useEffect, useCallback } from 'react';

export interface Message {
  id:        string;
  role:      'user' | 'assistant';
  content:   string;
  timestamp: Date;
  planId?:   string;
  error?:    boolean;
}

export function useAgent() {
  const [messages,  setMessages]  = useState<Message[]>([]);
  const [thinking,  setThinking]  = useState(false);

  // Listen for "thinking" state changes from the main process
  useEffect(() => {
    const unsub = window.bryan.onThinking(({ thinking }) => setThinking(thinking));
    return unsub;
  }, []);

  const send = useCallback(async (text: string) => {
    if (!text.trim() || thinking) return;

    const userMsg: Message = {
      id:        crypto.randomUUID(),
      role:      'user',
      content:   text.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    const result = await window.bryan.process(text.trim()) as {
      success:  boolean;
      response: string;
      planId?:  string;
      error?:   string;
    };

    const assistantMsg: Message = {
      id:        crypto.randomUUID(),
      role:      'assistant',
      content:   result.response ?? result.error ?? 'No response.',
      timestamp: new Date(),
      planId:    result.planId,
      error:     !result.success,
    };
    setMessages((prev) => [...prev, assistantMsg]);
  }, [thinking]);

  const explain = useCallback(async (planId: string) => {
    const result = await window.bryan.explain(planId) as {
      success: boolean;
      response: string;
    };
    if (result.success) {
      const explainMsg: Message = {
        id:        crypto.randomUUID(),
        role:      'assistant',
        content:   `**Explanation:** ${result.response}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, explainMsg]);
    }
  }, []);

  const clear = useCallback(() => setMessages([]), []);

  return { messages, thinking, send, explain, clear };
}
