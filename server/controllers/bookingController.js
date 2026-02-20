const Booking = require('../models/Booking');
const Expert = require('../models/Expert');
const asyncHandler = require('../middleware/asyncHandler');

/**
 * @desc    Create a new booking
 * @route   POST /api/bookings
 * @access  Public
 */
const createBooking = asyncHandler(async (req, res) => {
    const { expertId, name, email, phone, date, timeSlot, notes } = req.body;

    // Verify expert exists
    const expert = await Expert.findById(expertId);
    if (!expert) {
        const error = new Error('Expert not found');
        error.statusCode = 404;
        throw error;
    }

    // Verify the slot is available in expert's schedule
    const dateSlot = expert.availableSlots.find((s) => s.date === date);
    if (!dateSlot || !dateSlot.slots.includes(timeSlot)) {
        const error = new Error('Selected time slot is not available for this expert');
        error.statusCode = 400;
        throw error;
    }

    // Create the booking (compound unique index prevents duplicates)
    const booking = await Booking.create({
        expertId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        date: date.trim(),
        timeSlot: timeSlot.trim(),
        notes: notes ? notes.trim() : '',
    });

    // Emit real-time event via Socket.io
    const io = req.app.get('io');
    if (io) {
        io.emit('slotBooked', {
            expertId: booking.expertId,
            date: booking.date,
            timeSlot: booking.timeSlot,
        });
    }

    res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: booking,
    });
});

/**
 * @desc    Get bookings by email
 * @route   GET /api/bookings?email=
 * @access  Public
 */
const getBookingsByEmail = asyncHandler(async (req, res) => {
    const { email } = req.query;

    if (!email) {
        const error = new Error('Email query parameter is required');
        error.statusCode = 400;
        throw error;
    }

    const bookings = await Booking.find({ email: email.toLowerCase() })
        .populate('expertId', 'name category')
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        data: bookings,
    });
});

/**
 * @desc    Update booking status
 * @route   PATCH /api/bookings/:id/status
 * @access  Public
 */
const updateBookingStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;

    const booking = await Booking.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
    );

    if (!booking) {
        const error = new Error('Booking not found');
        error.statusCode = 404;
        throw error;
    }

    res.status(200).json({
        success: true,
        message: `Booking status updated to ${status}`,
        data: booking,
    });
});

module.exports = { createBooking, getBookingsByEmail, updateBookingStatus };
