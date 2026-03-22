const Database = require('better-sqlite3');
const db = new Database('database/swgp.db', { fileMustExist: true });

const tables = [
  'usuario',               'dueno',
  'cerda',                 'padrillo',
  'paricion',              'propiedad_animal',
  'registro_peso',         'tipo_alimento',
  'registro_alimentacion', 'tipo_medicamento',
  'registro_sanitario',    'evento_calendario',
  'auditoria',             'raza',
  'gestacion',             'matadero_pela',
  'matadero_pela_venta',   'nota_personal',
  'proveedores',           'compras',
  'viaticos',              'consumo_animales',
  'cochinito'
];

console.log("Conteo de registros por tabla:");
tables.forEach(table => {
  try {
    const stmt = db.prepare(`SELECT count(*) as total FROM ${table}`);
    const result = stmt.get();
    console.log(`${table}: ${result.total}`);
  } catch(e) {
    console.log(`${table}: Error - ${e.message}`);
  }
});
db.close();
