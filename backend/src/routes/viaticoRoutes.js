const express = require('express');
const router = express.Router();
const viaticoController = require('../controllers/viaticoController');

// Importación corregida (destructuring)
const { verifyToken } = require('../middleware/authMiddleware');

// Aplicar middleware de protección
router.use(verifyToken);

// Rutas del módulo
router.get('/', viaticoController.getAll);
router.get('/compra/:compraId', viaticoController.getByCompra);
router.post('/', viaticoController.create);
router.delete('/:id', viaticoController.delete);

module.exports = router;