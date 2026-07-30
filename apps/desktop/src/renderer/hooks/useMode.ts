import { useState, useEffect, useCallback } from 'react';

export interface Mode {
  id:    string;
  label: string;
  icon:  string;
}

export const MODES: Mode[] = [
  { id: 'work',     label: 'Work',     icon: '💼' },
  { id: 'coding',   label: 'Coding',   icon: '⌨️' },
  { id: 'research', label: 'Research', icon: '🔍' },
  { id: 'focus',    label: 'Focus',    icon: '🎯' },
  { id: 'meeting',  label: 'Meeting',  icon: '📋' },
  { id: 'learning', label: 'Learning', icon: '📚' },
];

export function useMode() {
  const [activeMode, setActiveMode] = useState<Mode>(MODES[0]);

  useEffect(() => {
    window.bryan.getCurrentMode().then((m) => {
      const found = MODES.find((mode) => mode.id === m.modeId);
      if (found) setActiveMode(found);
    });
  }, []);

  const switchMode = useCallback(async (modeId: string) => {
    const result = await window.bryan.switchMode(modeId) as {
      success: boolean;
      modeId:  string;
    };
    if (result.success) {
      const found = MODES.find((m) => m.id === result.modeId);
      if (found) setActiveMode(found);
    }
  }, []);

  return { activeMode, switchMode, modes: MODES };
}
