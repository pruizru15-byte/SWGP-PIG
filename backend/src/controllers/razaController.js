const db = require('../config/database');

const razaController = {
  // Listar todas las razas
  getAll: (req, res) => {
    try {
      const razas = db.prepare('SELECT * FROM raza WHERE activo = 1 ORDER BY nombre ASC').all();
      res.json(razas);
    } catch (error) {
      res.status(500).json({ error: 'Error al obtener las razas' });
    }
  },

  // Obtener una raza por ID
  getById: (req, res) => {
    try {
      const raza = db.prepare('SELECT * FROM raza WHERE id = ?').get(req.params.id);
      if (!raza) return res.status(404).json({ error: 'Raza no encontrada' });
      res.json(raza);
    } catch (error) {
      res.status(500).json({ error: 'Error al obtener la raza' });
    }
  },

  // Crear una nueva raza
  create: (req, res) => {
    const { nombre, descripcion } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });

    try {
      const stmt = db.prepare('INSERT INTO raza (nombre, descripcion) VALUES (?, ?)');
      const info = stmt.run(nombre, descripcion);
      res.status(201).json({ id: info.lastInsertRowid, nombre, descripcion });
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Ya existe una raza con ese nombre' });
      }
      res.status(500).json({ error: 'Error al crear la raza' });
    }
  },

  // Actualizar una raza
  update: (req, res) => {
    const { nombre, descripcion, activo } = req.body;
    const { id } = req.params;

    try {
      const stmt = db.prepare(`
        UPDATE raza 
        SET nombre = COALESCE(?, nombre), 
            descripcion = COALESCE(?, descripcion),
            activo = COALESCE(?, activo),
            fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      const info = stmt.run(nombre, descripcion, activo, id);
      if (info.changes === 0) return res.status(404).json({ error: 'Raza no encontrada' });
      res.json({ message: 'Raza actualizada correctamente' });
    } catch (error) {
      res.status(500).json({ error: 'Error al actualizar la raza' });
    }
  },

  // Eliminar una raza (baja lógica)
  delete: (req, res) => {
    try {
      const stmt = db.prepare('UPDATE raza SET activo = 0 WHERE id = ?');
      const info = stmt.run(req.params.id);
      if (info.changes === 0) return res.status(404).json({ error: 'Raza no encontrada' });
      res.json({ message: 'Raza eliminada correctamente' });
    } catch (error) {
      res.status(500).json({ error: 'Error al eliminar la raza' });
    }
  }
};

module.exports = razaController;
