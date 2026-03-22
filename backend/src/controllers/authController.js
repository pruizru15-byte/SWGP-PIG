const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const emailService = require('../services/emailService');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const JWT_SECRET = process.env.JWT_SECRET;

const login = async (req, res) => {
  const { nombre_usuario, contrasena } = req.body;

  try {
    const user = db.prepare('SELECT * FROM usuario WHERE nombre_usuario = ? AND activo = 1').get(nombre_usuario);

    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const isMatch = await bcrypt.compare(contrasena, user.contrasena_hash);

    if (!isMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Actualizar último acceso
    db.prepare('UPDATE usuario SET ultimo_acceso = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);

    const token = jwt.sign(
      { id: user.id, nombre_usuario: user.nombre_usuario, rol: user.rol, nombre: user.nombre },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        nombre_usuario: user.nombre_usuario,
        rol: user.rol,
        nombre: user.nombre,
        apellido: user.apellido,
        correo: user.correo,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const forgotPassword = async (req, res) => {
  const { correo } = req.body;

  try {
    const user = db.prepare('SELECT * FROM usuario WHERE correo = ? AND activo = 1').get(correo);

    if (!user) {
      // Por seguridad, no revelamos si el correo existe o no
      return res.json({ message: 'Si el correo está registrado, recibirás un código de recuperación.' });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    db.prepare('UPDATE usuario SET reset_codigo = ?, reset_expiracion = ? WHERE id = ?').run(code, expires, user.id);

    await emailService.sendResetCodeEmail(correo, code);

    res.json({ message: 'Si el correo está registrado, recibirás un código de recuperación.' });
  } catch (error) {
    console.error('Error en forgotPassword:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const resetPassword = async (req, res) => {
  const { correo, code, nuevaContrasena } = req.body;

  try {
    const user = db.prepare('SELECT * FROM usuario WHERE correo = ? AND reset_codigo = ? AND activo = 1').get(correo, code);

    if (!user) {
      return res.status(400).json({ error: 'Código o correo inválido' });
    }

    if (new Date(user.reset_expiracion) < new Date()) {
      return res.status(400).json({ error: 'El código ha expirado' });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(nuevaContrasena, salt);

    db.prepare('UPDATE usuario SET contrasena_hash = ?, reset_codigo = NULL, reset_expiracion = NULL WHERE id = ?').run(hash, user.id);

    res.json({ message: 'Contraseña actualizada exitosamente' });
  } catch (error) {
    console.error('Error en resetPassword:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  login,
  forgotPassword,
  resetPassword,
};
