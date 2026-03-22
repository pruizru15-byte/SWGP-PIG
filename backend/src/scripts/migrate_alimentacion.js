const db = require('../config/database');
const fs = require('fs');
const path = require('path');

function migrateFeeding() {
  console.log('Iniciando migración del módulo de alimentación...');
  
  const migrationPath = path.join(__dirname, '../../database/migrations/02_alimentacion.sql');
  
  try {
    const schema = fs.readFileSync(migrationPath, 'utf8');
    db.exec(schema);
    console.log('Tablas de alimentación creadas correctamente.');
  } catch (error) {
    console.error('Error al ejecutar la migración de alimentación:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  migrateFeeding();
}

module.exports = migrateFeeding;
