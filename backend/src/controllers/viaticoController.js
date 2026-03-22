const db = require('../config/database');

/**
 * Obtener todos los viáticos con información de la compra relacionada
 */
exports.getAll = (req, res) => {
    try {
        const query = `
            SELECT 
                v.*, 
                c.nro_comprobante AS compra_comprobante,
                c.descripcion AS compra_descripcion
            FROM viaticos v
            LEFT JOIN compras c ON v.compra_id = c.id
            ORDER BY v.fecha DESC, v.fecha_creacion DESC
        `;
        const viaticos = db.prepare(query).all();
        res.json(viaticos);
    } catch (error) {
        console.error('Error al obtener todos los viáticos:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * Obtener todos los viáticos asociados a una compra específica
 */
exports.getByCompra = (req, res) => {
    try {
        const { compraId } = req.params;
        const query = `
            SELECT * FROM viaticos 
            WHERE compra_id = ? 
            ORDER BY fecha DESC, fecha_creacion DESC
        `;
        const viaticos = db.prepare(query).all(compraId);
        res.json(viaticos);
    } catch (error) {
        console.error('Error al obtener viáticos por compra:', error);
        res.status(500).json({ error: 'Error al obtener los gastos de viáticos' });
    }
};

/**
 * Registrar un nuevo viático/gasto operativo
 */
exports.create = (req, res) => {
    try {
        const { compra_id, tipo_gasto, monto, fecha, descripcion } = req.body;
        const creado_por_id = req.usuario?.id || null; // Extraído del authMiddleware

        const query = `
            INSERT INTO viaticos (compra_id, tipo_gasto, monto, fecha, descripcion, creado_por_id)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const stmt = db.prepare(query);
        const info = stmt.run(compra_id, tipo_gasto, monto, fecha, descripcion, creado_por_id);

        res.status(201).json({
            message: 'Gasto de viático registrado exitosamente',
            id: info.lastInsertRowid
        });
    } catch (error) {
        console.error('Error al crear viático:', error);
        res.status(500).json({ error: 'Error al registrar el gasto de viático' });
    }
};

/**
 * Eliminar un registro de viático
 */
exports.delete = (req, res) => {
    try {
        const { id } = req.params;

        const query = `DELETE FROM viaticos WHERE id = ?`;
        const info = db.prepare(query).run(id);

        if (info.changes === 0) {
            return res.status(404).json({ error: 'Registro de viático no encontrado' });
        }

        res.json({ message: 'Viático eliminado correctamente' });
    } catch (error) {
        console.error('Error al eliminar viático:', error);
        res.status(500).json({ error: 'Error al intentar eliminar el registro' });
    }
};