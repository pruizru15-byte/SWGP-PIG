const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // Permitir carga de módulos desde file://
      preload: path.join(__dirname, 'preload.js') // Si necesitas preload
    },
    icon: path.join(__dirname, 'frontend/public/favicon.ico')
  });

  // En desarrollo carga Vite, en producción el index.html de dist
  const isDev = !app.isPackaged;
  const startUrl = isDev 
    ? 'http://localhost:5173' 
    : `file://${path.join(__dirname, 'frontend/dist/index.html')}`;

  mainWindow.loadURL(startUrl);

  // Temporarily open dev tools to debug white screen!
  mainWindow.webContents.openDevTools();

  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    console.log(`[Browser Console]: ${message} (line ${line} in ${sourceId})`);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function startBackend() {
  try {
    process.env.PORT = 4000;
    process.env.DESKTOP_DB_PATH = path.join(app.getPath('userData'), 'database', 'swgp.db');
    // Iniciamos el servidor Express integrándolo directamente en el proceso principal de Electron
    require(path.join(__dirname, 'backend/src/config/server.js'));
    console.log('Backend iniciado nativamente dentro de Electron. DB:', process.env.DESKTOP_DB_PATH);
  } catch (err) {
    console.error('Failed to start backend:', err);
  }
}

app.on('ready', () => {
  startBackend();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
