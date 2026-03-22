const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { verifyToken } = require('../middleware/authMiddleware');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos
app.use('/media', express.static(path.join(__dirname, '../../media')));

// Importar rutas
const authRoutes = require('../routes/authRoutes');
const metricsRoutes = require('../routes/metricsRoutes');
const cerdaRoutes = require('../routes/cerdaRoutes');
const razaRoutes = require('../routes/razaRoutes');
const gestacionRoutes = require('../routes/gestacionRoutes');
const padrilloRoutes = require('../routes/padrilloRoutes');
const duenoRoutes = require('../routes/duenoRoutes');
const paricionRoutes = require('../routes/paricionRoutes');
const cochinitoRoutes = require('../routes/cochinitoRoutes');
const medicamentoRoutes = require('../routes/medicamentoRoutes');
const sanidadRoutes = require('../routes/sanidadRoutes');
const alimentoRoutes = require('../routes/alimentoRoutes');
const alimentacionRoutes = require('../routes/alimentacionRoutes');
const calendarRoutes = require('../routes/calendarRoutes');
const mataderoRoutes = require('../routes/mataderoRoutes');
const pelaRoutes = require('../routes/pelaRoutes');
const reportesRoutes = require('../routes/reportesRoutes');
const almacenRoutes = require('../routes/almacenRoutes');
const userRoutes = require('../routes/userRoutes');
const profileRoutes = require('../routes/profileRoutes');
// ... Otros imports existentes
const proveedorRoutes = require('../routes/proveedorRoutes'); // Sube un nivel con ../
const compraRoutes = require('../routes/compraRoutes');
const viaticoRoutes = require('../routes/viaticoRoutes');

// Servir archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Usar rutas (Públicas primero)
app.use('/api/v1/auth', authRoutes);

// Ruta de health pública antes de proteger el resto
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', server: 'SWGP Backend', database: 'SQLite' });
});

// Middleware de autenticación global para el resto de rutas /api/v1/
app.use(verifyToken);

app.use('/api/v1/metrics', metricsRoutes);
app.use('/api/v1/cerdas', cerdaRoutes);
app.use('/api/v1/razas', razaRoutes);
app.use('/api/v1/gestaciones', gestacionRoutes);
app.use('/api/v1/padrillos', padrilloRoutes);
app.use('/api/v1/duenos', duenoRoutes);
app.use('/api/v1/pariciones', paricionRoutes);
app.use('/api/v1/cochinitos', cochinitoRoutes);
app.use('/api/v1/medicamentos', medicamentoRoutes);
app.use('/api/v1/sanidad', sanidadRoutes);
app.use('/api/v1/alimentos', alimentoRoutes);
app.use('/api/v1/alimentacion', alimentacionRoutes);
app.use('/api/v1/calendar', calendarRoutes);
app.use('/api/v1/matadero', mataderoRoutes);
app.use('/api/v1/matadero/pela', pelaRoutes);
app.use('/api/v1/reportes', reportesRoutes);
app.use('/api/v1/almacen', almacenRoutes);
app.use('/api/v1/usuarios', userRoutes);
app.use('/api/v1/perfil', profileRoutes);

// ... Configuración de la app (express, cors, etc.)

// Registro de Endpoints del Módulo de Abastecimiento
// Cambia esto en src/config/server.js
app.use('/api/v1/proveedores', proveedorRoutes);
app.use('/api/v1/compras', compraRoutes);
app.use('/api/v1/viaticos', viaticoRoutes);

// ... Resto del servidor

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;
