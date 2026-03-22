const db = require('../config/database');

const getAlimentaciones = async (req, res) => {
    try {
        const { search = '', tipo_animal = '', fecha_inicio = '', fecha_fin = '' } = req.query;
        let query = `
            SELECT ra.*, 
                   ta.nombre as alimento_nombre, ta.categoria as alimento_categoria,
                   COALESCE(c.arete, p.arete, co.arete) as animal_arete,
                   COALESCE(c.nombre, p.nombre, co.codigo_interno, ra.descripcion_grupo, 'N/A') as animal_nombre
            FROM registro_alimentacion ra
            JOIN tipo_alimento ta ON ra.tipo_alimento_id = ta.id
            LEFT JOIN cerda c ON ra.tipo_animal = 'cerda' AND ra.animal_id = c.id
            LEFT JOIN padrillo p ON ra.tipo_animal = 'padrillo' AND ra.animal_id = p.id
            LEFT JOIN cochinito co ON ra.tipo_animal = 'cochinito' AND ra.animal_id = co.id
            WHERE 1=1
        `;
        const params = [];

        if (tipo_animal) {
            query += " AND ra.tipo_animal = ?";
            params.push(tipo_animal);
        }

        if (fecha_inicio) {
            query += " AND ra.fecha_alimentacion >= ?";
            params.push(fecha_inicio);
        }

        if (fecha_fin) {
            query += " AND ra.fecha_alimentacion <= ?";
            params.push(fecha_fin);
        }

        if (search) {
            query += " AND (ra.observaciones LIKE ? OR ta.nombre LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        query += " ORDER BY ra.fecha_alimentacion DESC, ra.fecha_creacion DESC";
        const data = db.prepare(query).all(...params);

        res.json(data);
    } catch (error) {
        console.error('Error in getAlimentaciones:', error);
        res.status(500).json({ error: 'Error al obtener registros de alimentación' });
    }
};

const getAlimentacionById = async (req, res) => {
    try {
        const { id } = req.params;
        const record = db.prepare(`
            SELECT ra.*, ta.nombre as alimento_nombre 
            FROM registro_alimentacion ra
            JOIN tipo_alimento ta ON ra.tipo_alimento_id = ta.id
            WHERE ra.id = ?
        `).get(id);
        if (!record) return res.status(404).json({ error: 'Registro no encontrado' });
        res.json(record);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener detalle del registro' });
    }
};

const createAlimentacion = async (req, res) => {
    try {
        const { 
            tipo_animal, animal_id, tipo_alimento_id, fecha_alimentacion,
            cantidad, frecuencia, descripcion_grupo, numero_animales, observaciones
        } = req.body;
        const creado_por_id = req.user?.id || null;

        const stmt = db.prepare(`
            INSERT INTO registro_alimentacion (
                tipo_animal, animal_id, tipo_alimento_id, fecha_alimentacion,
                cantidad, frecuencia, descripcion_grupo, numero_animales, 
                observaciones, creado_por_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            tipo_animal, animal_id || null, tipo_alimento_id, fecha_alimentacion,
            cantidad, frecuencia || 'dos_veces_dia', descripcion_grupo, 
            numero_animales, observaciones, creado_por_id
        );

        res.status(201).json({ id: result.lastInsertRowid, message: 'Registro de alimentación creado exitosamente' });
    } catch (error) {
        console.error('Error createAlimentacion:', error);
        res.status(500).json({ error: 'Error al crear registro de alimentación' });
    }
};

const updateAlimentacion = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            tipo_animal, animal_id, tipo_alimento_id, fecha_alimentacion,
            cantidad, frecuencia, descripcion_grupo, numero_animales, observaciones
        } = req.body;

        const stmt = db.prepare(`
            UPDATE registro_alimentacion 
            SET tipo_animal = ?, animal_id = ?, tipo_alimento_id = ?, 
                fecha_alimentacion = ?, cantidad = ?, frecuencia = ?, 
                descripcion_grupo = ?, numero_animales = ?, observaciones = ?
            WHERE id = ?
        `);

        stmt.run(
            tipo_animal, animal_id, tipo_alimento_id, fecha_alimentacion,
            cantidad, frecuencia, descripcion_grupo, numero_animales, observaciones,
            id
        );

        res.json({ message: 'Registro actualizado correctamente' });
    } catch (error) {
        console.error('Error updateAlimentacion:', error);
        res.status(500).json({ error: 'Error al actualizar registro' });
    }
};

const deleteAlimentacion = async (req, res) => {
    try {
        const { id } = req.params;
        db.prepare("DELETE FROM registro_alimentacion WHERE id = ?").run(id);
        res.json({ message: 'Registro eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar registro' });
    }
};

module.exports = {
    getAlimentaciones,
    getAlimentacionById,
    createAlimentacion,
    updateAlimentacion,
    deleteAlimentacion
};
