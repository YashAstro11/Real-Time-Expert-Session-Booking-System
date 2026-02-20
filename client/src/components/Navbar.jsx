import { Link, useLocation } from 'react-router-dom';

function Navbar() {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon">📅</span>
                    <span className="brand-text">ExpertBook</span>
                </Link>
                <div className="navbar-links">
                    <Link
                        to="/"
                        className={`nav-link ${isActive('/') ? 'active' : ''}`}
                    >
                        Experts
                    </Link>
                    <Link
                        to="/my-bookings"
                        className={`nav-link ${isActive('/my-bookings') ? 'active' : ''}`}
                    >
                        My Bookings
                    </Link>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
