const db = require('../config/database');

const registrarPela = async (req, res) => {
    const transaction = db.transaction((data) => {
        const { 
            cochinito_id, fecha, peso_vivo, peso_carcasa, 
            peso_brazo1, peso_brazo2, peso_pierna1, peso_pierna2, 
            peso_columna, peso_cabeza, precio_kilo_referencia, observaciones, usuario_id 
        } = data;

        // 1. Verificar el cochinito
        const cochinito = db.prepare("SELECT * FROM cochinito WHERE id = ?").get(cochinito_id);
        if (!cochinito) throw new Error('Cochinito no encontrado');

        // 2. Insertar en matadero_pela
        const stmt = db.prepare(`
            INSERT INTO matadero_pela (
                cochinito_id, fecha, peso_vivo, peso_carcasa, 
                peso_brazo1, peso_brazo2, peso_pierna1, peso_pierna2, 
                peso_columna, peso_cabeza, precio_kilo_referencia, observaciones, creado_por_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const result = stmt.run(
            cochinito_id, fecha || new Date().toISOString().split('T')[0], 
            peso_vivo, peso_carcasa, 
            peso_brazo1, peso_brazo2, peso_pierna1, peso_pierna2, 
            peso_columna || 0, peso_cabeza, precio_kilo_referencia, 
            observaciones, usuario_id
        );

        // 3. Actualizar estado del cochinito a 'muerto' con causa 'Faenado localmente (Pela)'
        // Usamos 'muerto' porque el ingreso no va por precio_venta del cochinito entero, sino por partes.
        db.prepare(`
            UPDATE cochinito 
            SET estado = 'muerto', 
                fecha_muerte = ?, 
                causa_muerte = 'Faenado localmente (Pela)', 
                observaciones = ?,
                fecha_modificacion = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(fecha || new Date().toISOString().split('T')[0], 'Ficha de Pela Registrada', cochinito_id);

        return result.lastInsertRowid;
    });

    try {
        const pelaId = transaction({ ...req.body, usuario_id: req.user.id });
        res.status(201).json({ id: pelaId, message: 'Pela registrada correctamente' });
    } catch (error) {
        console.error('Error in registrarPela:', error);
        res.status(500).json({ error: 'Error al registrar pela: ' + error.message });
    }
};

const getPelas = async (req, res) => {
    try {
        const query = `
            SELECT p.*, c.arete as cochinito_arete, 
                   (SELECT SUM(monto_total) FROM matadero_pela_venta WHERE pela_id = p.id) as total_ventas
            FROM matadero_pela p
            JOIN cochinito c ON p.cochinito_id = c.id
            ORDER BY p.fecha DESC
        `;
        const pelas = db.prepare(query).all();

        // Enriquecer con ventas para el reporte masivo
        const data = pelas.map(p => {
            const ventas = db.prepare("SELECT * FROM matadero_pela_venta WHERE pela_id = ?").all(p.id);
            return { ...p, ventas };
        });

        res.json(data);
    } catch (error) {
        console.error('Error in getPelas:', error);
        res.status(500).json({ error: 'Error al obtener registros de pela' });
    }
};

const getPendientesPela = async (req, res) => {
    try {
        const query = `
            SELECT co.*, c.arete as cerda_arete, c.nombre as cerda_nombre
            FROM cochinito co
            JOIN cerda c ON co.cerda_id = c.id
            WHERE co.estado = 'muerto' 
            AND co.observaciones LIKE '%Pela%'
            AND co.id NOT IN (SELECT cochinito_id FROM matadero_pela)
        `;
        const data = db.prepare(query).all();
        res.json(data);
    } catch (error) {
        console.error('Error in getPendientesPela:', error);
        res.status(500).json({ error: 'Error al obtener pendientes de pela' });
    }
};

const getPelaById = async (req, res) => {
    try {
        const { id } = req.params;
        const pela = db.prepare(`
            SELECT p.*, c.arete as cochinito_arete
            FROM matadero_pela p
            JOIN cochinito c ON p.cochinito_id = c.id
            WHERE p.id = ?
        `).get(id);

        if (!pela) return res.status(404).json({ error: 'Registro no encontrado' });

        const ventas = db.prepare(`
            SELECT * FROM matadero_pela_venta WHERE pela_id = ? ORDER BY fecha_venta DESC
        `).all(id);

        res.json({ ...pela, ventas });
    } catch (error) {
        console.error('Error in getPelaById:', error);
        res.status(500).json({ error: 'Error al obtener detalle de pela' });
    }
};

const registrarVentaParte = async (req, res) => {
    try {
        const { id } = req.params; // pela_id
        const { cliente_nombre, parte, kilos_vendidos, precio_kilo, monto_pagado } = req.body;

        const monto_total = parseFloat(kilos_vendidos) * parseFloat(precio_kilo);
        const pagado = parseFloat(monto_pagado || 0);
        let estado_pago = 'debe';
        if (pagado >= monto_total) estado_pago = 'pagado';
        else if (pagado > 0) estado_pago = 'parcial';

        const result = db.prepare(`
            INSERT INTO matadero_pela_venta (
                pela_id, cliente_nombre, parte, kilos_vendidos, precio_kilo, monto_total, monto_pagado, estado_pago
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, cliente_nombre, parte, kilos_vendidos, precio_kilo, monto_total, pagado, estado_pago);

        res.status(201).json({ id: result.lastInsertRowid, message: 'Venta registrada correctamente' });
    } catch (error) {
        console.error('Error in registrarVentaParte:', error);
        res.status(500).json({ error: 'Error al registrar venta de parte' });
    }
};

const getBalance = async (req, res) => {
    try {
        const { id } = req.params;
        
        const pela = db.prepare("SELECT * FROM matadero_pela WHERE id = ?").get(id);
        if (!pela) return res.status(404).json({ error: 'Registro no encontrado' });

        const ventas = db.prepare("SELECT SUM(monto_total) as total_generado, SUM(kilos_vendidos) as kilos_total FROM matadero_pela_venta WHERE pela_id = ?").get(id);
        
        const ingreso_real = ventas.total_generado || 0;
        const kilos_vendidos = ventas.kilos_total || 0;
        
        // Simulación venta entero
        const venta_entero_estimado = (pela.peso_vivo || 0) * (pela.precio_kilo_referencia || 0);

        const diferencia = ingreso_real - venta_entero_estimado;

        res.json({
            ingreso_pela: ingreso_real,
            kilos_vendidos_pela: kilos_vendidos,
            venta_entero_estimado: venta_entero_estimado,
            diferencia: diferencia, // Positivo = ganó más pelando, Negativo = perdió dinero pelando
            rentabilidad: venta_entero_estimado > 0 ? ((diferencia / venta_entero_estimado) * 100).toFixed(2) : 0
        });

    } catch (error) {
        console.error('Error in getBalance:', error);
        res.status(500).json({ error: 'Error al calcular balance' });
    }
};

const updatePagoVenta = async (req, res) => {
    try {
        const { ventaId } = req.params;
        const { monto_adicional } = req.body;

        const venta = db.prepare("SELECT * FROM matadero_pela_venta WHERE id = ?").get(ventaId);
        if (!venta) return res.status(404).json({ error: 'Venta no encontrada' });

        const nuevo_pagado = venta.monto_pagado + parseFloat(monto_adicional);
        let estado_pago = 'debe';
        if (nuevo_pagado >= venta.monto_total) estado_pago = 'pagado';
        else if (nuevo_pagado > 0) estado_pago = 'parcial';

        db.prepare(`
            UPDATE matadero_pela_venta 
            SET monto_pagado = ?, estado_pago = ? 
            WHERE id = ?
        `).run(nuevo_pagado, estado_pago, ventaId);

        res.json({ message: 'Pago actualizado' });
    } catch (error) {
        console.error('Error in updatePagoVenta:', error);
        res.status(500).json({ error: 'Error al actualizar pago' });
    }
}

module.exports = {
    registrarPela,
    getPelas,
    getPelaById,
    registrarVentaParte,
    getBalance,
    updatePagoVenta,
    getPendientesPela
};
