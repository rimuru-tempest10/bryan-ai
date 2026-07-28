#!/usr/bin/env node
/**
 * Bryan AI — Project Scaffolding Script
 *
 * Run this from inside your already-created root project folder
 * (e.g. `bryan-ai/`). It creates the modular docs/packages/apps
 * structure agreed on in 00-Project-Charter.md / ADR-002, along
 * with placeholder files where useful.
 *
 * Usage:
 *   node scaffold.js
 */

const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();

// ---- Helpers ---------------------------------------------------------

function ensureDir(relPath) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(fullPath, { recursive: true });
  console.log(`📁 ${relPath}`);
  return fullPath;
}

function ensureFile(relPath, content = "") {
  const fullPath = path.join(ROOT, relPath);
  if (fs.existsSync(fullPath)) {
    console.log(`⏭️  ${relPath} (already exists, skipped)`);
    return;
  }
  fs.writeFileSync(fullPath, content, "utf8");
  console.log(`📄 ${relPath}`);
}

function packageManifest(name, description) {
  return (
    JSON.stringify(
      {
        name: `@bryan-ai/${name}`,
        version: "0.1.0",
        private: true,
        description,
        main: "src/index.ts",
      },
      null,
      2
    ) + "\n"
  );
}

function readmeStub(title, description) {
  return `# ${title}\n\n${description}\n\n> Status: scaffolded, not yet implemented.\n`;
}

// ---- Doc folders -------------------------------------------------------

ensureDir("docs");
ensureDir("docs/adr");
ensureDir("docs/journal");

// Note: doc files themselves (00-Project-Charter.md, etc.) are not
// recreated here — copy your already-approved/drafted docs into
// docs/, docs/adr/, and docs/journal/ instead of overwriting them.

// ---- packages/ -----------------------------------------------------

const packages = [
  {
    name: "core-agent",
    description:
      "Reasoning core: intent parsing, planning, execution, explanation. No hard dependency on any host app (Electron, CLI, etc).",
    subdirs: ["src/intent", "src/planner", "src/executor", "src/explainer", "src/interfaces"],
  },
  {
    name: "memory",
    description:
      "Session, episodic, semantic, and work-environment memory. Exposes read/write interfaces consumed by core-agent.",
    subdirs: ["src"],
  },
  {
    name: "voice",
    description:
      "Optional voice interaction layer (STT/TTS). Fully removable — core-agent must work without it.",
    subdirs: ["src"],
  },
  {
    name: "vision",
    description: "Optional vision/screen-context layer. Fully removable.",
    subdirs: ["src"],
  },
  {
    name: "automation",
    description:
      "OS-level automation: environment restoration, repetitive task execution, safety/confirmation classification.",
    subdirs: ["src"],
  },
];

ensureDir("packages");

for (const pkg of packages) {
  const base = `packages/${pkg.name}`;
  ensureDir(base);
  for (const sub of pkg.subdirs) {
    ensureDir(`${base}/${sub}`);
  }
  ensureFile(`${base}/package.json`, packageManifest(pkg.name, pkg.description));
  ensureFile(`${base}/README.md`, readmeStub(pkg.name, pkg.description));
  ensureFile(`${base}/src/index.ts`, `// ${pkg.name} entry point — exports the package's public interface.\n`);
}

// ---- packages/plugins/ -------------------------------------------------

ensureDir("packages/plugins");
ensureFile(
  "packages/plugins/README.md",
  readmeStub(
    "Plugins",
    "Each plugin lives in its own folder here, with its own manifest, and is independently addable/removable. See 09-Plugins.md for the plugin contract."
  )
);

// Example plugin scaffold to illustrate the expected shape (per 09-Plugins.md)
const examplePluginDir = "packages/plugins/example-plugin";
ensureDir(`${examplePluginDir}/src`);
ensureFile(
  `${examplePluginDir}/manifest.json`,
  JSON.stringify(
    {
      name: "example-plugin",
      version: "0.1.0",
      capabilities: [],
      requiresConfirmation: [],
      entry: "src/index.ts",
    },
    null,
    2
  ) + "\n"
);
ensureFile(
  `${examplePluginDir}/src/index.ts`,
  "// Example plugin entry point. Replace or delete this folder once a real first-party plugin is started.\n"
);
ensureFile(
  `${examplePluginDir}/README.md`,
  readmeStub("Example Plugin", "Template/reference plugin — safe to delete once a real plugin replaces it.")
);

// ---- apps/ ----------------------------------------------------------

ensureDir("apps");
ensureDir("apps/desktop");
ensureDir("apps/desktop/src");
ensureFile(
  "apps/desktop/package.json",
  packageManifest("desktop", "Electron desktop shell — first consumer of the core-agent/memory/voice/vision/automation packages.")
);
ensureFile(
  "apps/desktop/README.md",
  readmeStub("Desktop App", "Electron-based desktop shell for Bryan AI. See 03-Tech-Stack.md and ADR-001.")
);

// ---- Root-level files -------------------------------------------------

ensureFile(
  ".gitignore",
  ["node_modules/", "dist/", "build/", ".env", ".DS_Store", ""].join("\n")
);

ensureFile(
  "README.md",
  [
    "# Bryan AI",
    "",
    "Modular, local-first AI Operating System Layer. Start with `docs/00-Project-Charter.md`.",
    "",
    "## Structure",
    "",
    "- `docs/` — Charter, Vision, Requirements, Tech Stack, Constitution, and per-module design docs, plus `adr/` (Decision Log) and `journal/` (Development Journal).",
    "- `packages/` — independently buildable/removable modules: `core-agent`, `memory`, `voice`, `vision`, `automation`, `plugins/`.",
    "- `apps/` — consumers of the packages above, starting with `desktop` (Electron).",
    "",
  ].join("\n")
);

console.log("\n✅ Scaffold complete.");
console.log("Next: copy your existing docs (00-Project-Charter.md, etc.) into docs/, docs/adr/, and docs/journal/ if they aren't there already.");
