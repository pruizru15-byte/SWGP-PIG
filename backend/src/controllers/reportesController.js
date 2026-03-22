const db = require('../config/database');

const getReportesEstrategicos = async (req, res) => {
    try {
        // 1. Censo e Inventario General
        const censo = db.prepare(`
            SELECT 
                SUM(CASE WHEN estado IN ('lactando', 'destetado', 'crecimiento', 'engorde') THEN 1 ELSE 0 END) as total_cochinitos_activos,
                SUM(CASE WHEN estado = 'lactando' THEN 1 ELSE 0 END) as lactando,
                SUM(CASE WHEN estado = 'destetado' THEN 1 ELSE 0 END) as destetado,
                SUM(CASE WHEN estado = 'crecimiento' THEN 1 ELSE 0 END) as crecimiento,
                SUM(CASE WHEN estado = 'engorde' THEN 1 ELSE 0 END) as engorde,
                (SELECT COUNT(*) FROM cerda WHERE estado NOT IN ('retirada', 'vendida', 'muerta')) as madres_activas,
                (SELECT COUNT(*) FROM padrillo WHERE estado NOT IN ('retirado', 'vendido', 'muerto')) as padrillos_activos
            FROM cochinito
        `).get();

        // 2. Proyección de Ventas (Engorde)
        const proyeccionVentas = db.prepare(`
            SELECT 
                COUNT(*) as cantidad_engorde,
                SUM(peso_actual) as kilos_totales_estimados,
                -- Asumimos un precio promedio de mercado S/.15 para proyección si no configuran uno, mejor usar 15 fijo
                SUM(peso_actual * 15) as ingresos_proyectados_s15
            FROM cochinito 
            WHERE estado = 'engorde'
        `).get();

        const eficienciaMadres = db.prepare(`
            SELECT 
                COUNT(*) as total_pariciones,
                COALESCE(SUM(lechones_vivos), 0) as total_nacidos_vivos,
                COALESCE(SUM(lechones_muertos), 0) + COALESCE(SUM(lechones_momificados), 0) as total_perdidas,
                CASE WHEN COUNT(*) > 0 THEN CAST(COALESCE(SUM(lechones_vivos), 0) AS FLOAT) / COUNT(*) ELSE 0 END as promedio_vivos_por_camada
            FROM paricion
        `).get();

        const topCerdas = db.prepare(`
            SELECT c.arete, c.nombre, COUNT(p.id) as num_partos, SUM(p.lechones_vivos) as total_hijos_vivos
            FROM cerda c
            LEFT JOIN paricion p ON c.id = p.cerda_id
            WHERE c.estado NOT IN ('retirada', 'vendida', 'muerta')
            GROUP BY c.id
            ORDER BY total_hijos_vivos DESC
            LIMIT 5
        `).all();

        // 4. Eficiencia de Sementales (Padrillos)
        const eficienciaPadrillos = db.prepare(`
            SELECT p.arete, p.nombre, COUNT(par.id) as servicios_con_exito, SUM(par.lechones_vivos) as total_hijos
            FROM padrillo p
            LEFT JOIN paricion par ON p.id = par.padrillo_id
            WHERE p.estado NOT IN ('retirado', 'vendido', 'muerto')
            GROUP BY p.id
            ORDER BY total_hijos DESC
        `).all();

        // 5. Índice de Mortalidad y Causas
        const mortalidad = db.prepare(`
            SELECT causa_muerte, COUNT(*) as cantidad
            FROM cochinito
            WHERE estado = 'muerto' AND causa_muerte != 'Faenado localmente (Pela)'
            GROUP BY causa_muerte
            ORDER BY cantidad DESC
            LIMIT 5
        `).all();
        
        const totalMuertos = db.prepare(`SELECT COUNT(*) as total FROM cochinito WHERE estado = 'muerto' AND causa_muerte != 'Faenado localmente (Pela)'`).get().total;

        // 6. Consumo y Costo de Alimentación
        // Placeholder check if tables exist, if not return empty wrapper
        let costosAlimentacion = { total_kg: 0, costo_estimado: 0 };
        try {
            costosAlimentacion = db.prepare(`
                SELECT 
                    COALESCE(SUM(cantidad), 0) as total_kg,
                    COALESCE(SUM(costo_estimado), 0) as costo_estimado
                FROM registro_alimentacion
            `).get();
        } catch(e) { /* table might not exist yet if they haven't used the module */ }

        // 7. Control Sanitario
        let costosSanidad = { total_tratamientos: 0, costo_estimado: 0 };
        try {
            costosSanidad = db.prepare(`
                SELECT 
                    COUNT(*) as total_tratamientos,
                    COALESCE(SUM(costo), 0) as costo_estimado
                FROM registro_sanitario
            `).get();
        } catch(e) {}

        // 8. Rentabilidad Comparativa (Venta Entero vs Pela)
        const rentabilidadPela = db.prepare(`
            SELECT 
                COUNT(*) as total_pelas,
                SUM((SELECT SUM(monto_total) FROM matadero_pela_venta WHERE pela_id = p.id)) as ingreso_real_pelas,
                SUM(p.peso_vivo * p.precio_kilo_referencia) as venta_entera_estimada,
                SUM((SELECT SUM(monto_total) FROM matadero_pela_venta WHERE pela_id = p.id)) - SUM(p.peso_vivo * p.precio_kilo_referencia) as ganancia_extra_por_pelar
            FROM matadero_pela p
        `).get();

        // 9. Cuentas por Cobrar (Deudores Activos)
        const deudoresPela = db.prepare(`
            SELECT 
                cliente_nombre,
                SUM(monto_total - monto_pagado) as deuda_pendiente,
                COUNT(*) as cantidad_compras_debiendo,
                MAX(fecha_venta) as ultima_compra
            FROM matadero_pela_venta
            WHERE estado_pago != 'pagado'
            GROUP BY cliente_nombre
            ORDER BY deuda_pendiente DESC
            LIMIT 10
        `).all();

        const totalDeuda = db.prepare(`
            SELECT COALESCE(SUM(monto_total - monto_pagado), 0) as total FROM matadero_pela_venta WHERE estado_pago != 'pagado'
        `).get().total;

        // 10. Flujo de Caja (General) - Ingresos Reales vs Gastos Reales
        // Ingresos Reales = Solo lo que se ha pagado en matadero_pela_venta + ventas de cochinitos (entero en pie)
        const ingresosPelaReal = db.prepare(`SELECT COALESCE(SUM(monto_pagado), 0) as total FROM matadero_pela_venta`).get().total;
        const ingresosAnimalesPie = db.prepare(`SELECT COALESCE(SUM(precio_venta), 0) as total FROM cochinito WHERE estado = 'vendido'`).get().total;
        
        // Egresos Reales = Compras de alimento (ya pagadas o registradas) + Compras de medicamentos
        const egresosComidaReal = db.prepare(`SELECT COALESCE(SUM(total), 0) as total FROM compras WHERE tipo_alimento_id IS NOT NULL`).get().total;
        const egresosSanidadEstimado = (costosSanidad?.costo_estimado || 0);

        const totalIngresos = ingresosPelaReal + ingresosAnimalesPie;
        const totalEgresos = egresosComidaReal + egresosSanidadEstimado;

        const flujoCaja = {
            ingresos: totalIngresos,
            egresos: totalEgresos,
            balance: totalIngresos - totalEgresos,
            detalle: {
                ingresos_ventas_pie: ingresosAnimalesPie,
                ingresos_ventas_carne: ingresosPelaReal,
                egresos_comida: egresosComidaReal,
                egresos_sanidad: egresosSanidadEstimado
            }
        };

        res.json({
            censo,
            proyeccionVentas,
            eficienciaMadres,
            topCerdas,
            eficienciaPadrillos,
            mortalidad,
            totalMuertos,
            costosAlimentacion,
            costosSanidad,
            rentabilidadPela,
            deudoresPela,
            totalDeuda,
            flujoCaja
        });

    } catch (error) {
        console.error('Error fetching dashboard reports:', error);
        res.status(500).json({ error: 'Error al generar los reportes estratégicos.' });
    }
};

module.exports = {
    getReportesEstrategicos
};
