const db = require('../config/database');

function migrateRazas() {
  console.log('Iniciando migración para el módulo de Razas...');
  
  try {
    // 1. Crear tabla de razas
    db.exec(`
      CREATE TABLE IF NOT EXISTS raza (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT UNIQUE NOT NULL,
        descripcion TEXT,
        activo INTEGER DEFAULT 1,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('Tabla "raza" creada o ya existente.');

    // 2. Insertar razas por defecto si no hay ninguna
    const checkRazas = db.prepare('SELECT count(*) as count FROM raza').get();
    if (checkRazas.count === 0) {
      const defaultRazas = [
        ['Landrace', 'Raza blanca, orejas caídas, alta prolificidad y excelente habilidad materna.'],
        ['Yorkshire', 'Raza blanca, orejas erguidas, excelente crecimiento y calidad de carne.'],
        ['Duroc', 'Raza de color rojo, orejas caídas, rústica y con buena infiltración de grasa.'],
        ['Hampshire', 'Raza negra con cinturón blanco, orejas erguidas, excelente conformación cárnica.'],
        ['Pietrain', 'Raza blanca con manchas negras, máxima musculatura y bajo contenido de grasa.']
      ];

      const stmt = db.prepare('INSERT INTO raza (nombre, descripcion) VALUES (?, ?)');
      for (const breed of defaultRazas) {
        stmt.run(breed[0], breed[1]);
      }
      console.log('Razas por defecto insertadas.');
    }

    // 3. Modificar tabla de cerda para soportar raza_id (opcional en SQLite, haremos migración suave)
    // En SQLite es mejor añadir la columna y mantener la anterior por compatibilidad inicial
    try {
      db.exec('ALTER TABLE cerda ADD COLUMN raza_id INTEGER REFERENCES raza(id) ON DELETE SET NULL');
      console.log('Columna "raza_id" añadida a la tabla "cerda".');
    } catch (e) {
      if (e.message.includes('duplicate column name')) {
        console.log('La columna "raza_id" ya existe en "cerda".');
      } else {
        throw e;
      }
    }

    try {
      db.exec('ALTER TABLE padrillo ADD COLUMN raza_id INTEGER REFERENCES raza(id) ON DELETE SET NULL');
      console.log('Columna "raza_id" añadida a la tabla "padrillo".');
    } catch (e) {
      if (e.message.includes('duplicate column name')) {
        console.log('La columna "raza_id" ya existe en "padrillo".');
      } else {
        throw e;
      }
    }

    console.log('Migración de Razas completada con éxito.');
  } catch (error) {
    console.error('Error en la migración de Razas:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  migrateRazas();
}

module.exports = migrateRazas;
