const db = require('../config/database');
const fs = require('fs');
const path = require('path');

function initializeDatabase() {
  console.log('Iniciando inicialización de la base de datos...');
  
  const migrationPath = path.join(__dirname, '../../database/migrations/01_initial_schema.sql');
  
  try {
    const schema = fs.readFileSync(migrationPath, 'utf8');
    
    // SQLite better-sqlite3 exec puede ejecutar múltiples declaraciones
    db.exec(schema);
    
    console.log('Base de datos inicializada correctamente con el esquema adaptativo.');
    
    // Opcional: Insertar usuario administrador por defecto
    const checkUser = db.prepare('SELECT count(*) as count FROM usuario').get();
    if (checkUser.count === 0) {
      const stmt = db.prepare(`
        INSERT INTO usuario (nombre_usuario, correo, contrasena_hash, rol) 
        VALUES (?, ?, ?, ?)
      `);
      stmt.run('admin', 'admin@swgp.com', '$2a$10$r8O9F1W9p4I8X999999999u5p4p4p4p4p4p4p4p4p4p4p4p4p4p4', 'administrador');
      console.log('Usuario administrador por defecto creado (admin/admin).');
    }

  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;
