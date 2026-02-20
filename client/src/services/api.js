import axios from 'axios';

const API = axios.create({
    baseURL: 'https://real-time-expert-session-booking-system.onrender.com/api',
});

// ==================== Expert APIs ====================

export const getExperts = (params = {}) => {
    return API.get('/experts', { params });
};

export const getExpertById = (id) => {
    return API.get(`/experts/${id}`);
};

// ==================== Booking APIs ====================

export const createBooking = (bookingData) => {
    return API.post('/bookings', bookingData);
};

export const getBookingsByEmail = (email) => {
    return API.get('/bookings', { params: { email } });
};

export const updateBookingStatus = (id, status) => {
    return API.patch(`/bookings/${id}/status`, { status });
};

export default API;
