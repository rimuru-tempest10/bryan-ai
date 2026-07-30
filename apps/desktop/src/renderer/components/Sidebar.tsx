import React from 'react';
import type { Mode } from '../hooks/useMode';

interface SidebarProps {
  modes:       Mode[];
  activeMode:  Mode;
  onSwitch:    (modeId: string) => void;
}

export function Sidebar({ modes, activeMode, onSwitch }: SidebarProps) {
  return (
    <aside className="
      flex flex-col
      w-[200px] min-w-[200px]
      bg-bg-panel border-r border-border
      select-none
    ">
      {/* Logo / wordmark */}
      <div className="draggable flex items-center gap-2 px-4 py-5 border-b border-border">
        <span className="text-accent text-lg font-semibold tracking-tight no-drag">
          Bryan AI
        </span>
      </div>

      {/* Modes */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        <p className="px-2 mb-2 text-[10px] font-semibold uppercase tracking-widest text-text-faint">
          Modes
        </p>
        {modes.map((mode) => {
          const isActive = mode.id === activeMode.id;
          return (
            <button
              key={mode.id}
              onClick={() => onSwitch(mode.id)}
              className={`
                no-drag w-full flex items-center gap-2.5
                px-3 py-2 rounded-md text-sm font-medium
                transition-colors duration-100
                ${isActive
                  ? 'bg-accent/10 text-accent'
                  : 'text-text-muted hover:bg-bg-hover hover:text-text-base'
                }
              `}
            >
              <span className="text-base leading-none">{mode.icon}</span>
              <span>{mode.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-accent" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border">
        <p className="text-[10px] text-text-faint">Phase 1 · Local</p>
      </div>
    </aside>
  );
}
