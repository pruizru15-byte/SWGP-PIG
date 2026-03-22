const express = require('express');
const router = express.Router();
const gestacionController = require('../controllers/gestacionController');
const { verifyToken: authMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, gestacionController.getGestaciones);
router.post('/', authMiddleware, gestacionController.createGestacion);
router.put('/:id', authMiddleware, gestacionController.updateGestacion);

module.exports = router;
