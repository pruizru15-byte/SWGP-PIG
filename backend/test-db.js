const db = require('./src/config/database');

try {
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
    console.log("Censo OK");

    const proyeccionVentas = db.prepare(`
            SELECT 
                COUNT(*) as cantidad_engorde,
                SUM(peso_actual) as kilos_totales_estimados,
                SUM(peso_actual * 15) as ingresos_proyectados_s15
            FROM cochinito 
            WHERE estado = 'engorde'
        `).get();
    console.log("Proyeccion OK");

    const eficienciaMadres = db.prepare(`
            SELECT 
                COUNT(*) as total_pariciones,
                COALESCE(SUM(vivos), 0) as total_nacidos_vivos,
                COALESCE(SUM(muertos), 0) + COALESCE(SUM(momias), 0) as total_perdidas,
                CASE WHEN COUNT(*) > 0 THEN CAST(COALESCE(SUM(vivos), 0) AS FLOAT) / COUNT(*) ELSE 0 END as promedio_vivos_por_camada
            FROM paricion
        `).get();
    console.log("eficienciaMadres OK");

    const topCerdas = db.prepare(`
            SELECT c.arete, c.nombre, COUNT(p.id) as num_partos, SUM(p.vivos) as total_hijos_vivos
            FROM cerda c
            LEFT JOIN paricion p ON c.id = p.cerda_id
            WHERE c.estado NOT IN ('retirada', 'vendida', 'muerta')
            GROUP BY c.id
            ORDER BY total_hijos_vivos DESC
            LIMIT 5
        `).all();
    console.log("topCerdas OK");

    const eficienciaPadrillos = db.prepare(`
            SELECT p.arete, p.nombre, COUNT(par.id) as servicios_con_exito, SUM(par.vivos) as total_hijos
            FROM padrillo p
            LEFT JOIN paricion par ON p.id = par.padrillo_id
            WHERE p.estado NOT IN ('retirado', 'vendido', 'muerto')
            GROUP BY p.id
            ORDER BY total_hijos DESC
        `).all();
    console.log("eficienciaPadrillos OK");

    const mortalidad = db.prepare(`
            SELECT causa_muerte, COUNT(*) as cantidad
            FROM cochinito
            WHERE estado = 'muerto' AND causa_muerte != 'Faenado localmente (Pela)'
            GROUP BY causa_muerte
            ORDER BY cantidad DESC
            LIMIT 5
        `).all();
    console.log("mortalidad OK");

    const totalMuertos = db.prepare(`SELECT COUNT(*) as total FROM cochinito WHERE estado = 'muerto' AND causa_muerte != 'Faenado localmente (Pela)'`).get().total;
    console.log("totalMuertos OK");

    let costosAlimentacion = db.prepare(`
                SELECT 
                    COALESCE(SUM(cantidad), 0) as total_kg,
                    COALESCE(SUM(costo_estimado), 0) as costo_estimado
                FROM registro_alimentacion
            `).get();
    console.log("costosAlimentacion OK");
    
    let costosSanidad = db.prepare(`
                SELECT 
                    COUNT(*) as total_tratamientos,
                    COALESCE(SUM(costo), 0) as costo_estimado
                FROM registro_sanitario
            `).get();
    console.log("costosSanidad OK");

    const rentabilidadPela = db.prepare(`
            SELECT 
                COUNT(*) as total_pelas,
                SUM((SELECT SUM(monto_total) FROM matadero_pela_venta WHERE pela_id = p.id)) as ingreso_real_pelas,
                SUM(p.peso_vivo * p.precio_kilo_referencia) as venta_entera_estimada,
                SUM((SELECT SUM(monto_total) FROM matadero_pela_venta WHERE pela_id = p.id)) - SUM(p.peso_vivo * p.precio_kilo_referencia) as ganancia_extra_por_pelar
            FROM matadero_pela p
        `).get();
    console.log("rentabilidadPela OK");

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
    console.log("deudoresPela OK");

    const totalDeuda = db.prepare(`
            SELECT COALESCE(SUM(monto_total - monto_pagado), 0) as total FROM matadero_pela_venta WHERE estado_pago != 'pagado'
        `).get().total;
    console.log("totalDeuda OK");

    const ingresosPelaReal = db.prepare(`SELECT COALESCE(SUM(monto_pagado), 0) as total FROM matadero_pela_venta`).get().total;
    const ingresosAnimalesPie = db.prepare(`SELECT COALESCE(SUM(precio_venta), 0) as total FROM cochinito WHERE estado = 'vendido'`).get().total;
    console.log("ingresos OK");
} catch(e) {
    console.error(e);
}
