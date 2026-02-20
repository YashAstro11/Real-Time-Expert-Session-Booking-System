require('dotenv').config();
const mongoose = require('mongoose');
const Expert = require('./models/Expert');

const connectDB = require('./config/db');

/**
 * Generate date string in YYYY-MM-DD format for the next N days
 */
const getNextDates = (count) => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < count; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dates.push(`${year}-${month}-${day}`);
    }
    return dates;
};

const timeSlots = [
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '01:00 PM',
    '02:00 PM',
    '03:00 PM',
    '04:00 PM',
    '05:00 PM',
];

const experts = [
    {
        name: 'Dr. Ananya Sharma',
        category: 'Technology',
        experience: 12,
        rating: 4.8,
    },
    {
        name: 'Rajesh Kumar',
        category: 'Finance',
        experience: 8,
        rating: 4.5,
    },
    {
        name: 'Priya Patel',
        category: 'Healthcare',
        experience: 15,
        rating: 4.9,
    },
    {
        name: 'Vikram Singh',
        category: 'Technology',
        experience: 6,
        rating: 4.2,
    },
    {
        name: 'Meera Joshi',
        category: 'Education',
        experience: 10,
        rating: 4.7,
    },
];

const seedDB = async () => {
    try {
        await connectDB();

        // Clear existing data
        await Expert.deleteMany({});
        console.log('Existing experts cleared');

        const dates = getNextDates(5);

        // Add available slots for next 5 days to each expert
        const expertsWithSlots = experts.map((expert) => ({
            ...expert,
            availableSlots: dates.map((date) => ({
                date,
                slots: [...timeSlots],
            })),
        }));

        await Expert.insertMany(expertsWithSlots);
        console.log('5 experts seeded successfully with slots for the next 5 days');
        console.log('Dates:', dates.join(', '));

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error.message);
        process.exit(1);
    }
};

seedDB();
