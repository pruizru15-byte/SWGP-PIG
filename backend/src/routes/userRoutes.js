const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Proteger todas las rutas de usuarios
router.use(verifyToken);

// Rutas (protegidas por autenticación y rol de administrador)
router.get('/', isAdmin, userController.getUsers);
router.post('/', isAdmin, userController.createUser);
router.put('/:id', isAdmin, userController.updateUser);
router.patch('/:id/status', isAdmin, userController.toggleUserStatus);

module.exports = router;
