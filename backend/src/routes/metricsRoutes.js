const express = require('express');
const router = express.Router();
const metricsController = require('../controllers/metricsController');
const { verifyToken: authMiddleware } = require('../middleware/authMiddleware');

router.get('/dashboard', authMiddleware, metricsController.getDashboardData);

module.exports = router;
