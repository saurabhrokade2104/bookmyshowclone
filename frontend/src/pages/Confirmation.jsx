import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Confirmation = () => {
    const { state } = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        // Auto redirect after 5 seconds
        const timer = setTimeout(() => {
            navigate('/profile');
        }, 5000);
        return () => clearTimeout(timer);
    }, [navigate]);

    if (!state || !state.booking) {
        return <div className="container" style={{ padding: '50px 0' }}>Invalid Booking Data</div>;
    }

    const { booking } = state;

    return (
        <div className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
            <div style={{ maxWidth: '500px', margin: '0 auto', background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#4caf50', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '40px', margin: '0 auto 24px' }}>
                    ✓
                </div>
                <h1 style={{ color: '#333', marginBottom: '8px' }}>Booking Confirmed!</h1>
                <p style={{ color: '#666', marginBottom: '24px' }}>Your tickets have been booked successfully.</p>

                <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: '#666' }}>Booking ID</span>
                        <span style={{ fontWeight: 'bold' }}>{booking.booking_reference}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: '#666' }}>Amount Paid</span>
                        <span style={{ fontWeight: 'bold' }}>Rs. {Number(booking.total_amount).toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: '#666' }}>Seats</span>
                        <span style={{ fontWeight: 'bold', maxWidth: '150px', textAlign: 'right' }}>
                            {booking.seats_booked.map(s => `${s.row_str}${s.col_num}`).join(', ')}
                        </span>
                    </div>
                </div>

                <p style={{ marginTop: '24px', fontSize: '14px', color: '#999' }}>Redirecting to your profile in 5 seconds...</p>
                <button className="btn" style={{ marginTop: '16px' }} onClick={() => navigate('/profile')}>Go to Profile Now</button>
            </div>
        </div>
    );
};

export default Confirmation;
