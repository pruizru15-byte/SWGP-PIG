const db = require('../config/database');

const getDashboardData = async (req, res) => {
  try {
    // 1. Madres Activas
    const madresActivas = db.prepare("SELECT COUNT(*) as total FROM cerda WHERE estado NOT IN ('retirada', 'vendida', 'muerta') AND activo = 1").get().total;

    // 2. Cochinitos (Todos los activos: lactando, crecimiento, engorde)
    const cochinitosEngorde = db.prepare("SELECT COUNT(*) as total FROM cochinito WHERE activo = 1").get().total;

    // 3. Sanidad Pendiente y Agenda
    const sanidadPendiente = db.prepare("SELECT COUNT(*) as total FROM evento_calendario WHERE tipo_evento IN ('vacunacion', 'medicacion') AND estado = 'pendiente'").get().total;
    
    // Traer los 2 eventos más próximos de la agenda real (intervenciones programadas)
    const proximasIntervenciones = db.prepare(`
        SELECT 
            strftime('%d %m', rs.fecha_proxima_aplicacion) as date,
            tm.nombre as title,
            rs.tipo_animal || ' ID: ' || rs.animal_id as subtitle,
            'blue' as color
        FROM registro_sanitario rs
        JOIN tipo_medicamento tm ON rs.tipo_medicamento_id = tm.id
        WHERE rs.fecha_proxima_aplicacion >= date('now')
        ORDER BY rs.fecha_proxima_aplicacion ASC
        LIMIT 2
    `).all();

    // 4. Alimento Disponible (Real: Compras - Consumo)
    const stockCompras = db.prepare("SELECT SUM(cantidad) as total FROM compras WHERE tipo_alimento_id IS NOT NULL").get().total || 0;
    const stockConsumo = db.prepare("SELECT SUM(cantidad) as total FROM registro_alimentacion").get().total || 0;
    const disponibleKg = Math.max(0, stockCompras - stockConsumo);
    const alimentoDisponible = (disponibleKg / 1000).toFixed(2) + ' Ton';

    // 5. Próximos Partos
    const proximosPartos = db.prepare(`
      SELECT c.arete, c.fecha_parto_esperado as fecha, coalesce(pad.nombre, pad.arete) as padrillo, 'Normal' as estado
      FROM cerda c
      LEFT JOIN paricion p ON c.id = p.cerda_id
      LEFT JOIN padrillo pad ON p.padrillo_id = pad.id
      WHERE c.estado = 'gestante' AND c.activo = 1
      ORDER BY c.fecha_parto_esperado ASC
      LIMIT 5
    `).all();

    // 6. Curva de Crecimiento Real (Promedio de pesos por semana)
    const weightsQuery = `
      SELECT 
        strftime('%W', fecha_pesaje) as week_num,
        AVG(peso) as avg_peso,
        MIN(fecha_pesaje) as week_date
      FROM registro_peso
      WHERE tipo_animal = 'cochinito'
      GROUP BY week_num
      ORDER BY week_date DESC
      LIMIT 6
    `;
    const weightResults = db.prepare(weightsQuery).all();
    
    // Formatear para el gráfico (revertir para que vaya cronológicamente)
    const curvaCrecimiento = weightResults.reverse().map(w => ({
      week: 'Sem ' + w.week_num,
      peso: parseFloat(w.avg_peso.toFixed(1))
    }));

    // Si no hay datos, mostrar placeholder pero real-proyectado
    if (curvaCrecimiento.length === 0) {
        curvaCrecimiento.push(
            { week: 'Sem 1', peso: 0 },
            { week: 'Sem 2', peso: 0 }
        );
    }

    // 7. Últimos pesajes detallados
    const ultimosPesajes = db.prepare(`
      SELECT co.arete, rp.peso, rp.fecha_pesaje
      FROM registro_peso rp
      JOIN cochinito co ON rp.animal_id = co.id AND rp.tipo_animal = 'cochinito'
      ORDER BY rp.fecha_pesaje DESC, rp.id DESC
      LIMIT 4
    `).all();

    // 8. Tasa de Fertilidad de Padrillos
    const padrillosFertilidad = db.prepare(`
        SELECT coalesce(nombre, arete) as name, coalesce(tasa_fertilidad, 0) as rate
        FROM padrillo 
        WHERE activo = 1
        ORDER BY rate DESC
    `).all();

    res.json({
      metrics: {
        madresActivas,
        cochinitosEngorde,
        sanidadPendiente,
        alimentoDisponible,
        alimentoKg: disponibleKg,
        duenos: db.prepare("SELECT COUNT(*) as total FROM dueno WHERE activo = 1").get().total,
        padrillos: db.prepare("SELECT COUNT(*) as total FROM padrillo WHERE activo = 1").get().total
      },
      proximosPartos,
      curvaCrecimiento,
      ultimosPesajes,
      proximasIntervenciones,
      padrillosFertilidad
    });

  } catch (error) {
    console.error('Error al obtener métricas:', error);
    res.status(500).json({ error: 'Error interno al procesar métricas' });
  }
};

module.exports = {
  getDashboardData
};
