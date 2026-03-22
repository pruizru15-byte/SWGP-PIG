const express = require('express');
const router = express.Router();
const almacenController = require('../controllers/almacenController');
const { verifyToken } = require('../middleware/authMiddleware');

// Proteger todas las rutas de almacén
router.use(verifyToken);

router.get('/resumen', almacenController.getResumen);
router.get('/compras', almacenController.getDetalleAlimento);

module.exports = router;
