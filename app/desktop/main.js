/* The game for computers: one window on the same files as the web page. They are served from app://bermuda, which the
   browser inside treats as a safe address, so that saves, sound and friends' games work as they do online. */
'use strict';
const { app, BrowserWindow, Menu, protocol, net, session } = require('electron'), path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const HOME = 'app://bermuda/', GAME = fs.existsSync(path.join(__dirname, 'game')) ? path.join(__dirname, 'game') : path.join(__dirname, '..', '..');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

/* a second copy would fight the first over the saved game */
if (!app.requestSingleInstanceLock()) app.quit();
else {
  let win = null;
  const open = () => {
    win = new BrowserWindow({ width: 1180, height: 760, minWidth: 360, minHeight: 480, backgroundColor: '#4a9fb4', title: 'Bermuda', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false } });
    /* nothing but the game opens in this window */
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) e.preventDefault(); });
    /* F11, or Alt and Enter, fills the screen; Escape leaves it */
    win.webContents.on('before-input-event', (e, k) => { if (k.type !== 'keyDown') return; if (k.key === 'F11' || k.key === 'Enter' && k.alt) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } else if (k.key === 'Escape' && win.isFullScreen()) { win.setFullScreen(false); e.preventDefault(); } });
    win.on('closed', () => { win = null; });
    win.loadURL(HOME + 'index.html');
  };
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('app', q => {
      const file = path.normalize(path.join(GAME, decodeURIComponent(new URL(q.url).pathname)));
      return file.startsWith(GAME + path.sep) ? net.fetch(pathToFileURL(file).href) : new Response('', { status: 404 });
    });
    /* the game asks for nothing but to copy a code and to keep the screen on */
    session.defaultSession.setPermissionRequestHandler((w, what, yes) => yes(['clipboard-sanitized-write', 'screen-wake-lock'].includes(what)));
    open();
  });
}
