/**
 * mode-manager
 *
 * Reads the active mode from ConfigService and applies it as a
 * configuration lens on the Planner and Tool Manager.
 *
 * Architecture constraint (06-System-Architecture.md §3c, 11-Modes.md):
 * - Modes are configurations — not separate code paths.
 * - Switching modes never changes safety or confirmation behaviour.
 * - The AI Agent remains identical regardless of the active mode.
 */

import type { BuiltInModeId } from '@bryan-ai/shared';

export interface ModeProfile {
  id: string;
  label: string;
  /** Plugin capabilities that are prioritised in this mode. */
  prioritisedCapabilities: string[];
  /** Memory types surfaced first during retrieval. */
  prioritisedMemoryTypes: string[];
  /** Whether the agent should be more proactive than usual. */
  behavior: 'conservative' | 'balanced' | 'proactive';
}

const BUILTIN_MODES: Record<BuiltInModeId, ModeProfile> = {
  work: {
    id: 'work', label: 'Work',
    prioritisedCapabilities: ['vscode.open', 'browser.open', 'docker.start', 'terminal.open'],
    prioritisedMemoryTypes: ['project', 'procedural', 'session'],
    behavior: 'balanced',
  },
  coding: {
    id: 'coding', label: 'Coding',
    prioritisedCapabilities: ['vscode.open', 'terminal.open', 'git.status', 'docker.start'],
    prioritisedMemoryTypes: ['project', 'procedural', 'episodic'],
    behavior: 'proactive',
  },
  research: {
    id: 'research', label: 'Research',
    prioritisedCapabilities: ['browser.open', 'filesystem.read'],
    prioritisedMemoryTypes: ['semantic', 'episodic', 'preference'],
    behavior: 'balanced',
  },
  focus: {
    id: 'focus', label: 'Focus',
    prioritisedCapabilities: [],
    prioritisedMemoryTypes: ['project', 'session'],
    behavior: 'conservative',
  },
  meeting: {
    id: 'meeting', label: 'Meeting',
    prioritisedCapabilities: [],
    prioritisedMemoryTypes: ['episodic', 'preference'],
    behavior: 'balanced',
  },
  learning: {
    id: 'learning', label: 'Learning',
    prioritisedCapabilities: ['browser.open'],
    prioritisedMemoryTypes: ['semantic', 'preference'],
    behavior: 'balanced',
  },
};

export class ModeManager {
  private activeMode: ModeProfile = BUILTIN_MODES['work'];

  activate(modeId: string): void {
    const mode = BUILTIN_MODES[modeId as BuiltInModeId];
    if (!mode) throw new Error(`Unknown mode: "${modeId}"`);
    this.activeMode = mode;
  }

  getActive(): ModeProfile {
    return this.activeMode;
  }

  /** Reorder capabilities so mode-prioritised ones appear first. */
  applyToCapabilities(allCapabilities: string[]): string[] {
    const prioritised = this.activeMode.prioritisedCapabilities;
    const rest = allCapabilities.filter((c) => !prioritised.includes(c));
    return [...prioritised.filter((c) => allCapabilities.includes(c)), ...rest];
  }
}

export const modeManager = new ModeManager();
