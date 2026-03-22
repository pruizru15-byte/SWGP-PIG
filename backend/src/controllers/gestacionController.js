const db = require('../config/database');

const getGestaciones = async (req, res) => {
    try {
        const { search = '', estado = '' } = req.query;
        
        let query = `
            SELECT g.*, 
                   c.arete as cerda_arete, c.nombre as cerda_nombre, c.numero_partos as cerda_numero_partos_total,
                   p.arete as padrillo_arete,
                   pa.id as paricion_id, pa.lechones_vivos, pa.fecha_parto as fecha_parto_real
            FROM gestacion g
            JOIN cerda c ON g.cerda_id = c.id
            LEFT JOIN padrillo p ON g.padrillo_id = p.id
            LEFT JOIN paricion pa ON g.id = pa.gestacion_id
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            query += " AND (c.arete LIKE ? OR c.nombre LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        if (estado) {
            query += " AND g.estado = ?";
            params.push(estado);
        }

        query += " ORDER BY g.fecha_creacion DESC";

        const data = db.prepare(query).all(...params);
        res.json(data);
    } catch (error) {
        console.error('Error in getGestaciones:', error);
        res.status(500).json({ error: 'Error al obtener gestaciones' });
    }
};

const createGestacion = async (req, res) => {
    try {
        const { 
            cerda_id, 
            padrillo_id, 
            fecha_servicio, 
            hora_servicio, 
            es_primer_parto, 
            peso_al_servicio,
            observaciones 
        } = req.body;

        const p_id = (padrillo_id === '' || !padrillo_id) ? null : parseInt(padrillo_id);
        const c_id = parseInt(cerda_id);
        const peso = parseFloat(peso_al_servicio);

        // Calcular fecha de parto programada (+114 días)
        const date = new Date(fecha_servicio);
        date.setDate(date.getDate() + 114);
        const fecha_parto_programada = date.toISOString().split('T')[0];

        // Lógica de alimentación sugerida
        let porcion_sugerida = 2.0;
        if (peso > 150) {
            porcion_sugerida += Math.floor((peso - 150) / 20) * 0.5;
        }
        const tipo_alimento_sugerido = 'Gestación Premium';

        const stmt = db.prepare(`
            INSERT INTO gestacion (
                cerda_id, padrillo_id, fecha_servicio, hora_servicio, 
                fecha_parto_programada, es_primer_parto, peso_al_servicio, 
                tipo_alimento_sugerido, porcion_sugerida, observaciones
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            c_id, p_id, fecha_servicio, hora_servicio, 
            fecha_parto_programada, es_primer_parto ? 1 : 0, peso, 
            tipo_alimento_sugerido, porcion_sugerida, observaciones
        );

        // Actualizar estado de la cerda y fechas reproductivas
        db.prepare(`
            UPDATE cerda 
            SET estado = 'gestante', 
                fecha_parto_esperado = ?, 
                fecha_ultima_monta = ? 
            WHERE id = ?
        `).run(fecha_parto_programada, fecha_servicio, c_id);

        res.status(201).json({ id: result.lastInsertRowid, message: 'Gestación registrada correctamente' });
    } catch (error) {
        console.error('Error in createGestacion:', error);
        res.status(500).json({ error: 'Error al registrar gestación' });
    }
};

const updateGestacion = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado, observaciones } = req.body;

        db.prepare("UPDATE gestacion SET estado = ?, observaciones = ?, fecha_modificacion = CURRENT_TIMESTAMP WHERE id = ?")
          .run(estado, observaciones, id);

        // Si se completa o falla, podríamos revertir el estado de la cerda
        if (estado === 'completado' || estado === 'fallido') {
            const gest = db.prepare("SELECT cerda_id FROM gestacion WHERE id = ?").get(id);
            db.prepare(`
                UPDATE cerda 
                SET estado = 'activa', 
                    fecha_parto_esperado = NULL 
                WHERE id = ?
            `).run(gest.cerda_id);
        }

        res.json({ message: 'Gestación actualizada' });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar gestación' });
    }
};

module.exports = {
    getGestaciones,
    createGestacion,
    updateGestacion
};
