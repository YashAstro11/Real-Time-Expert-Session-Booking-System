const mongoose = require('mongoose');

const expertSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Expert name is required'],
        trim: true,
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true,
    },
    experience: {
        type: Number,
        required: [true, 'Experience is required'],
        min: [0, 'Experience cannot be negative'],
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
    },
    availableSlots: [
        {
            date: {
                type: String,
                required: true,
            },
            slots: {
                type: [String],
                default: [],
            },
        },
    ],
});

module.exports = mongoose.model('Expert', expertSchema);
