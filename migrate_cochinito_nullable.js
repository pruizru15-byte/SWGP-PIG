const db = require('./backend/src/config/database');

try {
    db.transaction(() => {
        // 1. Crear tabla temporal con el nuevo esquema (columnas cerda_id y paricion_id ahora son NULLABLES)
        db.prepare(`
            CREATE TABLE cochinito_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                arete TEXT UNIQUE,
                codigo_interno TEXT,
                paricion_id INTEGER REFERENCES paricion(id) ON DELETE CASCADE,
                cerda_id INTEGER REFERENCES cerda(id) ON DELETE CASCADE,
                padrillo_id INTEGER REFERENCES padrillo(id) ON DELETE SET NULL,
                fecha_nacimiento DATE NOT NULL,
                peso_nacimiento REAL,
                peso_actual REAL,
                sexo TEXT DEFAULT 'desconocido' CHECK(sexo IN ('macho', 'hembra', 'desconocido')),
                estado TEXT NOT NULL DEFAULT 'lactando' CHECK(estado IN ('lactando', 'destetado', 'crecimiento', 'engorde', 'vendido', 'muerto')),
                fecha_destete DATE,
                peso_destete REAL,
                fecha_venta DATE,
                peso_venta REAL,
                precio_venta REAL,
                nombre_comprador TEXT,
                fecha_muerte DATE,
                causa_muerte TEXT,
                observaciones TEXT,
                procedencia TEXT DEFAULT 'Granja Ruest',
                activo INTEGER DEFAULT 1,
                fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
                fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
                creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL
            )
        `).run();

        // 2. Copiar datos existentes
        db.prepare(`
            INSERT INTO cochinito_new (
                id, arete, codigo_interno, paricion_id, cerda_id, padrillo_id,
                fecha_nacimiento, peso_nacimiento, peso_actual, sexo, estado,
                fecha_destete, peso_destete, fecha_venta, peso_venta, precio_venta,
                nombre_comprador, fecha_muerte, causa_muerte, observaciones,
                activo, fecha_creacion, fecha_modificacion, creado_por_id
            )
            SELECT 
                id, arete, codigo_interno, paricion_id, cerda_id, padrillo_id,
                fecha_nacimiento, peso_nacimiento, peso_actual, sexo, estado,
                fecha_destete, peso_destete, fecha_venta, peso_venta, precio_venta,
                nombre_comprador, fecha_muerte, causa_muerte, observaciones,
                activo, fecha_creacion, fecha_modificacion, creado_por_id
            FROM cochinito
        `).run();

        // 3. Eliminar anterior y renombrar nueva
        db.prepare("DROP TABLE cochinito").run();
        db.prepare("ALTER TABLE cochinito_new RENAME TO cochinito").run();
        
        console.log("Tabla cochinito actualizada: cerda_id y paricion_id ahora son nulos para registros de otras granjas.");
    })();
} catch (error) {
    console.error("Error en migración:", error);
}
process.exit(0);
