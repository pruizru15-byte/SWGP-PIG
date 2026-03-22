const db = require('../config/database');

function migrate() {
    console.log('Verificando columna imagen_url en tabla cerda...');
    try {
        const tableInfo = db.prepare("PRAGMA table_info(cerda)").all();
        const hasImageUrl = tableInfo.some(col => col.name === 'imagen_url');

        if (!hasImageUrl) {
            console.log('Agregando columna imagen_url...');
            db.prepare("ALTER TABLE cerda ADD COLUMN imagen_url TEXT").run();
            console.log('Columna imagen_url agregada exitosamente.');
        } else {
            console.log('La columna imagen_url ya existe.');
        }

        // También verificar si falta 'estado' por si acaso (aunque ya lo vi en el schema)
        const hasEstado = tableInfo.some(col => col.name === 'estado');
        if (!hasEstado) {
            console.log('Agregando columna estado...');
            db.prepare("ALTER TABLE cerda ADD COLUMN estado TEXT DEFAULT 'activa'").run();
        }

    } catch (error) {
        console.error('Error en la migración:', error);
        process.exit(1);
    }
}

migrate();
console.log('Migración completada.');
process.exit(0);
