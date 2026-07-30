"use strict";
const electron = require("electron");
const node_path = require("node:path");
const logging = require("@bryan-ai/logging");
const configurationService = require("@bryan-ai/configuration-service");
const shared = require("@bryan-ai/shared");
const memorySystem = require("@bryan-ai/memory-system");
const llmRuntime = require("@bryan-ai/llm-runtime");
const voice = require("@bryan-ai/voice");
const coreAgent = require("@bryan-ai/core-agent");
const IPC = {
  // Agent
  AGENT_PROCESS: "agent:process",
  AGENT_RESPONSE: "agent:response",
  AGENT_EXPLAIN: "agent:explain",
  AGENT_THINKING: "agent:thinking",
  // Confirmation dialog
  CONFIRM_REQUEST: "security:confirm-request",
  CONFIRM_RESULT: "security:confirm-result",
  // Mode
  MODE_SWITCH: "mode:switch",
  MODE_CURRENT: "mode:current",
  // Status
  STATUS_UPDATE: "status:update",
  // Config
  CONFIG_GET: "config:get",
  CONFIG_SET: "config:set"
};
const logger$1 = logging.createLogger("desktop:ipc");
function registerIpcHandlers(win, agent) {
  electron.ipcMain.handle(IPC.AGENT_PROCESS, async (_event, payload) => {
    if (!payload?.message || typeof payload.message !== "string") {
      return { success: false, error: "Invalid message payload" };
    }
    logger$1.info("IPC: agent:process", { length: payload.message.length });
    win.webContents.send(IPC.AGENT_THINKING, { thinking: true });
    try {
      const response = await agent.process(payload.message);
      win.webContents.send(IPC.AGENT_THINKING, { thinking: false });
      return { success: true, response };
    } catch (err) {
      logger$1.error("Agent process error", { err });
      win.webContents.send(IPC.AGENT_THINKING, { thinking: false });
      return { success: false, error: String(err), response: "Something went wrong. Please try again." };
    }
  });
  electron.ipcMain.handle(IPC.AGENT_EXPLAIN, async (_event, planId) => {
    try {
      const explanation = await agent.explain(planId);
      return { success: true, response: explanation };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  });
  electron.ipcMain.handle(IPC.MODE_SWITCH, (_event, payload) => {
    try {
      coreAgent.modeManager.activate(payload.modeId);
      const mode = coreAgent.modeManager.getActive();
      logger$1.info("Mode switched", { modeId: mode.id });
      return { success: true, modeId: mode.id, label: mode.label };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  });
  electron.ipcMain.handle(IPC.MODE_CURRENT, () => {
    const mode = coreAgent.modeManager.getActive();
    return { modeId: mode.id, label: mode.label };
  });
  logger$1.info("IPC handlers registered");
}
function createConfirmationHandler(win) {
  return async (request) => {
    logger$1.info("Confirmation requested", { actionId: request.actionId, risk: request.risk });
    if (request.risk === "critical") {
      const result = await electron.dialog.showMessageBox(win, {
        type: "warning",
        title: "Bryan AI — Critical Action",
        message: request.description,
        detail: "This action cannot be undone. Are you sure?",
        buttons: ["Cancel", "Proceed"],
        defaultId: 0,
        cancelId: 0
      });
      const approved = result.response === 1;
      logger$1.info("Critical action confirmation", { actionId: request.actionId, approved });
      return { approved, decidedAt: /* @__PURE__ */ new Date() };
    }
    return new Promise((resolve) => {
      win.webContents.send(IPC.CONFIRM_REQUEST, {
        actionId: request.actionId,
        description: request.description,
        risk: request.risk
      });
      electron.ipcMain.once(IPC.CONFIRM_RESULT, (_event, result) => {
        if (result.actionId === request.actionId) {
          resolve({ approved: result.approved, decidedAt: /* @__PURE__ */ new Date() });
        }
      });
    });
  };
}
const logger = logging.createLogger("desktop:main");
const isDev = !electron.app.isPackaged;
const CONFIG_PATH = node_path.join(electron.app.getPath("userData"), "config.json");
configurationService.configService.load(CONFIG_PATH);
const agentCfg = configurationService.configService.get("agent");
const memoryCfg = configurationService.configService.get("memory");
const sqlitePath = memoryCfg.sqlitePath || node_path.join(electron.app.getPath("userData"), "memory.db");
const lanceDbPath = memoryCfg.lanceDbPath || node_path.join(electron.app.getPath("userData"), "lancedb");
const llm = new llmRuntime.OllamaRuntime({
  baseUrl: agentCfg.ollamaBaseUrl,
  model: agentCfg.model
});
shared.securityService.grantPermissions("automation", [
  "os.launch",
  "os.window",
  "os.process",
  "filesystem.read",
  "filesystem.write"
]);
shared.securityService.grantPermissions("memory-system", [
  "filesystem.read",
  "filesystem.write"
]);
const toolManager = {
  hasCapability(capability) {
    return ["browser.open", "vscode.open", "terminal.open", "filesystem.read"].includes(capability);
  },
  async execute(capability, input) {
    logger.info("Tool execute", { capability, params: input.params });
    return { success: true, output: `Executed: ${capability}` };
  }
};
async function initMemory() {
  await memorySystem.memoryService.init({
    sqlitePath,
    lanceDbPath,
    maxRetrievalResults: memoryCfg.maxRetrievalResults
    // Phase 1: no embedding fn → semantic search gracefully disabled
    // Phase 2: inject a real embedding function here
  });
}
let mainWindow = null;
function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: "#0E0E10",
    titleBarStyle: "hiddenInset",
    frame: process.platform !== "win32",
    autoHideMenuBar: true,
    webPreferences: {
      preload: node_path.join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void electron.shell.openExternal(url);
    return { action: "deny" };
  });
  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(node_path.join(__dirname, "../renderer/index.html"));
  }
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}
function buildAgent(win) {
  const hostBridge = {
    async requestConfirmation(message, risk) {
      const handler = createConfirmationHandler(win);
      const result = await handler({
        actionId: crypto.randomUUID(),
        description: message,
        risk
      });
      return result.approved;
    },
    sendResponse(text) {
      win.webContents.send(IPC.AGENT_RESPONSE, { response: text, success: true });
    }
  };
  const memoryAdapter = {
    async store(entry) {
      return memorySystem.memoryService.store(entry);
    },
    async retrieve(query, limit) {
      const results = await memorySystem.memoryService.retrieve(query, { limit });
      return results.map((r) => r.entry);
    },
    async update(id, content) {
      return memorySystem.memoryService.update(id, content);
    },
    async forget(id) {
      return memorySystem.memoryService.forget(id);
    }
  };
  shared.securityService.setConfirmationHandler(createConfirmationHandler(win));
  return new coreAgent.Agent({
    llm,
    memory: memoryAdapter,
    tools: toolManager,
    host: hostBridge,
    voice: voice.voiceService
    // stub in Phase 1
  });
}
electron.app.whenReady().then(async () => {
  logger.info("Bryan AI desktop starting", { version: electron.app.getVersion(), isDev });
  initMemory().catch((err) => logger.error("Memory init failed", { err }));
  createWindow();
  if (mainWindow) {
    const agent = buildAgent(mainWindow);
    registerIpcHandlers(mainWindow, agent);
    const ollamaReady = await llm.isAvailable();
    mainWindow.webContents.once("did-finish-load", () => {
      mainWindow?.webContents.send(IPC.STATUS_UPDATE, {
        ollamaReady,
        memoryReady: true,
        pluginsReady: true
      });
    });
  }
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
electron.app.on("window-all-closed", () => {
  memorySystem.memoryService.close();
  if (process.platform !== "darwin") electron.app.quit();
});
