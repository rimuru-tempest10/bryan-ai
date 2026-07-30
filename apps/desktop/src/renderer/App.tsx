import React from 'react';
import { Sidebar }             from './components/Sidebar';
import { ChatPanel }           from './components/ChatPanel';
import { StatusBar }           from './components/StatusBar';
import { ConfirmationDialog }  from './components/ConfirmationDialog';
import { useAgent }            from './hooks/useAgent';
import { useMode }             from './hooks/useMode';

/**
 * App
 *
 * Root layout: draggable title bar + three-column shell.
 *
 * Layout:
 *   ┌─────────────────────────────────────┐  ← draggable title bar
 *   │ [Sidebar 200px] │ [Chat flex-1]     │
 *   │                 │                   │
 *   │                 │                   │
 *   ├─────────────────────────────────────┤
 *   │ StatusBar                           │
 *   └─────────────────────────────────────┘
 *
 * ConfirmationDialog overlays everything via a fixed portal.
 *
 * See: 05-AI-Agent.md, 06-System-Architecture.md §2 (Presentation layer)
 */
export default function App() {
  const { messages, thinking, send, explain, clear } = useAgent();
  const { activeMode, switchMode, modes }            = useMode();

  return (
    <div className="flex flex-col h-screen bg-bg-base overflow-hidden">

      {/* Title bar — draggable on macOS/frameless; holds window chrome area */}
      <div className="draggable h-8 bg-bg-base flex-shrink-0 flex items-center px-4">
        <div className="no-drag flex items-center gap-2 ml-auto">
          <button
            onClick={clear}
            title="Clear conversation"
            className="
              text-[10px] text-text-faint hover:text-text-muted
              transition-colors px-2 py-0.5 rounded
            "
          >
            Clear
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 min-h-0">
        <Sidebar
          modes={modes}
          activeMode={activeMode}
          onSwitch={switchMode}
        />

        <ChatPanel
          messages={messages}
          thinking={thinking}
          onSend={send}
          onExplain={explain}
        />
      </div>

      {/* Status bar */}
      <StatusBar activeMode={activeMode.label} />

      {/* Confirmation dialog — renders on top of everything when needed */}
      <ConfirmationDialog />
    </div>
  );
}
