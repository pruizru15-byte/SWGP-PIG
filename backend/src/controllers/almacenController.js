const db = require('../config/database');

/**
 * Obtener el resumen del almacén: stock total, consumo diario y días disponibles
 */
exports.getResumen = async (req, res) => {
    try {
        // 1. Obtener Stock Total (Suma de compras de alimento)
        const stockResult = db.prepare(`
            SELECT SUM(cantidad) as total 
            FROM compras 
            WHERE tipo_alimento_id IS NOT NULL
        `).get();
        const totalStock = stockResult.total || 0;

        // 2. Obtener tasas de consumo
        const tasas = db.prepare("SELECT tipo_animal, consumo_diario_kg FROM consumo_animales").all();
        const tasaMadre = tasas.find(t => t.tipo_animal === 'Madre')?.consumo_diario_kg || 0;
        const tasaPadrillo = tasas.find(t => t.tipo_animal === 'Padrillo')?.consumo_diario_kg || 0;
        const tasaCochinito = tasas.find(t => t.tipo_animal === 'Cochinito')?.consumo_diario_kg || 0;

        // 3. Contar animales activos
        const countMadres = db.prepare("SELECT COUNT(*) as count FROM cerda WHERE activo = 1").get().count;
        const countPadrillos = db.prepare("SELECT COUNT(*) as count FROM padrillo WHERE activo = 1").get().count;
        const countCochinitos = db.prepare("SELECT COUNT(*) as count FROM cochinito WHERE activo = 1").get().count;

        // 4. Calcular Consumo Diario Total
        const consumoDiario = (countMadres * tasaMadre) + (countPadrillos * tasaPadrillo) + (countCochinitos * tasaCochinito);

        // 5. Calcular Días Disponibles
        const diasDisponibles = consumoDiario > 0 ? (totalStock / consumoDiario) : 0;

        res.json({
            total_stock: parseFloat(totalStock.toFixed(2)),
            consumo_diario: parseFloat(consumoDiario.toFixed(2)),
            dias_disponibles: Math.floor(diasDisponibles),
            detalle_animales: {
                madres: countMadres,
                padrillos: countPadrillos,
                cochinitos: countCochinitos
            }
        });
    } catch (error) {
        console.error('Error al obtener resumen de almacén:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * Obtener listado de compras de alimento con cálculo de duración individual
 */
exports.getDetalleAlimento = async (req, res) => {
    try {
        // Obtenemos el consumo diario actual para el cálculo individual
        const tasas = db.prepare("SELECT tipo_animal, consumo_diario_kg FROM consumo_animales").all();
        const tasaMadre = tasas.find(t => t.tipo_animal === 'Madre')?.consumo_diario_kg || 0;
        const tasaPadrillo = tasas.find(t => t.tipo_animal === 'Padrillo')?.consumo_diario_kg || 0;
        const tasaCochinito = tasas.find(t => t.tipo_animal === 'Cochinito')?.consumo_diario_kg || 0;

        const countMadres = db.prepare("SELECT COUNT(*) as count FROM cerda WHERE activo = 1").get().count;
        const countPadrillos = db.prepare("SELECT COUNT(*) as count FROM padrillo WHERE activo = 1").get().count;
        const countCochinitos = db.prepare("SELECT COUNT(*) as count FROM cochinito WHERE activo = 1").get().count;

        const consumoDiarioTotal = (countMadres * tasaMadre) + (countPadrillos * tasaPadrillo) + (countCochinitos * tasaCochinito);

        const query = `
            SELECT 
                c.id,
                c.fecha,
                c.cantidad,
                c.nro_comprobante,
                ta.nombre as tipo_alimento,
                ta.marca as marca_alimento,
                p.razon_social as proveedor
            FROM compras c
            JOIN tipo_alimento ta ON c.tipo_alimento_id = ta.id
            JOIN proveedores p ON c.proveedor_id = p.id
            WHERE c.tipo_alimento_id IS NOT NULL
            ORDER BY c.fecha DESC
        `;

        const compras = db.prepare(query).all();

        // Enriquecer con cálculo de días
        const data = compras.map(compra => ({
            ...compra,
            dias_duracion: consumoDiarioTotal > 0 ? Math.floor(compra.cantidad / consumoDiarioTotal) : 0
        }));

        res.json(data);
    } catch (error) {
        console.error('Error al obtener detalle de almacén:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};
