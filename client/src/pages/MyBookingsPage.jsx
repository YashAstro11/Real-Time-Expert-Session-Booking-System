import { useState } from 'react';
import { getBookingsByEmail } from '../services/api';
import Spinner from '../components/Spinner';

function MyBookingsPage() {
    const [email, setEmail] = useState('');
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!email.trim()) {
            setError('Please enter your email address');
            return;
        }

        setLoading(true);
        setError('');
        setSearched(true);

        try {
            const { data } = await getBookingsByEmail(email.trim());
            setBookings(data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch bookings');
        } finally {
            setLoading(false);
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Pending':
                return 'badge-pending';
            case 'Confirmed':
                return 'badge-confirmed';
            case 'Completed':
                return 'badge-completed';
            default:
                return '';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Pending':
                return '🕐';
            case 'Confirmed':
                return '✅';
            case 'Completed':
                return '🎉';
            default:
                return '';
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>My Bookings</h1>
                <p className="page-subtitle">
                    Enter your email to view your session bookings
                </p>
            </div>

            <form onSubmit={handleSearch} className="email-search-form">
                <input
                    type="email"
                    placeholder="Enter your email address..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="search-input"
                    required
                />
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Searching...' : 'Find Bookings'}
                </button>
            </form>

            {loading && <Spinner />}

            {error && (
                <div className="error-state">
                    <p>⚠️ {error}</p>
                </div>
            )}

            {!loading && searched && bookings.length === 0 && !error && (
                <div className="empty-state">
                    <p>No bookings found for this email address.</p>
                </div>
            )}

            {bookings.length > 0 && (
                <div className="bookings-list">
                    <h2>{bookings.length} Booking{bookings.length > 1 ? 's' : ''} Found</h2>
                    {bookings.map((booking) => (
                        <div key={booking._id} className="booking-card">
                            <div className="booking-card-header">
                                <div className="booking-expert-info">
                                    <h3>
                                        {booking.expertId?.name || 'Expert'}
                                    </h3>
                                    <span className="category-badge small">
                                        {booking.expertId?.category || 'N/A'}
                                    </span>
                                </div>
                                <span className={`status-badge ${getStatusClass(booking.status)}`}>
                                    {getStatusIcon(booking.status)} {booking.status}
                                </span>
                            </div>
                            <div className="booking-card-body">
                                <div className="booking-detail">
                                    <span className="detail-label">📅 Date</span>
                                    <span className="detail-value">
                                        {new Date(booking.date + 'T00:00:00').toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            month: 'long',
                                            day: 'numeric',
                                            year: 'numeric',
                                        })}
                                    </span>
                                </div>
                                <div className="booking-detail">
                                    <span className="detail-label">⏰ Time</span>
                                    <span className="detail-value">{booking.timeSlot}</span>
                                </div>
                                <div className="booking-detail">
                                    <span className="detail-label">📧 Email</span>
                                    <span className="detail-value">{booking.email}</span>
                                </div>
                                <div className="booking-detail">
                                    <span className="detail-label">📱 Phone</span>
                                    <span className="detail-value">{booking.phone}</span>
                                </div>
                                {booking.notes && (
                                    <div className="booking-detail">
                                        <span className="detail-label">📝 Notes</span>
                                        <span className="detail-value">{booking.notes}</span>
                                    </div>
                                )}
                            </div>
                            <div className="booking-card-footer">
                                <span className="booking-time">
                                    Booked on{' '}
                                    {new Date(booking.createdAt).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyBookingsPage;
