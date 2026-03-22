const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendarController');

// Obtener todos los eventos (agregados + personalizados)
router.get('/events', calendarController.getEvents);

// Gestión de eventos personalizados
router.post('/events', calendarController.createEvent);
router.put('/events/:id', calendarController.updateEvent);
router.delete('/events/:id', calendarController.deleteEvent);

module.exports = router;
