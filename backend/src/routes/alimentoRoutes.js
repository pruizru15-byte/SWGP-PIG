const express = require('express');
const router = express.Router();
const alimentoController = require('../controllers/alimentoController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', verifyToken, alimentoController.getAlimentos);
router.get('/:id', verifyToken, alimentoController.getAlimentoById);
router.post('/', verifyToken, alimentoController.createAlimento);
router.put('/:id', verifyToken, alimentoController.updateAlimento);
router.delete('/:id', verifyToken, alimentoController.deleteAlimento);

module.exports = router;
