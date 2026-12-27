'use strict';

const { ipcMain, app, screen } = require('electron');
const { IPC } = require('../../shared/constants');
const { getWin } = require('../window');

const COMPACT_WIDTH  = 440;
const COMPACT_HEIGHT = 520;

/** Window state before compact mode; null while the window is in normal mode. */
let _normalState = null;

/** Leaves the maximized state and waits for the window manager to apply it. */
function _unmaximize(win) {
  if (!win.isMaximized()) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, 500); // some window managers never emit the event
    win.once('unmaximize', () => { clearTimeout(timer); resolve(); });
    win.unmaximize();
  });
}

/** Shrinks the window to its top-right corner, or restores the previous size and position. */
async function _setCompact(win, compact) {
  if (compact === !!_normalState) return;

  if (compact) {
    const state = { bounds: win.getNormalBounds(), maximized: win.isMaximized() };
    const area  = screen.getDisplayMatching(win.getBounds()).workArea;
    _normalState = state;
    await _unmaximize(win);
    const width  = Math.min(COMPACT_WIDTH, area.width);
    const height = Math.min(COMPACT_HEIGHT, area.height);
    const right  = state.maximized ? area.x + area.width : state.bounds.x + state.bounds.width;
    const top    = state.maximized ? area.y : state.bounds.y;
    win.setBounds({
      x: Math.max(area.x, Math.min(right - width, area.x + area.width - width)),
      y: Math.max(area.y, Math.min(top, area.y + area.height - height)),
      width,
      height,
    });
    return;
  }

  const state = _normalState;
  _normalState = null;
  await _unmaximize(win);
  win.setBounds(state.bounds);
  if (state.maximized) win.maximize();
}

function registerWindowHandlers() {
  ipcMain.handle(IPC.WINDOW_MINIMIZE, () => {
    getWin()?.minimize();
  });

  ipcMain.handle(IPC.WINDOW_MAXIMIZE_TOGGLE, () => {
    const win = getWin();
    if (!win) return;
    win.isMaximized() ? win.unmaximize() : win.maximize();
  });

  ipcMain.handle(IPC.WINDOW_SET_COMPACT, async (_event, compact) => {
    const win = getWin();
    if (!win) return { ok: false, error: 'Window not available' };
    try {
      await _setCompact(win, !!compact);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle(IPC.WINDOW_CLOSE, () => {
    getWin()?.hide();
  });

  ipcMain.handle(IPC.WINDOW_QUIT, () => {
    app.quit();
  });
}

module.exports = { registerWindowHandlers };
