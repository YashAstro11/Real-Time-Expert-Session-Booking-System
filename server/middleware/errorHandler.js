/**
 * Global error-handling middleware.
 * Returns structured JSON error responses.
 */
const errorHandler = (err, req, res, next) => {
    console.error(`Error: ${err.message}`);

    // Mongoose duplicate key error (E11000)
    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: 'This time slot is already booked. Please choose a different slot.',
        });
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors: messages,
        });
    }

    // Mongoose CastError (invalid ObjectId)
    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: `Invalid ${err.path}: ${err.value}`,
        });
    }

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error',
    });
};

module.exports = errorHandler;
