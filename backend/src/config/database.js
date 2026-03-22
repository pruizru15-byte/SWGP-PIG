const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const isDesktop = !!process.env.DESKTOP_DB_PATH;
const dbPath = isDesktop ? process.env.DESKTOP_DB_PATH : path.resolve(__dirname, '../../database/swgp.db');

// Asegurar que el directorio de la base de datos existe
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Si estamos en la app de escritorio y la DB no existe en AppData, copiamos la empaquetada
if (isDesktop && !fs.existsSync(dbPath)) {
  const bundledDbPath = path.resolve(__dirname, '../../database/swgp.db');
  if (fs.existsSync(bundledDbPath)) {
    fs.copyFileSync(bundledDbPath, dbPath);
    console.log(`Base de datos copiada de ${bundledDbPath} a ${dbPath}`);
  } else {
    console.log(`Advertencia: No se encontró BD empaquetada en ${bundledDbPath}`);
  }
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL'); // Mejorar rendimiento concurrente

module.exports = db;
