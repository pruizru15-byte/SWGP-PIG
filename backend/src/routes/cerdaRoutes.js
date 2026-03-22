const express = require('express');
const router = express.Router();
const cerdaController = require('../controllers/cerdaController');
const { verifyToken: authMiddleware } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', authMiddleware, cerdaController.getCerdas);
router.get('/summary', authMiddleware, cerdaController.getSummary);
router.get('/:id', authMiddleware, cerdaController.getCerdaById);
router.post('/', authMiddleware, upload.single('imagen'), cerdaController.createCerda);
router.put('/:id', authMiddleware, upload.single('imagen'), cerdaController.updateCerda);
router.patch('/:id/deactivate', authMiddleware, cerdaController.deactivateCerda);

module.exports = router;
