const db = require('../config/database');

// Obtener todas las compras con el nombre del proveedor (JOIN)
exports.getAll = (req, res) => {
    try {
        const query = `
            SELECT 
                c.*, 
                p.razon_social AS proveedor_nombre 
            FROM compras c
            JOIN proveedores p ON c.proveedor_id = p.id
            ORDER BY c.fecha DESC, c.fecha_creacion DESC
        `;
        const compras = db.prepare(query).all();
        res.json(compras);
    } catch (error) {
        console.error('Error al obtener compras:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// Crear una nueva compra con cálculo de total automático
exports.create = (req, res) => {
    try {
        const {
            proveedor_id,
            fecha,
            tipo_alimento_id,
            descripcion,
            cantidad,
            precio_unitario,
            metodo_pago,
            nro_comprobante,
            observaciones
        } = req.body;

        const creado_por_id = req.usuario?.id || null;

        // Requisito: Calcular automáticamente el total
        const total = (cantidad || 0) * (precio_unitario || 0);

        const query = `
            INSERT INTO compras (
                proveedor_id, fecha, tipo_alimento_id, descripcion, 
                cantidad, precio_unitario, total, metodo_pago, 
                nro_comprobante, observaciones, creado_por_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const stmt = db.prepare(query);
        const info = stmt.run(
            proveedor_id, fecha, tipo_alimento_id, descripcion,
            cantidad, precio_unitario, total, metodo_pago,
            nro_comprobante, observaciones, creado_por_id
        );

        res.status(201).json({
            message: 'Compra registrada exitosamente',
            id: info.lastInsertRowid,
            total_calculado: total
        });
    } catch (error) {
        console.error('Error al crear compra:', error);
        res.status(500).json({ error: 'Error al registrar la compra' });
    }
};

// Obtener compras filtradas por un proveedor específico
exports.getByProveedor = (req, res) => {
    try {
        const { proveedorId } = req.params;
        const query = `
            SELECT c.*, p.razon_social AS proveedor_nombre
            FROM compras c
            JOIN proveedores p ON c.proveedor_id = p.id
            WHERE c.proveedor_id = ?
            ORDER BY c.fecha DESC
        `;
        const compras = db.prepare(query).all(proveedorId);
        res.json(compras);
    } catch (error) {
        console.error('Error al obtener compras por proveedor:', error);
        res.status(500).json({ error: 'Error al filtrar compras' });
    }
};