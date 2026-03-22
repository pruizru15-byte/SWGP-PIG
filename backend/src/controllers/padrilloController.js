const db = require('../config/database');

const getPadrillos = async (req, res) => {
    try {
        const { page = 1, limit = 5, search = '', raza = '', estado = '' } = req.query;
        const pageInt = parseInt(page);
        const limitInt = parseInt(limit);
        const offset = (pageInt - 1) * limitInt;

        let query = `
            SELECT p.*, GROUP_CONCAT(d.nombre_completo, ', ') as duenos_nombres
            FROM padrillo p
            LEFT JOIN propiedad_animal pa ON p.id = pa.animal_id AND pa.tipo_animal = 'padrillo' AND pa.activo = 1
            LEFT JOIN dueno d ON pa.dueno_id = d.id
            WHERE p.activo = 1
        `;
        const params = [];

        if (search) {
            query += " AND (p.arete LIKE ? OR p.nombre LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        if (raza) {
            query += " AND p.raza = ?";
            params.push(raza);
        }

        if (estado) {
            query += " AND p.estado = ?";
            params.push(estado);
        }

        query += " GROUP BY p.id";

        // Total count for pagination
        const countQueryTotal = `SELECT COUNT(DISTINCT p.id) as total FROM padrillo p WHERE p.activo = 1 ${search ? 'AND (p.arete LIKE ? OR p.nombre LIKE ?)' : ''} ${raza ? 'AND p.raza = ?' : ''} ${estado ? 'AND p.estado = ?' : ''}`;
        const countParams = [...params];
        const totalResult = db.prepare(countQueryTotal).get(...countParams);
        const total = totalResult ? totalResult.total : 0;

        // Final query with pagination
        query += " ORDER BY p.fecha_creacion DESC LIMIT ? OFFSET ?";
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
        console.error('Error in getPadrillos:', error);
        res.status(500).json({ error: 'Error al obtener padrillos' });
    }
};

const getPadrilloById = async (req, res) => {
    try {
        const { id } = req.params;
        const padrillo = db.prepare("SELECT * FROM padrillo WHERE id = ?").get(id);

        if (!padrillo) return res.status(404).json({ error: 'Padrillo no encontrado' });

        // Obtener dueños
        const duenos = db.prepare(`
            SELECT d.* FROM dueno d
            JOIN propiedad_animal pa ON d.id = pa.dueno_id
            WHERE pa.tipo_animal = 'padrillo' AND pa.animal_id = ? AND pa.activo = 1
        `).all(id);

        res.json({ ...padrillo, duenos });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener detalle' });
    }
};

const createPadrillo = async (req, res) => {
    try {
        const { arete, nombre, fecha_nacimiento, raza, procedencia, peso_actual, observaciones, duenos, tasa_fertilidad } = req.body;
        const imagen_url = req.file ? `/uploads/padrillos/${req.file.filename}` : null;

        const stmt = db.prepare(`
            INSERT INTO padrillo (arete, nombre, fecha_nacimiento, raza, procedencia, peso_actual, observaciones, imagen_url, creado_por_id, tasa_fertilidad, estado)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            arete, 
            nombre || null, 
            fecha_nacimiento, 
            raza || null, 
            procedencia || null, 
            peso_actual || 0, 
            observaciones || null, 
            imagen_url, 
            req.user.id,
            tasa_fertilidad || 0,
            'activo'
        );
        const padrilloId = result.lastInsertRowid;

        // Insertar dueños
        if (duenos) {
            const duenosArray = Array.isArray(duenos) 
                ? duenos 
                : (typeof duenos === 'string' ? duenos.split(',').filter(Boolean) : [duenos]);
                
            const stmtDueno = db.prepare("INSERT INTO propiedad_animal (dueno_id, tipo_animal, animal_id) VALUES (?, 'padrillo', ?)");
            duenosArray.forEach(dId => {
                if(dId) stmtDueno.run(dId, padrilloId);
            });
        }

        res.status(201).json({ id: padrilloId, message: 'Padrillo creado exitosamente' });
    } catch (error) {
        console.error('Error createPadrillo:', error);
        res.status(500).json({ error: 'Error al crear padrillo (verifica si el arete ya existe)' });
    }
};

const updatePadrillo = async (req, res) => {
    try {
        const { id } = req.params;
        const { arete, nombre, fecha_nacimiento, raza, estado, observaciones, tasa_fertilidad, peso_actual, duenos } = req.body;
        
        let updateQuery = "UPDATE padrillo SET arete = ?, nombre = ?, fecha_nacimiento = ?, raza = ?, estado = ?, observaciones = ?, tasa_fertilidad = ?, peso_actual = ?, fecha_modificacion = CURRENT_TIMESTAMP";
        const params = [
            arete, 
            nombre || null, 
            fecha_nacimiento, 
            raza || null, 
            estado || 'activo', 
            observaciones || null, 
            tasa_fertilidad || 0,
            peso_actual || 0
        ];

        if (req.file) {
            updateQuery += ", imagen_url = ?";
            params.push(`/uploads/padrillos/${req.file.filename}`);
        }

        updateQuery += " WHERE id = ?";
        params.push(id);

        // Transactional update
        const transaction = db.transaction(() => {
            db.prepare(updateQuery).run(...params);

            // Update owners: Remove old ones and add new ones
            db.prepare("DELETE FROM propiedad_animal WHERE tipo_animal = 'padrillo' AND animal_id = ?").run(id);
            
            if (duenos) {
                const duenosArray = Array.isArray(duenos) 
                    ? duenos 
                    : (typeof duenos === 'string' ? duenos.split(',').filter(Boolean) : [duenos]);
                    
                const stmtDueno = db.prepare("INSERT INTO propiedad_animal (dueno_id, tipo_animal, animal_id) VALUES (?, 'padrillo', ?)");
                duenosArray.forEach(dId => {
                    if (dId) stmtDueno.run(dId, id);
                });
            }
        });

        transaction();

        res.json({ message: 'Actualizado correctamente' });
    } catch (error) {
        console.error('Error updatePadrillo:', error);
        res.status(500).json({ error: 'Error al actualizar' });
    }
};

const deactivatePadrillo = async (req, res) => {
    try {
        const { id } = req.params;
        const { motivo } = req.body; // 'muerto', 'retirado', 'vendido'

        db.prepare("UPDATE padrillo SET estado = ?, activo = 0 WHERE id = ?").run(motivo, id);
        res.json({ message: 'Estado actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al desactivar' });
    }
};

const getSummary = async (req, res) => {
    try {
        const total = db.prepare("SELECT COUNT(*) as total FROM padrillo WHERE activo = 1").get().total;
        const activos = db.prepare("SELECT COUNT(*) as total FROM padrillo WHERE estado = 'activo' AND activo = 1").get().total;
        const descanso = db.prepare("SELECT COUNT(*) as total FROM padrillo WHERE estado = 'descanso' AND activo = 1").get().total;
        
        const fertilidadResult = db.prepare("SELECT AVG(tasa_fertilidad) as avg FROM padrillo WHERE activo = 1").get();
        const fertilidad = fertilidadResult.avg ? parseFloat(fertilidadResult.avg).toFixed(1) : "0.0";

        res.json({ total, activos, descanso, fertilidad });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener resumen' });
    }
};

module.exports = {
    getPadrillos,
    getPadrilloById,
    createPadrillo,
    updatePadrillo,
    deactivatePadrillo,
    getSummary
};
