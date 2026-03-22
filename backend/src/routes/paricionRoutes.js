const express = require('express');
const router = express.Router();
const paricionController = require('../controllers/paricionController');
const { verifyToken: authMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, paricionController.getPariciones);
router.post('/', authMiddleware, paricionController.createParicion);

module.exports = router;
