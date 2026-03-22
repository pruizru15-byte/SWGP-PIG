const express = require('express');
const router = express.Router();
const proveedorController = require('../controllers/proveedorController');

// 1. Importación correcta mediante destructuring
const { verifyToken } = require('../middleware/authMiddleware');

// 2. Aplicar el middleware globalmente a este router
// Esto asegura que req.user esté disponible para todos los controladores
router.use(verifyToken);

// --- Definición de Rutas CRUD ---

// Obtener todos los proveedores
router.get('/', proveedorController.getAll);

// Obtener un proveedor específico por ID
router.get('/:id', proveedorController.getById);

// Registrar un nuevo proveedor
router.post('/', proveedorController.create);

// Actualizar un proveedor existente
router.put('/:id', proveedorController.update);

// Eliminar (lógicamente) un proveedor
router.delete('/:id', proveedorController.delete);

module.exports = router;