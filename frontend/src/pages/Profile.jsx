import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const { user: authUser, logout } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [userDetails, setUserDetails] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authUser) {
            navigate('/login');
            return;
        }

        const loadProfileData = async () => {
            try {
                const [bookingsData, profileData] = await Promise.all([
                    fetchApi('/bookings'),
                    fetchApi('/user/profile')
                ]);
                setBookings(bookingsData);
                setUserDetails(profileData);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadProfileData();
    }, [authUser, navigate]);

    const handleCancel = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) return;
        try {
            await fetchApi('/bookings/cancel', {
                method: 'POST',
                body: JSON.stringify({ bookingId })
            });
            alert('Booking cancelled successfully.');
            setBookings(prev => prev.filter(b => b.id !== bookingId));
        } catch (err) {
            alert(err.message || 'Failed to cancel booking');
        }
    };

    if (!authUser) return null;

    return (
        <div className="container" style={{ padding: '40px 16px', display: 'flex', gap: '30px', alignItems: 'flex-start' }}>

            {/* Sidebar Profile Info */}
            <div style={{ flex: 1, background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: '#eee', margin: '0 auto 16px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '32px', color: '#999', overflow: 'hidden' }}>
                    {userDetails?.profile_picture_url ? (
                        <img src={userDetails.profile_picture_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                        authUser.name ? authUser.name.charAt(0).toUpperCase() : 'U'
                    )}
                </div>

                {loading ? (
                    <p>Loading profile...</p>
                ) : (
                    <>
                        <h3>{userDetails?.name || authUser.name}</h3>
                        <p style={{ color: '#666', marginBottom: '8px' }}>{userDetails?.email || authUser.email}</p>
                        <p style={{ fontSize: '12px', color: '#999', marginBottom: '24px' }}>
                            Member since {userDetails?.created_at ? new Date(userDetails.created_at).getFullYear() : '2026'}
                        </p>
                    </>
                )}

                <button className="btn" style={{ width: '100%', background: '#fff', color: '#333', border: '1px solid #ddd' }}>Edit Profile</button>
                {authUser.role === 'admin' && (
                    <button className="btn" style={{ width: '100%', marginTop: '16px', background: 'var(--bms-dark)' }} onClick={() => navigate('/admin')}>
                        Admin Dashboard
                    </button>
                )}
            </div>

            {/* Bookings List */}
            <div style={{ flex: 2.5, background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <h2>My Bookings</h2>

                {loading ? (
                    <div style={{ marginTop: '20px' }}>Loading...</div>
                ) : bookings.length === 0 ? (
                    <div style={{ marginTop: '40px', textAlign: 'center', color: '#666' }}>
                        <p>You have no recent bookings.</p>
                        <button className="btn" style={{ marginTop: '16px' }} onClick={() => navigate('/')}>Browse Movies</button>
                    </div>
                ) : (
                    <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {bookings.map(booking => (
                            <div key={booking.id} style={{ display: 'flex', gap: '20px', border: '1px solid #eee', borderRadius: '8px', padding: '16px' }}>
                                <img src={booking.poster_url} alt="poster" style={{ width: '80px', borderRadius: '4px', objectFit: 'cover' }} />
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ marginBottom: '8px' }}>{booking.movie_title}</h3>
                                    <div style={{ color: '#666', fontSize: '14px', marginBottom: '4px' }}>{booking.theater_name}</div>
                                    <div style={{ color: '#666', fontSize: '14px', marginBottom: '12px' }}>
                                        {new Date(booking.date).toLocaleDateString()} | {new Date('1970-01-01T' + booking.show_time + 'Z').toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })}
                                    </div>
                                    {booking.seats_booked && Array.isArray(booking.seats_booked) && (
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <span style={{ background: '#f5f5f5', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                                                Seats: {booking.seats_booked.map(s => `${s.row_str}${s.col_num} `).join(', ')}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    <div style={{ fontSize: '12px', color: '#999' }}>Booking ID: {booking.booking_reference}</div>
                                    <div style={{ fontWeight: 'bold', fontSize: '18px' }}>Rs. {Number(booking.total_amount).toFixed(2)}</div>
                                    <button
                                        onClick={() => handleCancel(booking.id)}
                                        style={{ background: 'transparent', color: 'var(--bms-red)', border: '1px solid var(--bms-red)', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', marginTop: '10px' }}
                                    >
                                        Cancel Booking
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
};

export default Profile;
