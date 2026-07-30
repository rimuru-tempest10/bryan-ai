/**
 * @bryan-ai/voice
 *
 * Phase 2 — not yet implemented.
 * This file defines the public interface and exports a no-op stub
 * so apps/desktop can wire it safely without conditionals.
 *
 * See: 08-Voice.md, 06-System-Architecture.md §3
 */

import { eventBus } from '@bryan-ai/event-bus';
import { createLogger } from '@bryan-ai/logging';

const logger = createLogger('voice');

// ── Public interface ──────────────────────────────────────────────────────────

export type VoiceMode = 'push-to-talk' | 'wake-word' | 'manual' | 'silent';

export interface IVoiceService {
  /** Start listening for voice input. */
  listen(): Promise<void>;
  /** Stop listening. */
  stopListening(): void;
  /** Convert an audio buffer to text. */
  transcribe(audio: Buffer): Promise<string>;
  /** Speak a text string. */
  speak(text: string): Promise<void>;
  /** Stop current playback. */
  stopSpeaking(): void;
  /** Set the active voice mode. */
  setMode(mode: VoiceMode): void;
  /** Returns true if the service is initialised and ready. */
  isReady(): boolean;
}

// ── No-op stub ────────────────────────────────────────────────────────────────

/**
 * VoiceServiceStub
 *
 * Safe no-op implementation used until Phase 2 is implemented.
 * Injected by apps/desktop when voice is disabled (default in Phase 1).
 * Logs a warning on any call so we can spot accidental invocations.
 */
export class VoiceServiceStub implements IVoiceService {
  private readonly warn = (method: string) =>
    logger.warn(`VoiceService.${method}() called but voice is not yet implemented (Phase 2).`);

  async listen(): Promise<void>              { this.warn('listen'); }
  stopListening(): void                      { this.warn('stopListening'); }
  async transcribe(_audio: Buffer): Promise<string> { this.warn('transcribe'); return ''; }
  async speak(_text: string): Promise<void>  { this.warn('speak'); }
  stopSpeaking(): void                       { this.warn('stopSpeaking'); }
  setMode(_mode: VoiceMode): void            { this.warn('setMode'); }
  isReady(): boolean                         { return false; }
}

// ── Event helpers ─────────────────────────────────────────────────────────────

/**
 * Publish voice lifecycle events to the Event Bus.
 * Used by the real implementation once built in Phase 2.
 */
export const voiceEvents = {
  started:          () => eventBus.publish('Voice_Started', {}),
  stopped:          () => eventBus.publish('Voice_Stopped', {}),
  wakeWordDetected: () => eventBus.publish('Voice_WakeWordDetected', {}),
  speechRecognized: (transcript: string, confidence: number) =>
    eventBus.publish('Voice_SpeechRecognized', { transcript, confidence }),
  speechSynthesized:(text: string) =>
    eventBus.publish('Voice_SpeechSynthesized', { text }),
  playbackStarted:  () => eventBus.publish('Voice_PlaybackStarted', {}),
  playbackFinished: () => eventBus.publish('Voice_PlaybackFinished', {}),
};

/** Default export: stub instance. Replace with real implementation in Phase 2. */
export const voiceService: IVoiceService = new VoiceServiceStub();
