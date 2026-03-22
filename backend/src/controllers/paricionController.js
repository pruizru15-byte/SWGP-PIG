const db = require('../config/database');

const getPariciones = async (req, res) => {
    try {
        const { search = '' } = req.query;
        let query = `
            SELECT p.*, c.arete as cerda_arete, c.nombre as cerda_nombre 
            FROM paricion p
            JOIN cerda c ON p.cerda_id = c.id
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            query += " AND (c.arete LIKE ? OR c.nombre LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        query += " ORDER BY p.fecha_parto DESC";
        const data = db.prepare(query).all(...params);
        res.json(data);
    } catch (error) {
        console.error('Error in getPariciones:', error);
        res.status(500).json({ error: 'Error al obtener pariciones' });
    }
};

const createParicion = async (req, res) => {
    // Iniciar transacción explícita para asegurar consistencia
    const transaction = db.transaction((data) => {
        const {
            cerda_id,
            gestacion_id,
            fecha_parto,
            tipo_parto,
            lechones_vivos,
            lechones_muertos,
            lechones_momificados,
            peso_promedio,
            observaciones,
            usuario_id
        } = data;

        // 1. Obtener datos de la gestación para el padrillo y número de parto
        const gestacion = db.prepare("SELECT padrillo_id FROM gestacion WHERE id = ?").get(gestacion_id);
        const cerda = db.prepare("SELECT arete, numero_partos FROM cerda WHERE id = ?").get(cerda_id);
        
        const nuevo_numero_parto = (cerda.numero_partos || 0) + 1;

        // 2. Crear registro de parición
        const stmtParicion = db.prepare(`
            INSERT INTO paricion (
                cerda_id, gestacion_id, padrillo_id, numero_parto, fecha_parto, 
                lechones_vivos, lechones_muertos, lechones_momificados, 
                peso_promedio_nacimiento, tipo_parto, observaciones, creado_por_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const resultParicion = stmtParicion.run(
            cerda_id,
            gestacion_id, 
            gestacion ? gestacion.padrillo_id : null, 
            nuevo_numero_parto, 
            fecha_parto,
            lechones_vivos, 
            lechones_muertos, 
            lechones_momificados,
            peso_promedio, 
            tipo_parto, 
            observaciones, 
            usuario_id
        );
        
        const paricion_id = resultParicion.lastInsertRowid;

        // 3. Crear registros de cochinitos (uno por cada lechón vivo)
        const stmtCochinito = db.prepare(`
            INSERT INTO cochinito (
                arete, cerda_id, paricion_id, padrillo_id, 
                fecha_nacimiento, peso_nacimiento, estado, creado_por_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (let i = 1; i <= lechones_vivos; i++) {
            // Generar un arete temporal basado en la madre y el índice
            const arete_lechon = `L-${cerda.arete}-${Date.now().toString().slice(-4)}-${i}`;
            stmtCochinito.run(
                arete_lechon,
                cerda_id,
                paricion_id,
                gestacion ? gestacion.padrillo_id : null,
                fecha_parto,
                peso_promedio,
                'lactando',
                usuario_id
            );
        }

        // 4. Actualizar estado de la gestación
        db.prepare("UPDATE gestacion SET estado = 'completado', fecha_modificacion = CURRENT_TIMESTAMP WHERE id = ?")
          .run(gestacion_id);

        // 5. Actualizar estado y métricas de la cerda
        db.prepare(`
            UPDATE cerda 
            SET estado = 'lactante', 
                numero_partos = ?, 
                fecha_ultimo_parto = ?,
                fecha_parto_esperado = NULL,
                fecha_modificacion = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(nuevo_numero_parto, fecha_parto, cerda_id);

        return paricion_id;
    });

    try {
        const resultId = transaction({ ...req.body, usuario_id: req.user.id });
        res.status(201).json({ id: resultId, message: 'Parto registrado correctamente y lechones creados' });
    } catch (error) {
        console.error('Error in createParicion:', error);
        res.status(500).json({ error: 'Error al registrar el parto: ' + error.message });
    }
};

module.exports = {
    getPariciones,
    createParicion
};
