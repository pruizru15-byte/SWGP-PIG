const express = require('express');
const router = express.Router();
const pelaController = require('../controllers/pelaController');
const auth = require('../middleware/authMiddleware');

router.use(auth.verifyToken);

router.post('/', pelaController.registrarPela);
router.get('/', pelaController.getPelas);
router.get('/pendientes', pelaController.getPendientesPela);
router.get('/:id', pelaController.getPelaById);
router.post('/:id/ventas', pelaController.registrarVentaParte);
router.put('/ventas/:ventaId/pago', pelaController.updatePagoVenta);
router.get('/:id/balance', pelaController.getBalance);

module.exports = router;
