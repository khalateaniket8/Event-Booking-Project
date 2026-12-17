const express = require('express');
const router = express.Router();
const{admin} = require('../middleware/adminMiddleware');
 const {protect} = require('../middleware/authMiddleware');
 const {bookEvent, sendOtpBooking, getMyBooking, confirmBooking, deleteBooking} = require('../controller/bookingController');


 router.post('/',protect, bookEvent);
 router.post('/send-otp', sendOtpBooking);
 router.get('/my', protect, getMyBooking);
 router.put('/:id/confirm',protect, admin, confirmBooking);
 router.delete('/:id', protect, deleteBooking);

 module.exports = router;