const db = require('../config/database');
const path = require('path');

const getCerdas = async (req, res) => {
    try {
        const { page = 1, limit = 5, search = '', raza = '', estado = '' } = req.query;
        const pageInt = parseInt(page);
        const limitInt = parseInt(limit);
        const offset = (pageInt - 1) * limitInt;

        let query = `
            SELECT c.*, GROUP_CONCAT(d.nombre_completo, ', ') as duenos_nombres
            FROM cerda c
            LEFT JOIN propiedad_animal pa ON c.id = pa.animal_id AND pa.tipo_animal = 'cerda' AND pa.activo = 1
            LEFT JOIN dueno d ON pa.dueno_id = d.id
            WHERE c.activo = 1
        `;
        const params = [];

        if (search) {
            query += " AND (c.arete LIKE ? OR c.nombre LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        if (raza) {
            query += " AND c.raza = ?";
            params.push(raza);
        }

        if (estado) {
            query += " AND c.estado = ?";
            params.push(estado);
        }

        query += " GROUP BY c.id";

        // Total count for pagination
        const countQuery = `SELECT COUNT(DISTINCT c.id) as total FROM cerda c WHERE c.activo = 1 ${search ? 'AND (c.arete LIKE ? OR c.nombre LIKE ?)' : ''} ${raza ? 'AND c.raza = ?' : ''} ${estado ? 'AND c.estado = ?' : ''}`;
        const countParams = [...params];
        const total = db.prepare(countQuery).get(...countParams).total;

        // Final query with pagination
        query += " ORDER BY c.fecha_creacion DESC LIMIT ? OFFSET ?";
        params.push(limitInt, offset);

        const data = db.prepare(query).all(...params);

        res.json({
            data,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error in getCerdas:', error);
        res.status(500).json({ error: 'Error al obtener cerdas' });
    }
};

const getCerdaById = async (req, res) => {
    try {
        const { id } = req.params;
        const cerda = db.prepare("SELECT * FROM cerda WHERE id = ?").get(id);

        if (!cerda) return res.status(404).json({ error: 'Cerda no encontrada' });

        // Obtener dueños
        const duenos = db.prepare(`
            SELECT d.* FROM dueno d
            JOIN propiedad_animal pa ON d.id = pa.dueno_id
            WHERE pa.tipo_animal = 'cerda' AND pa.animal_id = ? AND pa.activo = 1
        `).all(id);

        res.json({ ...cerda, duenos });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener detalle' });
    }
};

const createCerda = async (req, res) => {
    try {
        const { arete, nombre, fecha_nacimiento, raza, procedencia, peso_actual, observaciones, duenos } = req.body;
        const imagen_url = req.file ? `/uploads/cerdas/${req.file.filename}` : null;

        const stmt = db.prepare(`
            INSERT INTO cerda (arete, nombre, fecha_nacimiento, raza, procedencia, peso_actual, observaciones, imagen_url, creado_por_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(arete, nombre, fecha_nacimiento, raza, procedencia, peso_actual, observaciones, imagen_url, req.user.id);
        const cerdaId = result.lastInsertRowid;

        // Insertar dueños
        if (duenos) {
            let duenosArray = Array.isArray(duenos) ? duenos : [duenos];
            // Si viene como string separado por comas (posible con FormData)
            if (typeof duenos === 'string' && duenos.includes(',')) {
                duenosArray = duenos.split(',').map(id => id.trim());
            }
            
            const stmtDueno = db.prepare("INSERT INTO propiedad_animal (dueno_id, tipo_animal, animal_id) VALUES (?, 'cerda', ?)");
            duenosArray.forEach(dId => {
                if (dId) stmtDueno.run(dId, cerdaId);
            });
        }

        res.status(201).json({ id: cerdaId, message: 'Cerda creada exitosamente' });
    } catch (error) {
        console.error('Error createCerda:', error);
        res.status(500).json({ error: 'Error al crear cerda (verifica si el arete ya existe)' });
    }
};

const updateCerda = async (req, res) => {
    try {
        const { id } = req.params;
        const { arete, nombre, fecha_nacimiento, raza, estado, observaciones, duenos } = req.body;
        
        // Determinar el estado (usar el actual si no se proporciona)
        let finalEstado = estado;
        if (!finalEstado) {
            const currentCerda = db.prepare("SELECT estado FROM cerda WHERE id = ?").get(id);
            finalEstado = currentCerda ? currentCerda.estado : 'activa';
        }

        let updateQuery = "UPDATE cerda SET arete = ?, nombre = ?, fecha_nacimiento = ?, raza = ?, estado = ?, observaciones = ?, fecha_modificacion = CURRENT_TIMESTAMP";
        const params = [arete, nombre, fecha_nacimiento, raza, finalEstado, observaciones];

        if (req.file) {
            updateQuery += ", imagen_url = ?";
            params.push(`/uploads/cerdas/${req.file.filename}`);
        }

        updateQuery += " WHERE id = ?";
        params.push(id);

        db.prepare(updateQuery).run(...params);

        // Actualizar dueños
        if (duenos !== undefined) {
            // Eliminar dueños anteriores
            db.prepare("DELETE FROM propiedad_animal WHERE animal_id = ? AND tipo_animal = 'cerda'").run(id);
            
            // Insertar nuevos dueños
            let duenosArray = Array.isArray(duenos) ? duenos : [duenos];
            if (typeof duenos === 'string' && duenos.includes(',')) {
                duenosArray = duenos.split(',').map(id => id.trim());
            }

            const stmtDueno = db.prepare("INSERT INTO propiedad_animal (dueno_id, tipo_animal, animal_id) VALUES (?, 'cerda', ?)");
            duenosArray.forEach(dId => {
                if (dId) stmtDueno.run(dId, id);
            });
        }

        res.json({ message: 'Actualizado correctamente' });
    } catch (error) {
        console.error('Error updateCerda:', error);
        res.status(500).json({ error: 'Error al actualizar' });
    }
};

const deactivateCerda = async (req, res) => {
    try {
        const { id } = req.params;
        const { motivo } = req.body; // 'muerta', 'retirada' (matadero)

        db.prepare("UPDATE cerda SET estado = ?, activo = 0 WHERE id = ?").run(motivo, id);
        res.json({ message: 'Estado actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al desactivar' });
    }
};

const getSummary = async (req, res) => {
    try {
        const total = db.prepare("SELECT COUNT(*) as total FROM cerda WHERE activo = 1").get().total;
        const gestacion = db.prepare("SELECT COUNT(*) as total FROM cerda WHERE estado = 'gestante' AND activo = 1").get().total;
        const descanso = db.prepare("SELECT COUNT(*) as total FROM cerda WHERE estado = 'descanso' AND activo = 1").get().total;
        
        // Índice promedio (lechones/parto) - simplificado
        const indiceResult = db.prepare("SELECT AVG(lechones_vivos) as avg FROM paricion").get();
        const indice = indiceResult.avg ? parseFloat(indiceResult.avg).toFixed(1) : "0.0";

        res.json({ total, gestacion, descanso, indice });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener resumen' });
    }
};

module.exports = {
    getCerdas,
    getCerdaById,
    createCerda,
    updateCerda,
    deactivateCerda,
    getSummary
};
