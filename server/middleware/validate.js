/**
 * Validation middleware for booking creation.
 * Checks all required fields are present and valid.
 */
const validateBooking = (req, res, next) => {
    const { expertId, name, email, phone, date, timeSlot } = req.body;
    const errors = [];

    if (!expertId) errors.push('Expert ID is required');
    if (!name || !name.trim()) errors.push('Name is required');
    if (!email || !email.trim()) errors.push('Email is required');
    if (!phone || !phone.trim()) errors.push('Phone number is required');
    if (!date || !date.trim()) errors.push('Date is required');
    if (!timeSlot || !timeSlot.trim()) errors.push('Time slot is required');

    // Basic email validation
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.push('Please provide a valid email address');
    }

    // Date format validation (YYYY-MM-DD)
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
        errors.push('Date must be in YYYY-MM-DD format');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors,
        });
    }

    next();
};

/**
 * Validation middleware for booking status update.
 */
const validateStatusUpdate = (req, res, next) => {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Completed'];

    if (!status) {
        return res.status(400).json({
            success: false,
            message: 'Status is required',
        });
    }

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: `Status must be one of: ${validStatuses.join(', ')}`,
        });
    }

    next();
};

module.exports = { validateBooking, validateStatusUpdate };
