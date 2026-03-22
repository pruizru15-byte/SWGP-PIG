const express = require('express');
const router = express.Router();
const reportesController = require('../controllers/reportesController');
const auth = require('../middleware/authMiddleware');

router.use(auth.verifyToken);

router.get('/dashboard', reportesController.getReportesEstrategicos);

module.exports = router;
