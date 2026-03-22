const Database = require('better-sqlite3');
const db = new Database('database/swgp.db', { fileMustExist: true });

const tablesToClear = [
  'dueno',
  'cerda',
  'padrillo',
  'paricion',
  'propiedad_animal',
  'registro_peso',
  'registro_alimentacion',
  'registro_sanitario',
  'evento_calendario',
  'auditoria',
  'gestacion',
  'matadero_pela',
  'matadero_pela_venta',
  'nota_personal',
  'compras',
  'viaticos',
  'consumo_animales',
  'cochinito',
  'proveedores'
];

db.transaction(() => {
  // Desactivar temporalmente foreign keys
  db.pragma('foreign_keys = OFF');
  
  tablesToClear.forEach(table => {
    try {
      db.prepare(`DELETE FROM ${table}`).run();
      try {
        db.prepare(`UPDATE sqlite_sequence SET seq = 0 WHERE name = '${table}'`).run();
      } catch (e) {}
      console.log(`Tabla ${table} limpiada.`);
    } catch(e) {
      console.log(`Error al limpiar la tabla ${table}: ${e.message}`);
    }
  });
  
  // Volver a activar foreign keys
  db.pragma('foreign_keys = ON');
})();

console.log("¡Limpieza de tablas completada!");
db.close();
