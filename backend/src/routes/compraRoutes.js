const express = require('express');
const router = express.Router();
const compraController = require('../controllers/compraController');

// Importación corregida (destructuring)
const { verifyToken } = require('../middleware/authMiddleware');

// Aplicar middleware de protección
router.use(verifyToken);

// Rutas del módulo
router.get('/', compraController.getAll);
router.post('/', compraController.create);
router.get('/proveedor/:proveedorId', compraController.getByProveedor);

module.exports = router;