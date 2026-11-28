import { app, BrowserWindow, Tray, Menu, ipcMain, screen, nativeImage } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Store from 'electron-store';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEV_URL = process.env.VITE_DEV_SERVER_URL;
const resourcePath = app.isPackaged ? process.resourcesPath : path.join(__dirname, '..');

// Keep in sync with src/lib/layout.ts
const TOP_W = 400; // idle widget width at 100%
const TOP_H = 460; // idle widget height at 100%
const DRAWER_H = 400; // edit drawer that opens below the tree
const COLLAPSE_DELAY_MS = 1500;

const store = new Store({
  name: 'tree-deco',
  defaults: {
    windowPos: null, // top-left of the window; the top edge never moves between modes
    data: null, // renderer-owned AppData (trees, settings, activeTreeId)
  },
});

/** @type {BrowserWindow | null} */
let win = null;
/** @type {Tray | null} kept at module scope so it is not garbage-collected */
let tray = null;
let mode = 'idle';
let collapseTimer = null;

// A second launch just focuses the running one. Exit immediately (before any
// window/cache is created) so the two processes never fight over the profile dir.
if (!app.requestSingleInstanceLock()) {
  app.exit(0);
}

function isOnScreen(pos) {
  if (!pos) return false;
  return screen.getAllDisplays().some(({ workArea: a }) =>
    pos.x >= a.x - 50 && pos.y >= a.y - 50 && pos.x < a.x + a.width - 50 && pos.y < a.y + a.height - 50,
  );
}

/** Window size is fixed per mode; the tree-size setting only scales the tree inside it. */
function sizeFor(m) {
  return m === 'idle' ? { width: TOP_W, height: TOP_H } : { width: TOP_W, height: TOP_H + DRAWER_H };
}

/**
 * Resize while keeping the top-left corner fixed, so the tree stays at the
 * same spot on the monitor and the drawer simply grows downward.
 */
function setMode(next) {
  if (!win) return;
  stopDrag();
  mode = next;
  const [x, y] = win.getPosition();
  const { width, height } = sizeFor(next);
  win.setBounds({ x, y, width, height });
  win.setIgnoreMouseEvents(next === 'idle', { forward: true });
  win.webContents.send('mode-changed', next);
}

function createWindow() {
  const saved = store.get('windowPos');
  const pos = isOnScreen(saved) ? saved : null;
  const { width, height } = sizeFor('idle');

  win = new BrowserWindow({
    x: pos?.x,
    y: pos?.y,
    width,
    height,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    fullscreenable: false,
    maximizable: false,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
    },
  });

  win.once('ready-to-show', () => win?.showInactive());

  // Idle: click-through except where the renderer reports an interactive element.
  win.setIgnoreMouseEvents(true, { forward: true });

  win.on('blur', () => {
    if (mode !== 'edit') return;
    // Let the renderer animate the drawer closed; it then calls window:mode('idle').
    collapseTimer = setTimeout(() => win?.webContents.send('collapse-request'), COLLAPSE_DELAY_MS);
  });
  win.on('focus', () => {
    if (collapseTimer) clearTimeout(collapseTimer);
    collapseTimer = null;
  });

  let moveTimer = null;
  win.on('move', () => {
    if (moveTimer) clearTimeout(moveTimer);
    moveTimer = setTimeout(() => {
      if (!win) return;
      const [x, y] = win.getPosition();
      store.set('windowPos', { x, y });
    }, 300);
  });
  win.on('closed', () => {
    win = null;
  });

  if (DEV_URL) win.loadURL(DEV_URL);
  else win.loadFile(path.join(__dirname, '..', 'build', 'index.html'));
}

function showEditor(screenName) {
  if (!win) return;
  win.show();
  win.focus();
  if (mode !== 'edit') setMode('edit');
  if (screenName) win.webContents.send('navigate', screenName);
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(resourcePath, 'assets', 'trayicon.png'));
  tray = new Tray(icon);
  tray.setToolTip('크리스마스 트리');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '꾸미기', click: () => showEditor() },
      { label: '트리 저장소', click: () => showEditor('gallery') },
      { type: 'separator' },
      { label: '종료', click: () => app.quit() },
    ]),
  );
  tray.on('click', () => showEditor());
}

ipcMain.handle('data:load', () => store.get('data'));
ipcMain.handle('data:save', (_e, data) => {
  store.set('data', data);
});
ipcMain.on('window:mode', (_e, next) => {
  if (next === 'edit') showEditor();
  else setMode('idle');
});
ipcMain.on('window:hit', (_e, overInteractive) => {
  if (!win || mode !== 'idle' || dragTimer) return;
  win.setIgnoreMouseEvents(!overInteractive, { forward: true });
});
// Window dragging: follow the OS cursor from the main process so the window keeps
// up with fast moves and never drops the drag to click-through.
let dragTimer = null;
function stopDrag() {
  if (dragTimer) clearInterval(dragTimer);
  dragTimer = null;
}
ipcMain.on('window:drag', (_e, grab) => {
  stopDrag();
  if (!win || !grab) return;
  win.setIgnoreMouseEvents(false);
  const { width, height } = win.getBounds(); // pin size: setPosition can drift it on mixed-DPI setups
  const ox = Math.round(grab.x);
  const oy = Math.round(grab.y);
  dragTimer = setInterval(() => {
    if (!win) return stopDrag();
    const p = screen.getCursorScreenPoint();
    win.setBounds({ x: p.x - ox, y: p.y - oy, width, height });
  }, 1000 / 60);
});

ipcMain.on('window:apply-settings', (_e, s) => {
  if (!win) return;
  win.setAlwaysOnTop(Boolean(s.alwaysOnTop), 'floating');
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: Boolean(s.launchAtStartup) });
});

app.on('second-instance', () => showEditor());
app.whenReady().then(() => {
  createTray();
  createWindow();
});
app.on('window-all-closed', () => app.quit());
