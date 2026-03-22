const db = require('../config/database');

function runProfileMigration() {
  console.log('Iniciando migración de perfil...');
  
  try {
    // 1. Añadir columnas a tabla usuario (sqlite no soporta multiples ADD COLUMN en un ALTER TABLE)
    try {
      db.prepare("ALTER TABLE usuario ADD COLUMN foto_perfil TEXT").run();
      console.log('Columna foto_perfil añadida.');
    } catch (e) {
      if (!e.message.includes('duplicate column name')) throw e;
      console.log('Columna foto_perfil ya existe.');
    }

    try {
      db.prepare("ALTER TABLE usuario ADD COLUMN tema TEXT DEFAULT 'claro'").run();
      console.log('Columna tema añadida.');
    } catch (e) {
      if (!e.message.includes('duplicate column name')) throw e;
      console.log('Columna tema ya existe.');
    }

    try {
      db.prepare("ALTER TABLE usuario ADD COLUMN nombre_sistema TEXT DEFAULT 'SWGP'").run();
      console.log('Columna nombre_sistema añadida.');
    } catch (e) {
      if (!e.message.includes('duplicate column name')) throw e;
      console.log('Columna nombre_sistema ya existe.');
    }

    // 2. Crear tabla de notas personales
    db.exec(`
      CREATE TABLE IF NOT EXISTS nota_personal (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          usuario_id INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
          titulo TEXT,
          contenido TEXT,
          color_tarjeta TEXT DEFAULT 'bg-white',
          fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
          fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Tabla nota_personal creada/verificada.');

    console.log('Migración completada exitosamente.');
  } catch (error) {
    console.error('Error durante la migración:', error);
  }
}

runProfileMigration();
