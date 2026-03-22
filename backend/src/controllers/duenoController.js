const db = require('../config/database');

const duenoController = {
    getAll: (req, res) => {
        try {
            const data = db.prepare("SELECT * FROM dueno WHERE activo = 1 ORDER BY nombre_completo ASC").all();
            res.json(data);
        } catch (error) {
            console.error('Error in duenoController.getAll:', error);
            res.status(500).json({ error: 'Error al obtener dueños' });
        }
    },

    getById: (req, res) => {
        try {
            const { id } = req.params;
            const data = db.prepare("SELECT * FROM dueno WHERE id = ?").get(id);
            if (!data) return res.status(404).json({ error: 'Dueño no encontrado' });
            res.json(data);
        } catch (error) {
            console.error('Error in duenoController.getById:', error);
            res.status(500).json({ error: 'Error al obtener detalle' });
        }
    },

    create: (req, res) => {
        try {
            const { nombre_completo, tipo_documento, numero_documento, telefono, correo, direccion, ciudad, observaciones } = req.body;
            
            const stmt = db.prepare(`
                INSERT INTO dueno (nombre_completo, tipo_documento, numero_documento, telefono, correo, direccion, ciudad, observaciones, creado_por_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);
            
            const result = stmt.run(
                nombre_completo, 
                tipo_documento || 'DNI', 
                numero_documento, 
                telefono, 
                correo, 
                direccion, 
                ciudad, 
                observaciones, 
                req.user?.id || null
            );
            
            res.status(201).json({ id: result.lastInsertRowid, message: 'Dueño creado exitosamente' });
        } catch (error) {
            console.error('Error in duenoController.create:', error);
            if (error.message.includes('UNIQUE constraint failed: dueno.numero_documento')) {
                return res.status(400).json({ error: 'El número de documento ya está registrado' });
            }
            res.status(500).json({ error: 'Error al crear dueño' });
        }
    },

    update: (req, res) => {
        try {
            const { id } = req.params;
            const { nombre_completo, tipo_documento, numero_documento, telefono, correo, direccion, ciudad, observaciones, activo } = req.body;
            
            const stmt = db.prepare(`
                UPDATE dueno 
                SET nombre_completo = ?, 
                    tipo_documento = ?, 
                    numero_documento = ?, 
                    telefono = ?, 
                    correo = ?, 
                    direccion = ?, 
                    ciudad = ?, 
                    observaciones = ?,
                    activo = ?,
                    fecha_modificacion = CURRENT_TIMESTAMP
                WHERE id = ?
            `);
            
            const result = stmt.run(
                nombre_completo, 
                tipo_documento, 
                numero_documento, 
                telefono, 
                correo, 
                direccion, 
                ciudad, 
                observaciones, 
                activo !== undefined ? activo : 1,
                id
            );
            
            if (result.changes === 0) return res.status(404).json({ error: 'Dueño no encontrado' });
            res.json({ message: 'Dueño actualizado exitosamente' });
        } catch (error) {
            console.error('Error in duenoController.update:', error);
            if (error.message.includes('UNIQUE constraint failed: dueno.numero_documento')) {
                return res.status(400).json({ error: 'El número de documento ya está registrado' });
            }
            res.status(500).json({ error: 'Error al actualizar dueño' });
        }
    },

    delete: (req, res) => {
        try {
            const { id } = req.params;
            // Eliminación lógica
            const result = db.prepare("UPDATE dueno SET activo = 0, fecha_modificacion = CURRENT_TIMESTAMP WHERE id = ?").run(id);
            if (result.changes === 0) return res.status(404).json({ error: 'Dueño no encontrado' });
            res.json({ message: 'Dueño desactivado exitosamente' });
        } catch (error) {
            console.error('Error in duenoController.delete:', error);
            res.status(500).json({ error: 'Error al eliminar dueño' });
        }
    },

    getSummary: (req, res) => {
        try {
            const total = db.prepare("SELECT COUNT(*) as total FROM dueno WHERE activo = 1").get().total;
            
            // Dueños con animales (simplificado: contar dueños distintos en propiedad_animal)
            const conAnimales = db.prepare("SELECT COUNT(DISTINCT dueno_id) as total FROM propiedad_animal WHERE activo = 1").get().total;
            
            // Distribución por documento
            const porDocumento = db.prepare("SELECT tipo_documento, COUNT(*) as cantidad FROM dueno WHERE activo = 1 GROUP BY tipo_documento").all();

            res.json({
                total,
                conAnimales,
                porDocumento
            });
        } catch (error) {
            console.error('Error in duenoController.getSummary:', error);
            res.status(500).json({ error: 'Error al obtener resumen' });
        }
    },

    getReporteMensual: (req, res) => {
        try {
            // 1. Obtener tasas de consumo (mismo criterio que almacen)
            const tasas = db.prepare("SELECT tipo_animal, consumo_diario_kg FROM consumo_animales").all();
            const tM = tasas.find(t => t.tipo_animal === 'Madre')?.consumo_diario_kg || 2.5;
            const tP = tasas.find(t => t.tipo_animal === 'Padrillo')?.consumo_diario_kg || 2.5;
            const tC = tasas.find(t => t.tipo_animal === 'Cochinito')?.consumo_diario_kg || 0.5;

            // 2. Obtener dueños con el desglose de sus animales
            // Hacemos un subquery por tipo para evitar duplicidades en el JOIN
            const query = `
                SELECT 
                    d.id, d.nombre_completo, d.numero_documento, d.telefono,
                    COALESCE(SUM(CASE WHEN pa.tipo_animal = 'cerda' THEN 1 ELSE 0 END), 0) as count_madres,
                    COALESCE(SUM(CASE WHEN pa.tipo_animal = 'padrillo' THEN 1 ELSE 0 END), 0) as count_padrillos,
                    COALESCE(SUM(CASE WHEN pa.tipo_animal = 'cochinito' THEN 1 ELSE 0 END), 0) as count_cochinitos
                FROM dueno d
                LEFT JOIN propiedad_animal pa ON d.id = pa.dueno_id AND pa.activo = 1
                WHERE d.activo = 1
                GROUP BY d.id
                ORDER BY count_madres + count_padrillos + count_cochinitos DESC
            `;
            
            const duenos = db.prepare(query).all();

            // 3. Enriquecer con cálculos financieros
            // Asumimos precio promedio alimento S/.2.5 (valor proyectado)
            const precioKg = 2.5; 

            const data = duenos.map(d => {
                const consumoDiario = (d.count_madres * tM) + (d.count_padrillos * tP) + (d.count_cochinitos * tC);
                const consumoMes = consumoDiario * 30;
                const aporteMes = consumoMes * precioKg;

                return {
                    ...d,
                    consumo_diario: parseFloat(consumoDiario.toFixed(2)),
                    consumo_mensual_kg: parseFloat(consumoMes.toFixed(2)),
                    aporte_mensual_estimado: parseFloat(aporteMes.toFixed(2)),
                    total_animales: d.count_madres + d.count_padrillos + d.count_cochinitos
                };
            });

            res.json(data);
        } catch (error) {
            console.error('Error in duenoController.getReporteMensual:', error);
            res.status(500).json({ error: 'Error al generar proyección para dueños' });
        }
    }
};

module.exports = duenoController;
