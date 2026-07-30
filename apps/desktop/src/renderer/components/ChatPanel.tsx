import React, { useRef, useEffect, useState, KeyboardEvent } from 'react';
import type { Message } from '../hooks/useAgent';

interface ChatPanelProps {
  messages:  Message[];
  thinking:  boolean;
  onSend:    (text: string) => void;
  onExplain: (planId: string) => void;
}

// ── Message bubble ────────────────────────────────────────────────────────────

function MessageBubble({
  message,
  onExplain,
}: {
  message:   Message;
  onExplain: (planId: string) => void;
}) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`
        max-w-[75%] group
        ${isUser ? 'items-end' : 'items-start'}
        flex flex-col gap-1
      `}>
        {/* Role label */}
        <span className="text-[10px] text-text-faint px-1">
          {isUser ? 'You' : 'Bryan'}
        </span>

        {/* Bubble */}
        <div className={`
          px-4 py-3 rounded-2xl text-sm leading-relaxed
          ${isUser
            ? 'bg-accent/15 text-text-base rounded-br-sm'
            : message.error
              ? 'bg-danger/10 text-danger border border-danger/20 rounded-bl-sm'
              : 'bg-bg-panel border border-border text-text-base rounded-bl-sm'
          }
        `}>
          {/* Render basic markdown-like bold */}
          <MessageContent content={message.content} />
        </div>

        {/* Explain button — only on assistant messages with a planId */}
        {!isUser && message.planId && (
          <button
            onClick={() => onExplain(message.planId!)}
            className="
              text-[10px] text-text-faint px-1
              hover:text-accent transition-colors duration-100
              opacity-0 group-hover:opacity-100
            "
          >
            Why did you do that? →
          </button>
        )}

        {/* Timestamp */}
        <span className="text-[10px] text-text-faint px-1 opacity-0 group-hover:opacity-100">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}

function MessageContent({ content }: { content: string }) {
  // Render **bold** and `code` inline
  const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-semibold text-accent">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code key={i} className="
              font-mono text-[0.8em] px-1.5 py-0.5 rounded
              bg-bg-base text-accent/80
            ">
              {part.slice(1, -1)}
            </code>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

// ── Thinking indicator ────────────────────────────────────────────────────────

function ThinkingIndicator() {
  return (
    <div className="flex justify-start mb-4">
      <div className="flex flex-col gap-1 items-start">
        <span className="text-[10px] text-text-faint px-1">Bryan</span>
        <div className="
          px-4 py-3 rounded-2xl rounded-bl-sm
          bg-bg-panel border border-border
        ">
          <span className="text-text-muted text-sm cursor-blink" />
        </div>
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 select-none">
      <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
        <span className="text-2xl">🐾</span>
      </div>
      <p className="text-text-base font-medium">How can I help?</p>
      <p className="text-text-muted text-sm text-center max-w-xs">
        Type a message or describe a workflow. I'll remember context across sessions.
      </p>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-2 justify-center mt-2 max-w-sm">
        {[
          'Open work mode',
          'What did I work on yesterday?',
          'Start the dev server',
          'Restore my workspace',
        ].map((s) => (
          <span key={s} className="
            px-3 py-1.5 rounded-full text-xs
            bg-bg-panel border border-border text-text-muted
            cursor-default
          ">
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Input bar ─────────────────────────────────────────────────────────────────

function InputBar({
  onSend,
  thinking,
}: {
  onSend:   (text: string) => void;
  thinking: boolean;
}) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  function submit() {
    const trimmed = value.trim();
    if (!trimmed || thinking) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div className="px-4 pb-4 pt-2">
      {/* The hero input — violet glow on focus */}
      <div className={`
        no-drag flex items-end gap-3
        bg-bg-panel border border-border rounded-2xl
        px-4 py-3
        transition-all duration-150
        focus-glow
        ${thinking ? 'opacity-60' : ''}
      `}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={thinking}
          placeholder={thinking ? 'Bryan is thinking…' : 'Message Bryan…'}
          rows={1}
          className="
            flex-1 bg-transparent resize-none outline-none
            text-sm text-text-base placeholder:text-text-faint
            font-sans leading-relaxed
            max-h-40
          "
        />

        <button
          onClick={submit}
          disabled={!value.trim() || thinking}
          className={`
            flex-shrink-0
            w-8 h-8 rounded-xl flex items-center justify-center
            transition-all duration-150
            ${value.trim() && !thinking
              ? 'bg-accent text-bg-base hover:bg-accent-dim'
              : 'bg-bg-hover text-text-faint cursor-not-allowed'
            }
          `}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5"
              strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <p className="text-center text-[10px] text-text-faint mt-2">
        Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}

// ── Main ChatPanel export ─────────────────────────────────────────────────────

export function ChatPanel({ messages, thinking, onSend, onExplain }: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      {/* Message list */}
      <div className="flex-1 overflow-y-auto px-6 pt-6">
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} onExplain={onExplain} />
            ))}
            {thinking && <ThinkingIndicator />}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input */}
      <InputBar onSend={onSend} thinking={thinking} />
    </div>
  );
}
