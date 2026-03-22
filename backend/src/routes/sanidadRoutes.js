const express = require('express');
const router = express.Router();
const sanidadController = require('../controllers/sanidadController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', verifyToken, sanidadController.getSanidadRecords);
router.post('/', verifyToken, sanidadController.createSanidadRecord);
router.put('/:id', verifyToken, sanidadController.updateSanidadRecord);
router.delete('/:id', verifyToken, sanidadController.deleteSanidadRecord);

module.exports = router;

module.exports = router;
