const db = require('../config/database');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Obtener perfil del usuario actual
const getProfile = (req, res) => {
  try {
    const user = db.prepare(`
      SELECT id, nombre_usuario, correo, nombre, apellido, telefono, rol, foto_perfil, tema, nombre_sistema, fecha_creacion
      FROM usuario
      WHERE id = ?
    `).get(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Actualizar perfil (datos generales)
const updateProfile = async (req, res) => {
  const { nombre, apellido, telefono, tema, nombre_sistema, contrasena } = req.body;
  const userId = req.user.id;

  try {
    let stmt;
    let result;

    if (contrasena) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(contrasena, salt);
      stmt = db.prepare(`
        UPDATE usuario 
        SET nombre = ?, apellido = ?, telefono = ?, tema = ?, nombre_sistema = ?, contrasena_hash = ?, fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      result = stmt.run(nombre, apellido, telefono, tema, nombre_sistema, hash, userId);
    } else {
      stmt = db.prepare(`
        UPDATE usuario 
        SET nombre = ?, apellido = ?, telefono = ?, tema = ?, nombre_sistema = ?, fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      result = stmt.run(nombre, apellido, telefono, tema, nombre_sistema, userId);
    }

    if (result.changes === 0) {
      return res.status(400).json({ error: 'No se pudo actualizar el perfil' });
    }

    // Devolver datos actualizados
    const updatedUser = db.prepare('SELECT nombre, apellido, telefono, tema, nombre_sistema FROM usuario WHERE id = ?').get(userId);
    res.json({ message: 'Perfil actualizado exitosamente', user: updatedUser });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Subir foto de perfil
const uploadPhoto = (req, res) => {
  const userId = req.user.id;

  if (!req.file) {
    return res.status(400).json({ error: 'No se ha subido ninguna imagen' });
  }

  try {
    // Generar ruta relativa para guardar en BD
    const fotoUrl = `/uploads/profiles/${req.file.filename}`;

    // Buscar foto anterior para eliminarla y conservar espacio
    const currentUser = db.prepare('SELECT foto_perfil FROM usuario WHERE id = ?').get(userId);
    if (currentUser && currentUser.foto_perfil) {
      const oldPath = path.join(__dirname, '../../', currentUser.foto_perfil);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    db.prepare('UPDATE usuario SET foto_perfil = ?, fecha_modificacion = CURRENT_TIMESTAMP WHERE id = ?').run(fotoUrl, userId);

    res.json({ message: 'Foto de perfil actualizada', foto_perfil: fotoUrl });
  } catch (error) {
    console.error('Error al subir foto:', error);
    res.status(500).json({ error: 'Error interno del servidor al procesar la imagen' });
  }
};

// --- Notas Personales ---

const getNotes = (req, res) => {
  try {
    const notes = db.prepare('SELECT * FROM nota_personal WHERE usuario_id = ? ORDER BY fecha_creacion DESC').all(req.user.id);
    res.json(notes);
  } catch (error) {
    console.error('Error al obtener notas:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const createNote = (req, res) => {
  const { titulo, contenido, color_tarjeta } = req.body;
  const userId = req.user.id;

  if (!contenido) {
    return res.status(400).json({ error: 'El contenido de la nota es requerido' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO nota_personal (usuario_id, titulo, contenido, color_tarjeta)
      VALUES (?, ?, ?, ?)
    `).run(userId, titulo || 'Sin Título', contenido, color_tarjeta || 'bg-yellow-100');

    res.status(201).json({
      id: result.lastInsertRowid,
      usuario_id: userId,
      titulo: titulo || 'Sin Título',
      contenido,
      color_tarjeta: color_tarjeta || 'bg-yellow-100',
      fecha_creacion: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error al crear nota:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const updateNote = (req, res) => {
  const { id } = req.params;
  const { titulo, contenido, color_tarjeta } = req.body;
  const userId = req.user.id;

  if (!contenido) {
    return res.status(400).json({ error: 'El contenido de la nota es requerido' });
  }

  try {
    const result = db.prepare(`
      UPDATE nota_personal
      SET titulo = ?, contenido = ?, color_tarjeta = ?, fecha_modificacion = CURRENT_TIMESTAMP
      WHERE id = ? AND usuario_id = ?
    `).run(titulo, contenido, color_tarjeta, id, userId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Nota no encontrada o no pertenece al usuario' });
    }

    res.json({ message: 'Nota actualizada exitosamente' });
  } catch (error) {
    console.error('Error al actualizar nota:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const deleteNote = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const result = db.prepare('DELETE FROM nota_personal WHERE id = ? AND usuario_id = ?').run(id, userId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Nota no encontrada o no pertenece al usuario' });
    }

    res.json({ message: 'Nota eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar nota:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadPhoto,
  getNotes,
  createNote,
  updateNote,
  deleteNote
};
