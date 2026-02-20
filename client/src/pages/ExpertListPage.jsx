import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getExperts } from '../services/api';
import Spinner from '../components/Spinner';

function ExpertListPage() {
    const [experts, setExperts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, pages: 1 });

    const categories = ['All', 'Technology', 'Finance', 'Healthcare', 'Education'];

    const fetchExperts = async () => {
        setLoading(true);
        setError('');
        try {
            const params = { page, limit: 5 };
            if (category && category !== 'All') params.category = category;
            if (search.trim()) params.search = search.trim();

            const { data } = await getExperts(params);
            setExperts(data.data);
            setPagination(data.pagination);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch experts');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExperts();
    }, [page, category]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchExperts();
    };

    const handleCategoryChange = (cat) => {
        setCategory(cat);
        setPage(1);
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        for (let i = 0; i < 5; i++) {
            stars.push(
                <span key={i} className={`star ${i < fullStars ? 'filled' : ''}`}>
                    ★
                </span>
            );
        }
        return stars;
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Find an Expert</h1>
                <p className="page-subtitle">
                    Browse our curated list of professionals and book your session
                </p>
            </div>

            {/* Search & Filters */}
            <div className="filters-section">
                <form onSubmit={handleSearch} className="search-form">
                    <input
                        type="text"
                        placeholder="Search by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="search-input"
                    />
                    <button type="submit" className="btn btn-primary">
                        Search
                    </button>
                </form>

                <div className="category-filters">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => handleCategoryChange(cat === 'All' ? '' : cat)}
                            className={`category-chip ${(cat === 'All' && !category) || category === cat ? 'active' : ''
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <Spinner />
            ) : error ? (
                <div className="error-state">
                    <p>⚠️ {error}</p>
                    <button onClick={fetchExperts} className="btn btn-secondary">
                        Retry
                    </button>
                </div>
            ) : experts.length === 0 ? (
                <div className="empty-state">
                    <p>No experts found. Try a different search or filter.</p>
                </div>
            ) : (
                <>
                    <div className="experts-grid">
                        {experts.map((expert) => (
                            <Link
                                to={`/experts/${expert._id}`}
                                key={expert._id}
                                className="expert-card"
                            >
                                <div className="expert-card-header">
                                    <div className="expert-avatar">
                                        {expert.name.charAt(0)}
                                    </div>
                                    <div className="expert-info">
                                        <h3>{expert.name}</h3>
                                        <span className="category-badge">{expert.category}</span>
                                    </div>
                                </div>
                                <div className="expert-card-body">
                                    <div className="expert-meta">
                                        <span className="meta-item">
                                            💼 {expert.experience} years exp.
                                        </span>
                                        <span className="meta-item">
                                            <span className="rating-stars">{renderStars(expert.rating)}</span>
                                            <span className="rating-value">{expert.rating.toFixed(1)}</span>
                                        </span>
                                    </div>
                                    <div className="slot-count">
                                        {expert.availableSlots?.reduce(
                                            (sum, d) => sum + d.slots.length,
                                            0
                                        )}{' '}
                                        slots available
                                    </div>
                                </div>
                                <div className="expert-card-footer">
                                    <span className="view-link">View Details →</span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="pagination">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="btn btn-secondary pagination-btn"
                            >
                                ← Prev
                            </button>
                            <span className="pagination-info">
                                Page {page} of {pagination.pages} ({pagination.total} experts)
                            </span>
                            <button
                                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                                disabled={page === pagination.pages}
                                className="btn btn-secondary pagination-btn"
                            >
                                Next →
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default ExpertListPage;
