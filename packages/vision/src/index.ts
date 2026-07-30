/**
 * @bryan-ai/vision
 *
 * Phase 3 — not yet implemented.
 * Defines the public interface and exports a no-op stub.
 *
 * See: 06-System-Architecture.md §3 (Vision Engine), 13-Roadmap.md Phase 3
 */

import { createLogger } from '@bryan-ai/logging';

const logger = createLogger('vision');

// ── Public interface ──────────────────────────────────────────────────────────

export interface ScreenRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface IVisionService {
  /** Capture the full screen or a region and return raw image bytes. */
  captureScreen(region?: ScreenRegion): Promise<Buffer>;
  /** Extract text from an image buffer using OCR. */
  extractText(image: Buffer): Promise<string>;
  /** Describe the content of an image (requires multimodal model — Phase 3). */
  describeImage(image: Buffer): Promise<string>;
  /** Returns true if the service is initialised and ready. */
  isReady(): boolean;
}

// ── No-op stub ────────────────────────────────────────────────────────────────

/**
 * VisionServiceStub
 *
 * Safe no-op used until Phase 3 is implemented.
 * Injected by apps/desktop so the Agent can be wired without conditionals.
 */
export class VisionServiceStub implements IVisionService {
  private readonly warn = (method: string) =>
    logger.warn(`VisionService.${method}() called but vision is not yet implemented (Phase 3).`);

  async captureScreen(_region?: ScreenRegion): Promise<Buffer> {
    this.warn('captureScreen');
    return Buffer.alloc(0);
  }

  async extractText(_image: Buffer): Promise<string> {
    this.warn('extractText');
    return '';
  }

  async describeImage(_image: Buffer): Promise<string> {
    this.warn('describeImage');
    return '';
  }

  isReady(): boolean { return false; }
}

/** Default export: stub instance. Replace with real implementation in Phase 3. */
export const visionService: IVisionService = new VisionServiceStub();
