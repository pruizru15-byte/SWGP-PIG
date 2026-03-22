const db = require('../src/config/database');

const migrate = () => {
    try {
        console.log('Iniciando migración para el submódulo Pela...');

        db.exec(`
            CREATE TABLE IF NOT EXISTS matadero_pela (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cochinito_id INTEGER NOT NULL REFERENCES cochinito(id) ON DELETE CASCADE,
                fecha DATE NOT NULL,
                peso_vivo REAL,
                peso_carcasa REAL,
                peso_brazo1 REAL,
                peso_brazo2 REAL,
                peso_pierna1 REAL,
                peso_pierna2 REAL,
                peso_columna REAL,
                peso_cabeza REAL,
                precio_kilo_referencia REAL,
                observaciones TEXT,
                fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
                creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS matadero_pela_venta (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pela_id INTEGER NOT NULL REFERENCES matadero_pela(id) ON DELETE CASCADE,
                cliente_nombre TEXT NOT NULL,
                parte TEXT NOT NULL,
                kilos_vendidos REAL NOT NULL,
                precio_kilo REAL NOT NULL,
                monto_total REAL,
                monto_pagado REAL DEFAULT 0,
                estado_pago TEXT CHECK(estado_pago IN ('pagado', 'debe', 'parcial')) DEFAULT 'debe',
                fecha_venta DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('Tablas creadas correctamente.');
    } catch (error) {
        console.error('Error en la migración:', error);
    }
};

migrate();
process.exit(0);
