const db = require('../config/database');

// Obtener todos los proveedores ordenados por fecha de creación
exports.getAll = (req, res) => {
    try {
        const query = `SELECT * FROM proveedores WHERE activo = 1 ORDER BY fecha_creacion DESC`;
        const proveedores = db.prepare(query).all();
        res.json(proveedores);
    } catch (error) {
        console.error('Error al obtener proveedores:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// Obtener un proveedor por ID
exports.getById = (req, res) => {
    try {
        const { id } = req.params;
        const query = `SELECT * FROM proveedores WHERE id = ? AND activo = 1`;
        const proveedor = db.prepare(query).get(id);

        if (!proveedor) {
            return res.status(404).json({ error: 'Proveedor no encontrado' });
        }

        res.json(proveedor);
    } catch (error) {
        console.error('Error al obtener el proveedor:', error);
        res.status(500).json({ error: 'Error al obtener el detalle del proveedor' });
    }
};

// Crear un nuevo proveedor
exports.create = (req, res) => {
    try {
        const { razon_social, ruc, telefono, email, direccion, categoria } = req.body;
        const creado_por_id = req.usuario?.id || null; // Extraído del authMiddleware

        const query = `
            INSERT INTO proveedores (razon_social, ruc, telefono, email, direccion, categoria, creado_por_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const stmt = db.prepare(query);
        const info = stmt.run(razon_social, ruc, telefono, email, direccion, categoria, creado_por_id);

        res.status(201).json({
            message: 'Proveedor creado exitosamente',
            id: info.lastInsertRowid
        });
    } catch (error) {
        console.error('Error al crear proveedor:', error);
        res.status(500).json({ error: 'Error al registrar el proveedor' });
    }
};

// Actualizar un proveedor existente
exports.update = (req, res) => {
    try {
        const { id } = req.params;
        const { razon_social, ruc, telefono, email, direccion, categoria, estado } = req.body;

        const query = `
            UPDATE proveedores 
            SET razon_social = ?, ruc = ?, telefono = ?, email = ?, direccion = ?, categoria = ?, estado = ?
            WHERE id = ? AND activo = 1
        `;

        const stmt = db.prepare(query);
        const info = stmt.run(razon_social, ruc, telefono, email, direccion, categoria, estado, id);

        if (info.changes === 0) {
            return res.status(404).json({ error: 'Proveedor no encontrado o no actualizado' });
        }

        res.json({ message: 'Proveedor actualizado correctamente' });
    } catch (error) {
        console.error('Error al actualizar proveedor:', error);
        res.status(500).json({ error: 'Error al actualizar la información del proveedor' });
    }
};

// Eliminación lógica del proveedor (Set activo = 0)
exports.delete = (req, res) => {
    try {
        const { id } = req.params;

        const query = `UPDATE proveedores SET activo = 0 WHERE id = ?`;
        const info = db.prepare(query).run(id);

        if (info.changes === 0) {
            return res.status(404).json({ error: 'Proveedor no encontrado' });
        }

        res.json({ message: 'Proveedor eliminado correctamente' });
    } catch (error) {
        console.error('Error al eliminar proveedor:', error);
        res.status(500).json({ error: 'Error al eliminar el proveedor' });
    }
};