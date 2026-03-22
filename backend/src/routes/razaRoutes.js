const express = require('express');
const router = express.Router();
const razaController = require('../controllers/razaController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Todas las rutas de razas requieren autenticación
router.get('/', verifyToken, razaController.getAll);
router.get('/:id', verifyToken, razaController.getById);

// Solo administradores pueden crear, editar o eliminar razas
router.post('/', [verifyToken, isAdmin], razaController.create);
router.put('/:id', [verifyToken, isAdmin], razaController.update);
router.delete('/:id', [verifyToken, isAdmin], razaController.delete);

module.exports = router;
