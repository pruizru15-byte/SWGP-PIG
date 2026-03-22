const db = require('../config/database');

const getSanidadRecords = async (req, res) => {
    try {
        const { 
            tipo_animal, 
            animal_id, 
            search = '', 
            fecha_inicio, 
            fecha_fin, 
            categoria, 
            veterinario,
            page = 1,
            limit = 10
        } = req.query;

        const pageInt = parseInt(page);
        const limitInt = parseInt(limit);
        const offset = (pageInt - 1) * limitInt;
        let query = `
            SELECT rs.*, 
                   tm.nombre as medicamento_nombre, tm.categoria as medicamento_categoria,
                   COALESCE(c.arete, p.arete, co.arete) as animal_arete,
                   COALESCE(c.nombre, p.nombre, co.codigo_interno, 'N/A') as animal_nombre
            FROM registro_sanitario rs
            JOIN tipo_medicamento tm ON rs.tipo_medicamento_id = tm.id
            LEFT JOIN cerda c ON rs.tipo_animal = 'cerda' AND rs.animal_id = c.id
            LEFT JOIN padrillo p ON rs.tipo_animal = 'padrillo' AND rs.animal_id = p.id
            LEFT JOIN cochinito co ON rs.tipo_animal = 'cochinito' AND rs.animal_id = co.id
            WHERE 1=1
        `;
        const params = [];

        if (tipo_animal) {
            query += " AND rs.tipo_animal = ?";
            params.push(tipo_animal);
        }

        if (animal_id) {
            query += " AND rs.animal_id = ?";
            params.push(animal_id);
        }

        if (fecha_inicio) {
            query += " AND rs.fecha_aplicacion >= ?";
            params.push(fecha_inicio);
        }

        if (fecha_fin) {
            query += " AND rs.fecha_aplicacion <= ?";
            params.push(fecha_fin);
        }

        if (categoria) {
            query += " AND tm.categoria = ?";
            params.push(categoria);
        }

        if (veterinario) {
            query += " AND rs.veterinario LIKE ?";
            params.push(`%${veterinario}%`);
        }

        if (search) {
            query += " AND (rs.diagnostico LIKE ? OR rs.motivo LIKE ? OR tm.nombre LIKE ?)";
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        // Count for pagination and stats
        const countQuery = `
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN rs.fecha_proxima_aplicacion IS NOT NULL AND rs.fecha_proxima_aplicacion > date('now') THEN 1 ELSE 0 END) as upcoming,
                SUM(CASE WHEN strftime('%m', rs.fecha_aplicacion) = strftime('%m', 'now') AND strftime('%Y', rs.fecha_aplicacion) = strftime('%Y', 'now') THEN 1 ELSE 0 END) as this_month
            FROM registro_sanitario rs
            JOIN tipo_medicamento tm ON rs.tipo_medicamento_id = tm.id
            WHERE 1=1
            ${tipo_animal ? 'AND rs.tipo_animal = ?' : ''}
            ${animal_id ? 'AND rs.animal_id = ?' : ''}
            ${fecha_inicio ? 'AND rs.fecha_aplicacion >= ?' : ''}
            ${fecha_fin ? 'AND rs.fecha_aplicacion <= ?' : ''}
            ${categoria ? 'AND tm.categoria = ?' : ''}
            ${veterinario ? 'AND rs.veterinario LIKE ?' : ''}
            ${search ? 'AND (rs.diagnostico LIKE ? OR rs.motivo LIKE ? OR tm.nombre LIKE ?)' : ''}
        `;
        const countParams = [...params];
        const stats = db.prepare(countQuery).get(...countParams);

        query += " ORDER BY rs.fecha_aplicacion DESC, rs.fecha_creacion DESC LIMIT ? OFFSET ?";
        params.push(limitInt, offset);
        
        const data = db.prepare(query).all(...params);

        res.json({
            data,
            pagination: {
                total: stats.total,
                upcoming: stats.upcoming || 0,
                thisMonth: stats.this_month || 0,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(stats.total / limit)
            }
        });
    } catch (error) {
        console.error('Error in getSanidadRecords:', error);
        res.status(500).json({ error: 'Error al obtener registros sanitarios' });
    }
};

const createSanidadRecord = async (req, res) => {
    try {
        const { 
            tipo_animal, 
            animal_id, 
            tipo_medicamento_id, 
            fecha_aplicacion, 
            dosis_aplicada, 
            fecha_proxima_aplicacion, 
            motivo, 
            diagnostico, 
            temperatura, 
            veterinario, 
            observaciones 
        } = req.body;

        const stmt = db.prepare(`
            INSERT INTO registro_sanitario (
                tipo_animal, animal_id, tipo_medicamento_id, 
                fecha_aplicacion, dosis_aplicada, 
                fecha_proxima_aplicacion, motivo, 
                diagnostico, temperatura, 
                veterinario, observaciones, creado_por_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            tipo_animal, animal_id, tipo_medicamento_id, 
            fecha_aplicacion, dosis_aplicada, 
            fecha_proxima_aplicacion, motivo, 
            diagnostico, temperatura, 
            veterinario, observaciones, req.user?.id || null
        );

        res.status(201).json({ id: result.lastInsertRowid, message: 'Registro sanitario creado exitosamente' });
    } catch (error) {
        console.error('Error createSanidadRecord:', error);
        res.status(500).json({ error: 'Error al crear registro sanitario' });
    }
};

const updateSanidadRecord = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            tipo_medicamento_id, 
            fecha_aplicacion, 
            dosis_aplicada, 
            fecha_proxima_aplicacion, 
            motivo, 
            diagnostico, 
            temperatura, 
            veterinario, 
            observaciones 
        } = req.body;

        const stmt = db.prepare(`
            UPDATE registro_sanitario 
            SET tipo_medicamento_id = ?, fecha_aplicacion = ?, 
                dosis_aplicada = ?, fecha_proxima_aplicacion = ?, 
                motivo = ?, diagnostico = ?, temperatura = ?, 
                veterinario = ?, observaciones = ?
            WHERE id = ?
        `);

        stmt.run(
            tipo_medicamento_id, fecha_aplicacion, 
            dosis_aplicada, fecha_proxima_aplicacion, 
            motivo, diagnostico, temperatura, 
            veterinario, observaciones, id
        );

        res.json({ message: 'Registro sanitario actualizado correctamente' });
    } catch (error) {
        console.error('Error updateSanidadRecord:', error);
        res.status(500).json({ error: 'Error al actualizar registro sanitario' });
    }
};

const deleteSanidadRecord = async (req, res) => {
    try {
        const { id } = req.params;
        db.prepare("DELETE FROM registro_sanitario WHERE id = ?").run(id);
        res.json({ message: 'Registro sanitario eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar registro sanitario' });
    }
};

module.exports = {
    getSanidadRecords,
    createSanidadRecord,
    updateSanidadRecord,
    deleteSanidadRecord
};
