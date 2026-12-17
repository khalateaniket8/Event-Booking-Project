const express = require('express');
const router = express.Router();
const {admin} = require('../middleware/adminMiddleware');
const {protect} = require('../middleware/authMiddleware');
const {getAllEvents, getEventById, createEvent, updateEvent, deleteEvent} = require('../controller/eventController');

router.get('/', getAllEvents);
router.get('/:id', getEventById);
router.post('/', protect, admin, createEvent);
router.put('/:id', protect, admin, updateEvent);
router.delete('/:id', protect, admin, deleteEvent);

module.exports = router;