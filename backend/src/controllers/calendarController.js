const db = require('../config/database');

const getEvents = async (req, res) => {
    try {
        const events = [];

        // 1. Gestaciones (Montas y Partos Programados)
        const gestaciones = db.prepare(`
            SELECT g.id, g.fecha_servicio, g.fecha_parto_programada, c.arete, c.nombre, g.estado
            FROM gestacion g
            JOIN cerda c ON g.cerda_id = c.id
            WHERE g.estado = 'en_curso'
        `).all();

        gestaciones.forEach(g => {
            // Evento de Monta
            events.push({
                id: `monta-${g.id}`,
                title: `Monta: ${g.arete}${g.nombre ? ' - ' + g.nombre : ''}`,
                start: g.fecha_servicio,
                type: 'monta',
                color: '#3b82f6', // blue-500
                data: g
            });

            // Evento de Parto Programado
            events.push({
                id: `parto-prog-${g.id}`,
                title: `Parto Probable: ${g.arete}`,
                start: g.fecha_parto_programada,
                type: 'parto_programado',
                color: '#f59e0b', // amber-500
                data: g
            });
        });

        // 2. Pariciones (Partos Reales)
        const pariciones = db.prepare(`
            SELECT p.id, p.fecha_parto, c.arete, c.nombre, p.lechones_vivos
            FROM paricion p
            JOIN cerda c ON p.cerda_id = c.id
        `).all();

        pariciones.forEach(p => {
            events.push({
                id: `parto-real-${p.id}`,
                title: `Parto: ${p.arete} (${p.lechones_vivos} vivos)`,
                start: p.fecha_parto,
                type: 'parto_real',
                color: '#10b981', // emerald-500
                data: p
            });
        });

        // 3. Sanidad (Vacunaciones/Medicaciones)
        const sanidad = db.prepare(`
            SELECT rs.id, rs.fecha_aplicacion, rs.fecha_proxima_aplicacion, tm.nombre as medicamento, rs.tipo_animal, rs.animal_id
            FROM registro_sanitario rs
            JOIN tipo_medicamento tm ON rs.tipo_medicamento_id = tm.id
        `).all();

        sanidad.forEach(s => {
            // Aplicación actual
            events.push({
                id: `sanidad-${s.id}`,
                title: `${s.medicamento} (${s.tipo_animal})`,
                start: s.fecha_aplicacion,
                type: 'sanidad',
                color: '#8b5cf6', // violet-500
                data: s
            });

            // Próxima aplicación si existe
            if (s.fecha_proxima_aplicacion) {
                events.push({
                    id: `sanidad-prox-${s.id}`,
                    title: `Próx. ${s.medicamento} (${s.tipo_animal})`,
                    start: s.fecha_proxima_aplicacion,
                    type: 'sanidad_programada',
                    color: '#a78bfa', // violet-400
                    data: s
                });
            }
        });

        // 4. Eventos Personalizados
        const personalizados = db.prepare(`
            SELECT * FROM evento_calendario
            WHERE estado != 'cancelado'
        `).all();

        personalizados.forEach(e => {
            let color = '#6b7280'; // gray-500
            if (e.prioridad === 'alta' || e.prioridad === 'urgente') color = '#ef4444'; // red-500
            if (e.prioridad === 'media') color = '#3b82f6'; // blue-500

            events.push({
                id: `custom-${e.id}`,
                title: e.titulo,
                start: e.fecha_evento,
                type: 'personalizado',
                color: color,
                data: e
            });
        });

        res.json(events);
    } catch (error) {
        console.error('Error in getEvents:', error);
        res.status(500).json({ error: 'Error al obtener eventos del calendario' });
    }
};

const createEvent = async (req, res) => {
    try {
        const { titulo, tipo_evento, fecha_evento, hora_evento, descripcion, prioridad } = req.body;
        
        const stmt = db.prepare(`
            INSERT INTO evento_calendario (
                titulo, tipo_evento, fecha_evento, hora_evento, 
                descripcion, prioridad, creado_por_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            titulo, tipo_evento || 'personalizado', fecha_evento, hora_evento || null,
            descripcion || null, prioridad || 'media', req.user?.id || null
        );

        res.status(201).json({ id: result.lastInsertRowid, message: 'Evento creado correctamente' });
    } catch (error) {
        console.error('Error in createEvent:', error);
        res.status(500).json({ error: 'Error al crear evento' });
    }
};

const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, fecha_evento, hora_evento, descripcion, prioridad, estado } = req.body;

        const stmt = db.prepare(`
            UPDATE evento_calendario 
            SET titulo = ?, fecha_evento = ?, hora_evento = ?, 
                descripcion = ?, prioridad = ?, estado = ?
            WHERE id = ?
        `);

        stmt.run(titulo, fecha_evento, hora_evento, descripcion, prioridad, estado, id);

        res.json({ message: 'Evento actualizado correctamente' });
    } catch (error) {
        console.error('Error in updateEvent:', error);
        res.status(500).json({ error: 'Error al actualizar evento' });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        db.prepare("DELETE FROM evento_calendario WHERE id = ?").run(id);
        res.json({ message: 'Evento eliminado correctamente' });
    } catch (error) {
        console.error('Error in deleteEvent:', error);
        res.status(500).json({ error: 'Error al eliminar evento' });
    }
};

module.exports = {
    getEvents,
    createEvent,
    updateEvent,
    deleteEvent
};
