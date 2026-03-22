const express = require('express');
const router = express.Router();
const mataderoController = require('../controllers/mataderoController');
const auth = require('../middleware/authMiddleware');

router.use(auth.verifyToken);

router.get('/engorde', mataderoController.getEngordeCochinitos);
router.get('/historial', mataderoController.getHistorialMatadero);
router.post('/procesar/:id', mataderoController.processedSlaughter);

module.exports = router;
