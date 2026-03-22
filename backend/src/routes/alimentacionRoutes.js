const express = require('express');
const router = express.Router();
const alimentacionController = require('../controllers/alimentacionController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', verifyToken, alimentacionController.getAlimentaciones);
router.get('/:id', verifyToken, alimentacionController.getAlimentacionById);
router.post('/', verifyToken, alimentacionController.createAlimentacion);
router.put('/:id', verifyToken, alimentacionController.updateAlimentacion);
router.delete('/:id', verifyToken, alimentacionController.deleteAlimentacion);

module.exports = router;
