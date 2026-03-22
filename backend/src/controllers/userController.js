const db = require('../config/database');
const bcrypt = require('bcryptjs');

// Obtener todos los usuarios (sin contraseña)
const getUsers = (req, res) => {
  try {
    const users = db.prepare(`
      SELECT id, nombre_usuario, correo, nombre, apellido, telefono, rol, activo, ultimo_acceso, fecha_creacion
      FROM usuario
      ORDER BY fecha_creacion DESC
    `).all();
    res.json(users);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Crear un nuevo usuario
const createUser = async (req, res) => {
  const { nombre_usuario, correo, contrasena, nombre, apellido, telefono, rol } = req.body;

  if (!nombre_usuario || !correo || !contrasena || !rol) {
    return res.status(400).json({ error: 'Nombre de usuario, correo, contraseña y rol son requeridos' });
  }

  try {
    // Verificar si el usuario o correo ya existen
    const existingUser = db.prepare('SELECT id FROM usuario WHERE nombre_usuario = ? OR correo = ?').get(nombre_usuario, correo);
    if (existingUser) {
      return res.status(400).json({ error: 'El nombre de usuario o correo ya está en uso' });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(contrasena, salt);

    const stmt = db.prepare(`
      INSERT INTO usuario (nombre_usuario, correo, contrasena_hash, nombre, apellido, telefono, rol)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(nombre_usuario, correo, hash, nombre, apellido, telefono, rol);

    res.status(201).json({
      id: result.lastInsertRowid,
      nombre_usuario,
      correo,
      nombre,
      apellido,
      telefono,
      rol,
      activo: 1
    });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Actualizar un usuario
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { nombre_usuario, correo, contrasena, nombre, apellido, telefono, rol } = req.body;

  if (!nombre_usuario || !correo || !rol) {
    return res.status(400).json({ error: 'Nombre de usuario, correo y rol son requeridos' });
  }

  try {
    // Verificar si el usuario existe
    const existingUser = db.prepare('SELECT id FROM usuario WHERE id = ?').get(id);
    if (!existingUser) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Verificar si el nuevo correo o nombre de usuario ya está en uso por OTRO usuario
    const duplicateCheck = db.prepare('SELECT id FROM usuario WHERE (nombre_usuario = ? OR correo = ?) AND id != ?').get(nombre_usuario, correo, id);
    if (duplicateCheck) {
      return res.status(400).json({ error: 'El nombre de usuario o correo ya está en uso por otro usuario' });
    }

    let stmt;
    let result;

    if (contrasena) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(contrasena, salt);
      stmt = db.prepare(`
        UPDATE usuario 
        SET nombre_usuario = ?, correo = ?, contrasena_hash = ?, nombre = ?, apellido = ?, telefono = ?, rol = ?, fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      result = stmt.run(nombre_usuario, correo, hash, nombre, apellido, telefono, rol, id);
    } else {
      stmt = db.prepare(`
        UPDATE usuario 
        SET nombre_usuario = ?, correo = ?, nombre = ?, apellido = ?, telefono = ?, rol = ?, fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      result = stmt.run(nombre_usuario, correo, nombre, apellido, telefono, rol, id);
    }

    if (result.changes === 0) {
       return res.status(400).json({ error: 'No se pudo actualizar el usuario' });
    }

    res.json({ message: 'Usuario actualizado exitosamente' });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Activar/Desactivar un usuario
const toggleUserStatus = (req, res) => {
  const { id } = req.params;

  try {
    const user = db.prepare('SELECT activo FROM usuario WHERE id = ?').get(id);

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Impide que el usuario admin principal se desactive a sí mismo si se quisiera implementar.
    // Asumiremos que el id=1 es el admin principal
    if (id == 1) {
       return res.status(403).json({ error: 'No se puede desactivar al administrador principal' });
    }

    const nuevoEstado = user.activo === 1 ? 0 : 1;

    db.prepare('UPDATE usuario SET activo = ?, fecha_modificacion = CURRENT_TIMESTAMP WHERE id = ?').run(nuevoEstado, id);

    res.json({ message: `Usuario ${nuevoEstado === 1 ? 'activado' : 'desactivado'} exitosamente`, activo: nuevoEstado });
  } catch (error) {
    console.error('Error al cambiar estado de usuario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  toggleUserStatus
};
