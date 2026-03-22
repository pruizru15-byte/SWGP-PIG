const db = require('../config/database');

try {
  console.log('Iniciando migración de autenticación...');

  // Verificar si las columnas ya existen
  const tableInfo = db.prepare("PRAGMA table_info(usuario)").all();
  const columnNames = tableInfo.map(col => col.name);

  if (!columnNames.includes('reset_codigo')) {
    console.log('Añadiendo columna reset_codigo a la tabla usuario...');
    db.prepare("ALTER TABLE usuario ADD COLUMN reset_codigo TEXT").run();
  } else {
    console.log('La columna reset_codigo ya existe.');
  }

  if (!columnNames.includes('reset_expiracion')) {
    console.log('Añadiendo columna reset_expiracion a la tabla usuario...');
    db.prepare("ALTER TABLE usuario ADD COLUMN reset_expiracion DATETIME").run();
  } else {
    console.log('La columna reset_expiracion ya existe.');
  }

  console.log('Migración completada exitosamente.');
} catch (error) {
  console.error('Error durante la migración:', error);
  process.exit(1);
}
