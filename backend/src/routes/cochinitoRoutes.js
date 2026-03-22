const express = require('express');
const router = express.Router();
const cochinitoController = require('../controllers/cochinitoController');
const { verifyToken: authMiddleware } = require('../middleware/authMiddleware');

router.get('/summary', authMiddleware, cochinitoController.getSummary);
router.get('/', authMiddleware, cochinitoController.getCochinitos);
router.get('/:id', authMiddleware, cochinitoController.getCochinitoById);
router.post('/', authMiddleware, cochinitoController.createCochinito);
router.put('/:id', authMiddleware, cochinitoController.updateCochinito);
router.post('/:id/peso', authMiddleware, cochinitoController.registerPeso);
router.get('/:id/history', authMiddleware, cochinitoController.getHistory);

module.exports = router;
