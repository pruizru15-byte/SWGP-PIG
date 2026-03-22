const db = require('../config/database');

const getEngordeCochinitos = async (req, res) => {
    try {
        const { search = '' } = req.query;
        
        let query = `
            SELECT co.*, c.arete as cerda_arete, c.nombre as cerda_nombre,
            (SELECT COUNT(*) FROM registro_peso WHERE animal_id = co.id AND tipo_animal = 'cochinito') as pesajes_count
            FROM cochinito co
            JOIN cerda c ON co.cerda_id = c.id
            WHERE co.activo = 1 AND co.estado = 'engorde'
        `;
        const params = [];

        if (search) {
            query += " AND (co.arete LIKE ? OR c.arete LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        query += " ORDER BY co.fecha_modificacion DESC";
        
        const data = db.prepare(query).all(...params);
        
        res.json(data);
    } catch (error) {
        console.error('Error in getEngordeCochinitos:', error);
        res.status(500).json({ error: 'Error al obtener cochinitos en engorde' });
    }
};

const getHistorialMatadero = async (req, res) => {
    try {
        const { search = '' } = req.query;
        
        let query = `
            SELECT co.*, c.arete as cerda_arete, c.nombre as cerda_nombre,
            (SELECT COUNT(*) FROM registro_peso WHERE animal_id = co.id AND tipo_animal = 'cochinito') as pesajes_count
            FROM cochinito co
            JOIN cerda c ON co.cerda_id = c.id
            WHERE co.estado IN ('vendido', 'muerto')
        `;
        const params = [];

        if (search) {
            query += " AND (co.arete LIKE ? OR c.arete LIKE ? OR co.observaciones LIKE ?)";
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        query += " ORDER BY co.fecha_modificacion DESC LIMIT 100";
        
        const data = db.prepare(query).all(...params);
        res.json(data);
    } catch (error) {
        console.error('Error in getHistorialMatadero:', error);
        res.status(500).json({ error: 'Error al obtener historial' });
    }
};

const processedSlaughter = async (req, res) => {
    const transaction = db.transaction((data) => {
        const { id, estado, peso_venta, precio_venta, nombre_comprador, fecha_venta, observaciones, usuario_id } = data;

        // 1. Obtener datos actuales
        const cochinito = db.prepare("SELECT * FROM cochinito WHERE id = ?").get(id);
        if (!cochinito) throw new Error('Cochinito no encontrado');

        // 2. Actualizar estado y datos de venta/muerte según corresponda
        if (estado === 'vendido') {
            db.prepare(`
                UPDATE cochinito 
                SET estado = 'vendido', 
                    peso_venta = ?, 
                    precio_venta = ?, 
                    nombre_comprador = ?, 
                    fecha_venta = ?,
                    observaciones = ?,
                    fecha_modificacion = CURRENT_TIMESTAMP
                WHERE id = ?
            `).run(peso_venta, precio_venta, nombre_comprador, fecha_venta || new Date().toISOString().split('T')[0], observaciones, id);
        } else if (estado === 'muerto') {
            db.prepare(`
                UPDATE cochinito 
                SET estado = 'muerto', 
                    fecha_muerte = ?,
                    causa_muerte = ?,
                    observaciones = ?,
                    fecha_modificacion = CURRENT_TIMESTAMP
                WHERE id = ?
            `).run(fecha_venta || new Date().toISOString().split('T')[0], observaciones, observaciones, id);
        }

        // 3. Auditoria
        db.prepare(`
            INSERT INTO auditoria (usuario_id, accion, nombre_tabla, registro_id, valores_anteriores, valores_nuevos)
            VALUES (?, 'PROCESAR_MATADERO', 'cochinito', ?, ?, ?)
        `).run(
            usuario_id,
            id,
            JSON.stringify({ estado: cochinito.estado }),
            JSON.stringify({ estado })
        );

        return true;
    });

    try {
        transaction({ ...req.body, id: req.params.id, usuario_id: req.user.id });
        res.json({ message: 'Procesado correctamente' });
    } catch (error) {
        console.error('Error in processedSlaughter:', error);
        res.status(500).json({ error: 'Error al procesar: ' + error.message });
    }
};

module.exports = {
    getEngordeCochinitos,
    getHistorialMatadero,
    processedSlaughter
};
