const express = require('express');
const router = express.Router();
const {
    createBooking,
    getBookingsByEmail,
    updateBookingStatus,
} = require('../controllers/bookingController');
const { validateBooking, validateStatusUpdate } = require('../middleware/validate');

router.post('/', validateBooking, createBooking);
router.get('/', getBookingsByEmail);
router.patch('/:id/status', validateStatusUpdate, updateBookingStatus);

module.exports = router;
