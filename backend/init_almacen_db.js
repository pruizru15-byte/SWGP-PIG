const db = require('./src/config/database');

const initAlmacenTable = () => {
    try {
        // Crear tabla
        db.prepare(`
            CREATE TABLE IF NOT EXISTS consumo_animales (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tipo_animal VARCHAR(50) NOT NULL,
                consumo_diario_kg REAL NOT NULL
            )
        `).run();

        // Verificar si hay datos
        const row = db.prepare('SELECT COUNT(*) as count FROM consumo_animales').get();
        
        if (row.count === 0) {
            const insert = db.prepare('INSERT INTO consumo_animales (tipo_animal, consumo_diario_kg) VALUES (?, ?)');
            
            const seedData = [
                ['Madre', 3.0],
                ['Padrillo', 2.5],
                ['Cochinito', 1.0]
            ];

            const transaction = db.transaction((data) => {
                for (const item of data) insert.run(item[0], item[1]);
            });

            transaction(seedData);
            console.log('Tabla consumo_animales inicializada con datos semilla.');
        } else {
            console.log('La tabla consumo_animales ya contiene datos.');
        }
    } catch (error) {
        console.error('Error al inicializar la tabla consumo_animales:', error);
    }
};

initAlmacenTable();
process.exit(0);
