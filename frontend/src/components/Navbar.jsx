import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronDown, User, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <>
            <nav className="navbar">
                <div className="container nav-container">
                    <div className="nav-left">
                        <Link to="/" className="logo">book<span style={{ color: '#333' }}>my</span>show</Link>
                        <div className="search-bar">
                            <Search size={18} color="#666" />
                            <input type="text" placeholder="Search for Movies, Events, Plays, Sports and Activities" />
                        </div>
                    </div>
                    <div className="nav-right">
                        <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '14px' }}>
                            Pune <ChevronDown size={16} />
                        </div>
                        {user ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#eee', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                        <User size={18} />
                                    </div>
                                    <span style={{ fontSize: '14px' }}>Hi, {user.name || 'User'}</span>
                                </Link>
                                <button onClick={handleLogout} className="btn" style={{ padding: '4px 12px', fontSize: '12px' }}>Logout</button>
                            </div>
                        ) : (
                            <Link to="/login" className="btn">Sign in</Link>
                        )}
                        <Menu size={24} />
                    </div>
                </div>
            </nav>
            <div className="sub-navbar">
                <div className="container sub-nav-container">
                    <div className="sub-nav-links">
                        <Link to="/">Movies</Link>
                        <Link to="#">Stream</Link>
                        <Link to="#">Events</Link>
                        <Link to="#">Plays</Link>
                        <Link to="#">Sports</Link>
                        <Link to="#">Activities</Link>
                    </div>
                    <div className="sub-nav-links">
                        <Link to="#">ListYourShow</Link>
                        <Link to="#">Corporates</Link>
                        <Link to="#">Offers</Link>
                        <Link to="#">Gift Cards</Link>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;
