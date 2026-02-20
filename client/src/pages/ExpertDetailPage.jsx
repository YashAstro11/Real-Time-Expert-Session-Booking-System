import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExpertById, createBooking } from '../services/api';
import socket from '../services/socket';
import Spinner from '../components/Spinner';

function ExpertDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [expert, setExpert] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [bookedSlots, setBookedSlots] = useState([]);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedSlot, setSelectedSlot] = useState('');
    const [showBookingForm, setShowBookingForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        notes: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [formError, setFormError] = useState('');

    useEffect(() => {
        const fetchExpert = async () => {
            try {
                const { data } = await getExpertById(id);
                setExpert(data.data);
                if (data.data.availableSlots?.length > 0) {
                    setSelectedDate(data.data.availableSlots[0].date);
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load expert details');
            } finally {
                setLoading(false);
            }
        };
        fetchExpert();
    }, [id]);

    // Listen for real-time slot bookings
    useEffect(() => {
        const handleSlotBooked = (data) => {
            if (data.expertId === id) {
                setBookedSlots((prev) => [
                    ...prev,
                    `${data.date}_${data.timeSlot}`,
                ]);
            }
        };

        socket.on('slotBooked', handleSlotBooked);
        return () => socket.off('slotBooked', handleSlotBooked);
    }, [id]);

    const isSlotBooked = (date, slot) => {
        return bookedSlots.includes(`${date}_${slot}`);
    };

    const handleSlotSelect = (date, slot) => {
        if (isSlotBooked(date, slot)) return;
        setSelectedDate(date);
        setSelectedSlot(slot);
        setShowBookingForm(true);
        setSuccessMsg('');
        setFormError('');
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setSubmitting(true);

        // Basic validation
        if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
            setFormError('Please fill in all required fields');
            setSubmitting(false);
            return;
        }

        try {
            await createBooking({
                expertId: id,
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                date: selectedDate,
                timeSlot: selectedSlot,
                notes: formData.notes,
            });

            setSuccessMsg(
                `Booking confirmed for ${selectedSlot} on ${selectedDate}!`
            );
            setShowBookingForm(false);
            setFormData({ name: '', email: '', phone: '', notes: '' });
            setSelectedSlot('');
        } catch (err) {
            const msg =
                err.response?.data?.message || 'Failed to create booking. Please try again.';
            setFormError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <Spinner />;
    if (error) {
        return (
            <div className="page-container">
                <div className="error-state">
                    <p>⚠️ {error}</p>
                    <button onClick={() => navigate('/')} className="btn btn-secondary">
                        Back to Experts
                    </button>
                </div>
            </div>
        );
    }

    const currentDateSlots = expert?.availableSlots?.find(
        (s) => s.date === selectedDate
    );

    return (
        <div className="page-container">
            <button onClick={() => navigate('/')} className="btn btn-back">
                ← Back to Experts
            </button>

            {/* Expert Info Card */}
            <div className="expert-detail-card">
                <div className="expert-detail-header">
                    <div className="expert-avatar large">
                        {expert.name.charAt(0)}
                    </div>
                    <div className="expert-detail-info">
                        <h1>{expert.name}</h1>
                        <span className="category-badge large">{expert.category}</span>
                        <div className="expert-detail-meta">
                            <span>💼 {expert.experience} years experience</span>
                            <span>⭐ {expert.rating.toFixed(1)} rating</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Success Message */}
            {successMsg && (
                <div className="alert alert-success">
                    ✅ {successMsg}
                    <button onClick={() => navigate('/my-bookings')} className="btn btn-link">
                        View My Bookings →
                    </button>
                </div>
            )}

            {/* Date Tabs */}
            <div className="slots-section">
                <h2>Available Slots</h2>
                <div className="date-tabs">
                    {expert.availableSlots?.map((dateSlot) => (
                        <button
                            key={dateSlot.date}
                            onClick={() => {
                                setSelectedDate(dateSlot.date);
                                setSelectedSlot('');
                                setShowBookingForm(false);
                            }}
                            className={`date-tab ${selectedDate === dateSlot.date ? 'active' : ''}`}
                        >
                            <span className="date-label">
                                {new Date(dateSlot.date + 'T00:00:00').toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                })}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Time Slots Grid */}
                {currentDateSlots && (
                    <div className="slots-grid">
                        {currentDateSlots.slots.map((slot) => {
                            const booked = isSlotBooked(selectedDate, slot);
                            const selected = selectedSlot === slot;
                            return (
                                <button
                                    key={slot}
                                    onClick={() => handleSlotSelect(selectedDate, slot)}
                                    disabled={booked}
                                    className={`slot-btn ${booked ? 'booked' : ''} ${selected ? 'selected' : ''
                                        }`}
                                >
                                    {slot}
                                    {booked && <span className="booked-label">Booked</span>}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Booking Form */}
            {showBookingForm && (
                <div className="booking-form-section">
                    <h2>Book Session — {selectedSlot} on {selectedDate}</h2>
                    {formError && <div className="alert alert-error">⚠️ {formError}</div>}
                    <form onSubmit={handleSubmit} className="booking-form">
                        <div className="form-group">
                            <label htmlFor="name">Name *</label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Your full name"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="email">Email *</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder="your@email.com"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="phone">Phone *</label>
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleInputChange}
                                placeholder="Your phone number"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="notes">Notes (optional)</label>
                            <textarea
                                id="notes"
                                name="notes"
                                value={formData.notes}
                                onChange={handleInputChange}
                                placeholder="Anything you'd like the expert to know..."
                                rows="3"
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary btn-large"
                            disabled={submitting}
                        >
                            {submitting ? 'Booking...' : 'Confirm Booking'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}

export default ExpertDetailPage;
