const Expert = require('../models/Expert');
const asyncHandler = require('../middleware/asyncHandler');

/**
 * @desc    Get all experts with pagination, category filter, and name search
 * @route   GET /api/experts
 * @access  Public
 */
const getExperts = asyncHandler(async (req, res) => {
    const { page = 1, limit = 5, category, search } = req.query;

    const query = {};

    // Category filter
    if (category) {
        query.category = { $regex: category, $options: 'i' };
    }

    // Search by name
    if (search) {
        query.name = { $regex: search, $options: 'i' };
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [experts, total] = await Promise.all([
        Expert.find(query).skip(skip).limit(limitNum).sort({ rating: -1 }),
        Expert.countDocuments(query),
    ]);

    res.status(200).json({
        success: true,
        data: experts,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: Math.ceil(total / limitNum),
        },
    });
});

/**
 * @desc    Get single expert by ID
 * @route   GET /api/experts/:id
 * @access  Public
 */
const getExpertById = asyncHandler(async (req, res) => {
    const expert = await Expert.findById(req.params.id);

    if (!expert) {
        const error = new Error('Expert not found');
        error.statusCode = 404;
        throw error;
    }

    res.status(200).json({
        success: true,
        data: expert,
    });
});

module.exports = { getExperts, getExpertById };
