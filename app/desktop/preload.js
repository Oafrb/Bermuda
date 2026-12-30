/* tells the game that it is an app: see APP in game.js */
require('electron').contextBridge.exposeInMainWorld('BermudaApp', { kind: 'desktop' });
