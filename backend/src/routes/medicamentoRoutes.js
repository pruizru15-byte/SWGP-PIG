const express = require('express');
const router = express.Router();
const medicamentoController = require('../controllers/medicamentoController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', verifyToken, medicamentoController.getMedicamentos);
router.get('/:id', verifyToken, medicamentoController.getMedicamentoById);
router.post('/', verifyToken, medicamentoController.createMedicamento);
router.put('/:id', verifyToken, medicamentoController.updateMedicamento);
router.delete('/:id', verifyToken, medicamentoController.deleteMedicamento);

module.exports = router;

module.exports = router;
