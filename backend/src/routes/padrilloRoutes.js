const express = require('express');
const router = express.Router();
const padrilloController = require('../controllers/padrilloController');
const { verifyToken: authMiddleware } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', authMiddleware, padrilloController.getPadrillos);
router.get('/summary', authMiddleware, padrilloController.getSummary);
router.get('/:id', authMiddleware, padrilloController.getPadrilloById);
router.post('/', authMiddleware, upload.single('imagen'), padrilloController.createPadrillo);
router.put('/:id', authMiddleware, upload.single('imagen'), padrilloController.updatePadrillo);
router.patch('/:id/deactivate', authMiddleware, padrilloController.deactivatePadrillo);

module.exports = router;
