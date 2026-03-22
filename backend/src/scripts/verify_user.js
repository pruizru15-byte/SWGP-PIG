const db = require('../config/database');
const bcrypt = require('bcryptjs');

async function verifyInitialUser() {
  console.log('Verificando usuario inicial...');
  
  const user = db.prepare('SELECT * FROM usuario WHERE nombre_usuario = ?').get('admin');
  
  if (!user) {
    console.log('Usuario "admin" no encontrado. Creando usuario de prueba...');
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);
    
    db.prepare(`
      INSERT INTO usuario (nombre_usuario, correo, contrasena_hash, nombre, rol)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin', 'soportepandapo.py@gmail.com', hash, 'Administrador', 'administrador');
    
    console.log('Usuario "admin" creado con contraseña "admin123"');
  } else {
    console.log('Usuario "admin" encontrado.');
  }
}

verifyInitialUser().then(() => {
  console.log('Prueba de lógica interna completada.');
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
