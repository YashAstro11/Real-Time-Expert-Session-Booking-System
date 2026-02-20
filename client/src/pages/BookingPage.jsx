import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getExpertById, createBooking } from '../services/api';
import socket from '../services/socket';
import Spinner from '../components/Spinner';

function BookingPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const expertId = searchParams.get('expertId');
    const preDate = searchParams.get('date') || '';
    const preSlot = searchParams.get('slot') || '';

    const [expert, setExpert] = useState(null);
    const [loading, setLoading] = useState(!!expertId);
    const [bookedSlots, setBookedSlots] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        date: preDate,
        timeSlot: preSlot,
        notes: '',
    });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        if (expertId) {
            getExpertById(expertId)
                .then(({ data }) => setExpert(data.data))
                .catch(() => setApiError('Failed to load expert details'))
                .finally(() => setLoading(false));
        }
    }, [expertId]);

    // Listen for real-time slot bookings
    useEffect(() => {
        const handleSlotBooked = (data) => {
            if (data.expertId === expertId) {
                setBookedSlots((prev) => [...prev, `${data.date}_${data.timeSlot}`]);
            }
        };

        socket.on('slotBooked', handleSlotBooked);
        return () => socket.off('slotBooked', handleSlotBooked);
    }, [expertId]);

    const isSlotBooked = (date, slot) =>
        bookedSlots.includes(`${date}_${slot}`);

    const validate = () => {
        const errs = {};
        if (!formData.name.trim()) errs.name = 'Name is required';
        if (!formData.email.trim()) errs.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
            errs.email = 'Invalid email';
        if (!formData.phone.trim()) errs.phone = 'Phone is required';
        if (!formData.date) errs.date = 'Date is required';
        if (!formData.timeSlot) errs.timeSlot = 'Time slot is required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');
        setSuccessMsg('');

        if (!validate()) return;

        if (isSlotBooked(formData.date, formData.timeSlot)) {
            setApiError('This slot has been booked by someone else. Please choose another.');
            return;
        }

        setSubmitting(true);
        try {
            await createBooking({
                expertId,
                ...formData,
            });
            setSuccessMsg(`Booking confirmed for ${formData.timeSlot} on ${formData.date}!`);
            setFormData({
                name: '',
                email: '',
                phone: '',
                date: '',
                timeSlot: '',
                notes: '',
            });
        } catch (err) {
            setApiError(err.response?.data?.message || 'Booking failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (!expertId) {
        return (
            <div className="page-container">
                <div className="empty-state">
                    <p>No expert selected. Please select an expert first.</p>
                    <button onClick={() => navigate('/')} className="btn btn-primary">
                        Browse Experts
                    </button>
                </div>
            </div>
        );
    }

    if (loading) return <Spinner />;

    // Get available dates and slots from expert
    const availableDates = expert?.availableSlots?.map((s) => s.date) || [];
    const selectedDateSlots =
        expert?.availableSlots?.find((s) => s.date === formData.date)?.slots || [];

    return (
        <div className="page-container">
            <button onClick={() => navigate(-1)} className="btn btn-back">
                ← Back
            </button>

            <div className="booking-page-header">
                <h1>Book a Session</h1>
                {expert && (
                    <p className="page-subtitle">
                        with <strong>{expert.name}</strong> — {expert.category}
                    </p>
                )}
            </div>

            {successMsg && (
                <div className="alert alert-success">
                    ✅ {successMsg}
                    <button onClick={() => navigate('/my-bookings')} className="btn btn-link">
                        View My Bookings →
                    </button>
                </div>
            )}

            {apiError && <div className="alert alert-error">⚠️ {apiError}</div>}

            <form onSubmit={handleSubmit} className="booking-form standalone">
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="name">Name *</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Your full name"
                            className={errors.name ? 'error' : ''}
                        />
                        {errors.name && <span className="field-error">{errors.name}</span>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email *</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="your@email.com"
                            className={errors.email ? 'error' : ''}
                        />
                        {errors.email && <span className="field-error">{errors.email}</span>}
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="phone">Phone *</label>
                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Your phone number"
                            className={errors.phone ? 'error' : ''}
                        />
                        {errors.phone && <span className="field-error">{errors.phone}</span>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="date">Date *</label>
                        <select
                            id="date"
                            name="date"
                            value={formData.date}
                            onChange={(e) => {
                                handleChange(e);
                                setFormData((prev) => ({ ...prev, date: e.target.value, timeSlot: '' }));
                            }}
                            className={errors.date ? 'error' : ''}
                        >
                            <option value="">Select date</option>
                            {availableDates.map((d) => (
                                <option key={d} value={d}>
                                    {new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
                                        weekday: 'short',
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </option>
                            ))}
                        </select>
                        {errors.date && <span className="field-error">{errors.date}</span>}
                    </div>
                </div>

                {formData.date && (
                    <div className="form-group">
                        <label>Time Slot *</label>
                        <div className="slots-grid compact">
                            {selectedDateSlots.map((slot) => {
                                const booked = isSlotBooked(formData.date, slot);
                                return (
                                    <button
                                        key={slot}
                                        type="button"
                                        onClick={() => {
                                            if (!booked) {
                                                setFormData((prev) => ({ ...prev, timeSlot: slot }));
                                                setErrors((prev) => ({ ...prev, timeSlot: '' }));
                                            }
                                        }}
                                        disabled={booked}
                                        className={`slot-btn ${booked ? 'booked' : ''} ${formData.timeSlot === slot ? 'selected' : ''
                                            }`}
                                    >
                                        {slot}
                                        {booked && <span className="booked-label">Booked</span>}
                                    </button>
                                );
                            })}
                        </div>
                        {errors.timeSlot && (
                            <span className="field-error">{errors.timeSlot}</span>
                        )}
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="notes">Notes (optional)</label>
                    <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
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
    );
}

export default BookingPage;
