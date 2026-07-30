/**
 * Electron Builder config.
 * See: 03-Technology Stack & Decisions.md (Build: Electron Builder)
 */
/** @type {import('electron-builder').Configuration} */
module.exports = {
  appId:       'ai.bryan.desktop',
  productName: 'Bryan AI',
  directories: { buildResources: 'build', output: 'dist' },
  files:       ['out/**/*'],
  win: {
    target: [{ target: 'nsis', arch: ['x64'] }],
    icon:   'build/icon.ico',
  },
  nsis: {
    oneClick:         false,
    allowToChangeInstallationDirectory: true,
  },
  mac: {
    target: [{ target: 'dmg', arch: ['x64', 'arm64'] }],
    icon:   'build/icon.icns',
  },
  linux: {
    target: [{ target: 'AppImage', arch: ['x64'] }],
    icon:   'build/icon.png',
  },
};
