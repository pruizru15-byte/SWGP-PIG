const db = require('./backend/src/config/database');
try {
    db.prepare("ALTER TABLE paricion ADD COLUMN gestacion_id INTEGER REFERENCES gestacion(id)").run();
    console.log("Columna gestacion_id añadida a paricion");
} catch (error) {
    if (error.message.includes("duplicate column name")) {
        console.log("La columna ya existe");
    } else {
        console.error("Error al añadir columna:", error);
    }
}
process.exit(0);
