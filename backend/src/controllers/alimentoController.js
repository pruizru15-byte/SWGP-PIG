const db = require('../config/database');

const getAlimentos = async (req, res) => {
    try {
        const { search = '', categoria = '' } = req.query;
        let query = "SELECT * FROM tipo_alimento WHERE activo = 1";
        const params = [];

        if (categoria) {
            query += " AND categoria = ?";
            params.push(categoria);
        }

        if (search) {
            query += " AND (nombre LIKE ? OR marca LIKE ? OR proveedor LIKE ?)";
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        query += " ORDER BY nombre ASC";
        const data = db.prepare(query).all(...params);

        res.json(data);
    } catch (error) {
        console.error('Error in getAlimentos:', error);
        res.status(500).json({ error: 'Error al obtener tipos de alimento' });
    }
};

const getAlimentoById = async (req, res) => {
    try {
        const { id } = req.params;
        const alimento = db.prepare("SELECT * FROM tipo_alimento WHERE id = ?").get(id);
        if (!alimento) return res.status(404).json({ error: 'Alimento no encontrado' });
        res.json(alimento);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener detalle del alimento' });
    }
};

const createAlimento = async (req, res) => {
    try {
        const { 
            nombre, marca, categoria, porcentaje_proteina, 
            energia_kcal, proveedor, precio_unitario, unidad_medida 
        } = req.body;

        const stmt = db.prepare(`
            INSERT INTO tipo_alimento (
                nombre, marca, categoria, porcentaje_proteina, 
                energia_kcal, proveedor, precio_unitario, unidad_medida
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            nombre, marca, categoria, porcentaje_proteina || 0, 
            energia_kcal || 0, proveedor, precio_unitario || 0, unidad_medida || 'kg'
        );

        res.status(201).json({ id: result.lastInsertRowid, message: 'Tipo de alimento creado exitosamente' });
    } catch (error) {
        console.error('Error createAlimento:', error);
        res.status(500).json({ error: 'Error al crear tipo de alimento' });
    }
};

const updateAlimento = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            nombre, marca, categoria, porcentaje_proteina, 
            energia_kcal, proveedor, precio_unitario, unidad_medida 
        } = req.body;

        const stmt = db.prepare(`
            UPDATE tipo_alimento 
            SET nombre = ?, marca = ?, categoria = ?, porcentaje_proteina = ?, 
                energia_kcal = ?, proveedor = ?, precio_unitario = ?, unidad_medida = ?,
                fecha_modificacion = CURRENT_TIMESTAMP
            WHERE id = ?
        `);

        stmt.run(
            nombre, marca, categoria, porcentaje_proteina, 
            energia_kcal, proveedor, precio_unitario, unidad_medida, 
            id
        );

        res.json({ message: 'Tipo de alimento actualizado correctamente' });
    } catch (error) {
        console.error('Error updateAlimento:', error);
        res.status(500).json({ error: 'Error al actualizar tipo de alimento' });
    }
};

const deleteAlimento = async (req, res) => {
    try {
        const { id } = req.params;
        db.prepare("UPDATE tipo_alimento SET activo = 0 WHERE id = ?").run(id);
        res.json({ message: 'Tipo de alimento eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar tipo de alimento' });
    }
};

module.exports = {
    getAlimentos,
    getAlimentoById,
    createAlimento,
    updateAlimento,
    deleteAlimento
};
