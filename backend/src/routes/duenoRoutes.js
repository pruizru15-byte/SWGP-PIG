const express = require('express');
const router = express.Router();
const duenoController = require('../controllers/duenoController');
const { verifyToken: authMiddleware } = require('../middleware/authMiddleware');

router.get('/reporte-proyectado', authMiddleware, duenoController.getReporteMensual);
router.get('/summary', authMiddleware, duenoController.getSummary);
router.get('/', authMiddleware, duenoController.getAll);
router.get('/:id', authMiddleware, duenoController.getById);
router.post('/', authMiddleware, duenoController.create);
router.put('/:id', authMiddleware, duenoController.update);
router.delete('/:id', authMiddleware, duenoController.delete);

module.exports = router;
