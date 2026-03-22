const db = require('../config/database');

const getCochinitos = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', estado = '', sexo = '', fecha_inicio, fecha_fin, tab = 'activos', paricion_id, procedencia } = req.query;
        const pageInt = parseInt(page);
        const limitInt = parseInt(limit);
        const offset = (pageInt - 1) * limitInt;
        
        let baseQuery = `
            FROM cochinito co
            LEFT JOIN cerda c ON co.cerda_id = c.id
            WHERE co.activo = 1
        `;
        const params = [];
        
        if (procedencia) {
            baseQuery += " AND co.procedencia = ?";
            params.push(procedencia);
        }

        if (tab === 'muertos') {
            baseQuery += " AND co.estado = 'muerto'";
        } else if (tab === 'activos') {
            baseQuery += " AND co.estado != 'muerto'";
        }

        if (search) {
            baseQuery += " AND (co.arete LIKE ? OR c.arete LIKE ? OR c.nombre LIKE ?)";
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (estado && tab !== 'muertos') {
            baseQuery += " AND co.estado = ?";
            params.push(estado);
        }

        if (sexo) {
            baseQuery += " AND co.sexo = ?";
            params.push(sexo);
        }

        if (fecha_inicio) {
            baseQuery += " AND co.fecha_nacimiento >= ?";
            params.push(fecha_inicio);
        }

        if (fecha_fin) {
            baseQuery += " AND co.fecha_nacimiento <= ?";
            params.push(fecha_fin);
        }

        // Obtener el total para paginación
        const countQuery = `SELECT COUNT(*) as total ${baseQuery}`;
        const total = db.prepare(countQuery).get(...params).total;

        // Obtener los datos paginados
        const dataQuery = `
            SELECT co.*, c.arete as cerda_arete, c.nombre as cerda_nombre
            ${baseQuery}
            ORDER BY co.fecha_creacion DESC
            LIMIT ? OFFSET ?
        `;
        
        const data = db.prepare(dataQuery).all(...params, limitInt, offset);
        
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
        console.error('Error in getCochinitos:', error);
        res.status(500).json({ error: 'Error al obtener cochinitos' });
    }
};

const getCochinitoById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = db.prepare(`
            SELECT co.*, c.arete as cerda_arete, c.nombre as cerda_nombre
            FROM cochinito co
            JOIN cerda c ON co.cerda_id = c.id
            WHERE co.id = ?
        `).get(id);
        
        if (!data) return res.status(404).json({ error: 'No encontrado' });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener detalle' });
    }
};

const createCochinito = async (req, res) => {
    try {
        const { arete, cerda_id, fecha_nacimiento, peso_nacimiento, sexo, observaciones, procedencia = 'Granja Ruest' } = req.body;
        
        let paricion_id_final = null;
        let padrillo_id_final = null;

        // Si es de nuestra granja, intentamos vincularlo a un parto
        if (procedencia === 'Granja Ruest') {
            const paricion = db.prepare(`
                SELECT id, padrillo_id 
                FROM paricion 
                WHERE cerda_id = ? 
                ORDER BY fecha_parto DESC 
                LIMIT 1
            `).get(cerda_id);

            if (paricion) {
                paricion_id_final = paricion.id;
                padrillo_id_final = paricion.padrillo_id;
            } else if (cerda_id) {
                return res.status(400).json({ 
                    error: 'Esta madre no tiene registros de parto. Si el lechón es comprado o de otra granja, cambie la procedencia.' 
                });
            }
        }

        const stmt = db.prepare(`
            INSERT INTO cochinito (
                arete, cerda_id, paricion_id, padrillo_id, 
                fecha_nacimiento, peso_nacimiento, peso_actual, 
                sexo, estado, observaciones, procedencia, creado_por_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'lactando', ?, ?, ?)
        `);

        const result = stmt.run(
            arete || null, 
            cerda_id || null, 
            paricion_id_final, 
            padrillo_id_final, 
            fecha_nacimiento, 
            peso_nacimiento, 
            peso_nacimiento, 
            sexo, 
            observaciones,
            procedencia,
            req.user.id
        );
        
        res.status(201).json({ id: result.lastInsertRowid, message: 'Cochinito registrado correctamente' });
    } catch (error) {
        console.error('Error in createCochinito:', error);
        let errorMessage = 'Error al registrar cochinito';
        if (error.message.includes('UNIQUE constraint failed')) {
            errorMessage = 'El arete ya existe en el sistema';
        } else if (error.message.includes('NOT NULL constraint failed')) {
            errorMessage = 'Faltan datos obligatorios (vinculación con el parto)';
        }
        res.status(500).json({ error: errorMessage + ': ' + error.message });
    }
};

const updateCochinito = async (req, res) => {
    const transaction = db.transaction((data) => {
        const { id, arete, estado, sexo, observaciones, usuario_id } = data;
        
        // Obtener valores anteriores para auditoria
        const anterior = db.prepare("SELECT * FROM cochinito WHERE id = ?").get(id);
        if (!anterior) throw new Error('Cochinito no encontrado');

        // Actualizar
        db.prepare(`
            UPDATE cochinito 
            SET arete = ?, estado = ?, sexo = ?, observaciones = ?, fecha_modificacion = CURRENT_TIMESTAMP 
            WHERE id = ?
        `).run(arete, estado, sexo, observaciones, id);

        // Registrar en auditoria si hubo cambios importantes
        const cambios = {};
        if (anterior.arete !== arete) cambios.arete = arete;
        if (anterior.estado !== estado) cambios.estado = estado;

        if (Object.keys(cambios).length > 0) {
            db.prepare(`
                INSERT INTO auditoria (usuario_id, accion, nombre_tabla, registro_id, valores_anteriores, valores_nuevos)
                VALUES (?, 'ACTUALIZAR', 'cochinito', ?, ?, ?)
            `).run(
                usuario_id, 
                id, 
                JSON.stringify({ arete: anterior.arete, estado: anterior.estado }), 
                JSON.stringify(cambios)
            );
        }

        return true;
    });

    try {
        transaction({ ...req.body, id: req.params.id, usuario_id: req.user.id });
        res.json({ message: 'Cochinito actualizado correctamente' });
    } catch (error) {
        console.error('Error in updateCochinito:', error);
        res.status(500).json({ error: 'Error al actualizar: ' + error.message });
    }
};

const registerPeso = async (req, res) => {
    const transaction = db.transaction((data) => {
        const { id, fecha_pesaje, peso, tipo_medicion, observaciones, usuario_id } = data;

        // 1. Insertar en registro_peso
        db.prepare(`
            INSERT INTO registro_peso (tipo_animal, animal_id, fecha_pesaje, peso, tipo_medicion, observaciones, creado_por_id)
            VALUES ('cochinito', ?, ?, ?, ?, ?, ?)
        `).run(id, fecha_pesaje, peso, tipo_medicion, observaciones, usuario_id);

        // 2. Actualizar peso_actual en cochinito
        db.prepare("UPDATE cochinito SET peso_actual = ?, fecha_modificacion = CURRENT_TIMESTAMP WHERE id = ?")
          .run(peso, id);

        return true;
    });

    try {
        transaction({ ...req.body, id: req.params.id, usuario_id: req.user.id });
        res.json({ message: 'Peso registrado correctamente' });
    } catch (error) {
        console.error('Error in registerPeso:', error);
        res.status(500).json({ error: 'Error al registrar peso' });
    }
};

const getHistory = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Historial de pesos
        const pesos = db.prepare(`
            SELECT * FROM registro_peso 
            WHERE tipo_animal = 'cochinito' AND animal_id = ? 
            ORDER BY fecha_pesaje ASC
        `).all(id);

        // Historial de cambios (auditoria)
        const auditoria = db.prepare(`
            SELECT a.*, u.nombre_usuario 
            FROM auditoria a
            LEFT JOIN usuario u ON a.usuario_id = u.id
            WHERE a.nombre_tabla = 'cochinito' AND a.registro_id = ?
            ORDER BY a.fecha_hora DESC
        `).all(id);

        res.json({ pesos, auditoria });
    } catch (error) {
        console.error('Error in getHistory:', error);
        res.status(500).json({ error: 'Error al obtener historial' });
    }
};

const getSummary = async (req, res) => {
    try {
        const total = db.prepare("SELECT COUNT(*) as count FROM cochinito WHERE activo = 1").get().count;
        const lactando = db.prepare("SELECT COUNT(*) as count FROM cochinito WHERE activo = 1 AND estado = 'lactando'").get().count;
        const destetados = db.prepare("SELECT COUNT(*) as count FROM cochinito WHERE activo = 1 AND estado = 'destetado'").get().count;
        const peso_promedio = db.prepare("SELECT AVG(peso_actual) as avg FROM cochinito WHERE activo = 1").get().avg || 0;

        res.json({
            total,
            lactando,
            destetados,
            peso_promedio: parseFloat(peso_promedio.toFixed(2))
        });
    } catch (error) {
        console.error('Error in getSummary:', error);
        res.status(500).json({ error: 'Error al obtener resumen' });
    }
};

module.exports = {
    getCochinitos,
    getCochinitoById,
    createCochinito,
    updateCochinito,
    registerPeso,
    getHistory,
    getSummary
};
