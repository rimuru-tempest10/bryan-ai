/// <reference types="vite/client" />

import type { BryanAPI } from '../preload/index';

declare global {
  interface Window {
    bryan: BryanAPI;
  }
}
