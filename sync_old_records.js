const db = require('./backend/src/config/database');
try {
    // 1. Vincular pariciones con gestaciones existentes por cerda_id si no están vinculadas
    // Si una cerda tiene una gestación completada y una parición, las vinculamos.
    const result = db.prepare(`
        UPDATE paricion 
        SET gestacion_id = (
            SELECT g.id 
            FROM gestacion g 
            WHERE g.cerda_id = paricion.cerda_id 
              AND g.estado = 'completado'
            LIMIT 1
        )
        WHERE gestacion_id IS NULL
    `).run();
    
    console.log(`Se han vinculado ${result.changes} registros antiguos.`);
} catch (error) {
    console.error("Error al vincular registros:", error);
}
process.exit(0);
