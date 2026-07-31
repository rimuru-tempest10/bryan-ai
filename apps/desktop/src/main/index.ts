/**
 * apps/desktop — Main process entry point.
 *
 * This file is the host application. Its job:
 * 1. Load configuration.
 * 2. Initialise all Bryan AI services (dependency injection).
 * 3. Create the BrowserWindow.
 * 4. Register IPC handlers.
 *
 * See: 06-System-Architecture.md §3 (apps/desktop as the DI host)
 *      ADR-001 (Electron), ADR-005 (Interface-first design)
 */

import { app, BrowserWindow, shell } from 'electron';
import { join }  from 'node:path';
import { createLogger }          from '@bryan-ai/logging';
import { configService }         from '@bryan-ai/configuration-service';
import { securityService }       from '@bryan-ai/shared';
import { memoryService }         from '@bryan-ai/memory-system';
import { OllamaRuntime }         from '@bryan-ai/llm-runtime';
import { voiceService }          from '@bryan-ai/voice';
import { visionService }         from '@bryan-ai/vision';
import { Agent }                 from '@bryan-ai/core-agent';
import type {
  IMemoryService,
  IToolManager,
  IHostBridge,
  ToolInput,
  ToolResult,
} from '@bryan-ai/core-agent';
import { registerIpcHandlers, createConfirmationHandler } from './ipc/handlers.js';
import { IPC } from './ipc/types.js';

const logger = createLogger('desktop:main');
const isDev  = !app.isPackaged;

// ── 1. Configuration ──────────────────────────────────────────────────────────

const CONFIG_PATH = join(app.getPath('userData'), 'config.json');
configService.load(CONFIG_PATH);

const agentCfg  = configService.get('agent');
const memoryCfg = configService.get('memory');

// Resolve paths relative to userData if not set
const sqlitePath = memoryCfg.sqlitePath  || join(app.getPath('userData'), 'memory.db');
const lanceDbPath = memoryCfg.lanceDbPath || join(app.getPath('userData'), 'lancedb');

// ── 2. LLM Runtime ───────────────────────────────────────────────────────────

const llm = new OllamaRuntime({
  baseUrl: agentCfg.ollamaBaseUrl,
  model:   agentCfg.model,
});

// ── 3. Security setup ─────────────────────────────────────────────────────────

// Grant first-party permissions (plugins grant their own on install)
securityService.grantPermissions('automation', [
  'os.launch', 'os.window', 'os.process',
  'filesystem.read', 'filesystem.write',
]);
securityService.grantPermissions('memory-system', [
  'filesystem.read', 'filesystem.write',
]);

// ── 4. Tool Manager (Phase 1 — first-party tools only) ───────────────────────

/**
 * Phase 1 ToolManager stub.
 * Returns a minimal set of first-party capabilities.
 * Phase 2: replaced by PluginsSystem.execute() with the full registry.
 */
const toolManager: IToolManager = {
  hasCapability(capability: string): boolean {
    return ['browser.open', 'vscode.open', 'terminal.open', 'filesystem.read'].includes(capability);
  },
  async execute(capability: string, input: ToolInput): Promise<ToolResult> {
    logger.info('Tool execute', { capability, params: input.params });
    // Phase 1: log + no-op. Real implementations come with Automation package wiring.
    return { success: true, output: `Executed: ${capability}` };
  },
};

// ── 5. Memory service ─────────────────────────────────────────────────────────

async function initMemory(): Promise<void> {
  await memoryService.init({
    sqlitePath,
    lanceDbPath,
    maxRetrievalResults: memoryCfg.maxRetrievalResults,
    // Phase 1: no embedding fn → semantic search gracefully disabled
    // Phase 2: inject a real embedding function here
  });
}

// ── 6. BrowserWindow ─────────────────────────────────────────────────────────

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width:           1200,
    height:          800,
    minWidth:        800,
    minHeight:       600,
    backgroundColor: '#0E0E10',
    titleBarStyle:   'hiddenInset',
    frame:           process.platform !== 'win32',
    autoHideMenuBar: true,
    webPreferences: {
      preload:           join(__dirname, '../preload/index.js'),
      contextIsolation:  true,
      nodeIntegration:   false,
      sandbox:           false,
    },
  });

  // Open external links in the system browser, not inside Electron
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: 'deny' };
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => { mainWindow = null; });
}

// ── 7. Agent assembly (dependency injection) ──────────────────────────────────

function buildAgent(win: BrowserWindow): Agent {
  // IHostBridge — connects the Agent's output and confirmation flow to the UI
  const hostBridge: IHostBridge = {
    async requestConfirmation(message: string, risk: string): Promise<boolean> {
      const handler = createConfirmationHandler(win);
      const result = await handler({
        actionId:    crypto.randomUUID(),
        description: message,
        risk,
      });
      return result.approved;
    },
    sendResponse(text: string): void {
      win.webContents.send(IPC.AGENT_RESPONSE, { response: text, success: true });
    },
  };

  // IMemoryService adapter — wraps MemoryService to match the interface
  const memoryAdapter: IMemoryService = {
    async store(entry) {
      return memoryService.store(entry);
    },
    async retrieve(query, limit) {
      const results = await memoryService.retrieve(query, { limit });
      return results.map((r) => r.entry);
    },
    async update(id, content) {
      return memoryService.update(id, content);
    },
    async forget(id) {
      return memoryService.forget(id);
    },
  };

  // Wire confirmation handler into the security service
  securityService.setConfirmationHandler(createConfirmationHandler(win));

  return new Agent({
    llm,
    memory: memoryAdapter,
    tools:  toolManager,
    host:   hostBridge,
    voice:  voiceService,   // stub in Phase 1
  });
}

// ── 8. App lifecycle ──────────────────────────────────────────────────────────

app.whenReady().then(async () => {
  logger.info('Bryan AI desktop starting', { version: app.getVersion(), isDev });

  // Initialise memory (async) — app is usable before this resolves
  await initMemory().catch((err) => logger.error('Memory init failed', { err }));

  createWindow();

  if (mainWindow) {
    const agent = buildAgent(mainWindow);
    registerIpcHandlers(mainWindow, agent);

    // Send initial status to renderer
    const ollamaReady = await llm.isAvailable();
    mainWindow.webContents.once('did-finish-load', () => {
      mainWindow?.webContents.send(IPC.STATUS_UPDATE, {
        ollamaReady,
        memoryReady:  true,
        pluginsReady: true,
      });
    });
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  memoryService.close();
  if (process.platform !== 'darwin') app.quit();
});
