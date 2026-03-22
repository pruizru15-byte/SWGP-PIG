const db = require('../config/database');

const getMedicamentos = async (req, res) => {
    try {
        const { page = 1, limit = 6, search = '', categoria = '' } = req.query;
        const pageInt = parseInt(page);
        const limitInt = parseInt(limit);
        const offset = (pageInt - 1) * limitInt;

        let query = "SELECT * FROM tipo_medicamento WHERE activo = 1";
        const params = [];

        if (categoria) {
            query += " AND categoria = ?";
            params.push(categoria);
        }

        if (search) {
            query += " AND (nombre LIKE ? OR categoria LIKE ? OR marca LIKE ?)";
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        // Total count for pagination
        const countQuery = `
            SELECT COUNT(*) as total 
            FROM tipo_medicamento 
            WHERE activo = 1 
            ${categoria ? 'AND categoria = ?' : ''} 
            ${search ? 'AND (nombre LIKE ? OR categoria LIKE ? OR marca LIKE ?)' : ''}
        `;
        const countParams = [];
        if (categoria) countParams.push(categoria);
        if (search) countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);

        const total = db.prepare(countQuery).get(...countParams).total;

        query += " ORDER BY nombre ASC LIMIT ? OFFSET ?";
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
        console.error('Error in getMedicamentos:', error);
        res.status(500).json({ error: 'Error al obtener medicamentos' });
    }
};

const getMedicamentoById = async (req, res) => {
    try {
        const { id } = req.params;
        const medicamento = db.prepare("SELECT * FROM tipo_medicamento WHERE id = ?").get(id);

        if (!medicamento) return res.status(404).json({ error: 'Medicamento no encontrado' });

        res.json(medicamento);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener detalle' });
    }
};

const createMedicamento = async (req, res) => {
    try {
        const { 
            nombre, 
            categoria, 
            marca, 
            principio_activo, 
            dosis_recomendada, 
            via_administracion, 
            periodo_retiro_dias, 
            precio_unitario 
        } = req.body;

        const stmt = db.prepare(`
            INSERT INTO tipo_medicamento (
                nombre, categoria, marca, principio_activo, 
                dosis_recomendada, via_administracion, 
                periodo_retiro_dias, precio_unitario
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            nombre, categoria, marca, principio_activo, 
            dosis_recomendada, via_administracion, 
            periodo_retiro_dias || 0, precio_unitario || 0
        );

        res.status(201).json({ id: result.lastInsertRowid, message: 'Medicamento creado exitosamente' });
    } catch (error) {
        console.error('Error createMedicamento:', error);
        res.status(500).json({ error: 'Error al crear medicamento' });
    }
};

const updateMedicamento = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            nombre, 
            categoria, 
            marca, 
            principio_activo, 
            dosis_recomendada, 
            via_administracion, 
            periodo_retiro_dias, 
            precio_unitario 
        } = req.body;

        const stmt = db.prepare(`
            UPDATE tipo_medicamento 
            SET nombre = ?, categoria = ?, marca = ?, principio_activo = ?, 
                dosis_recomendada = ?, via_administracion = ?, 
                periodo_retiro_dias = ?, precio_unitario = ?, 
                fecha_modificacion = CURRENT_TIMESTAMP
            WHERE id = ?
        `);

        stmt.run(
            nombre, categoria, marca, principio_activo, 
            dosis_recomendada, via_administracion, 
            periodo_retiro_dias, precio_unitario, 
            id
        );

        res.json({ message: 'Medicamento actualizado correctamente' });
    } catch (error) {
        console.error('Error updateMedicamento:', error);
        res.status(500).json({ error: 'Error al actualizar medicamento' });
    }
};

const deleteMedicamento = async (req, res) => {
    try {
        const { id } = req.params;
        db.prepare("UPDATE tipo_medicamento SET activo = 0 WHERE id = ?").run(id);
        res.json({ message: 'Medicamento eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar medicamento' });
    }
};

module.exports = {
    getMedicamentos,
    getMedicamentoById,
    createMedicamento,
    updateMedicamento,
    deleteMedicamento
};
