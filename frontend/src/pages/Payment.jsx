import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchApi } from '../api';

const Payment = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [method, setMethod] = useState('card');

    if (!state || !state.selectedSeats) {
        return <div className="container" style={{ padding: '50px 0' }}>Invalid Payment Session</div>;
    }

    const { showId, selectedSeats, total } = state;
    const convenienceFee = total * 0.1; // 10% fee
    const finalTotal = total + convenienceFee;

    const handlePayment = async () => {
        setLoading(true);
        try {
            const response = await fetchApi('/bookings', {
                method: 'POST',
                body: JSON.stringify({
                    showId,
                    seatIds: selectedSeats.map(s => s.id),
                    totalAmount: finalTotal
                })
            });
            // Redirect to confirmation
            navigate('/booking-confirmation', { state: { booking: response.booking } });
        } catch (err) {
            alert(err.message || 'Payment failed or session expired.');
            navigate(-1); // go back to seats
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '40px 16px', display: 'flex', gap: '30px', background: '#f5f5f5', minHeight: 'calc(100vh - 120px)' }}>
            {/* Payment Options */}
            <div style={{ flex: 2, background: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <h2>Payment Options</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '24px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', border: method === 'card' ? '2px solid var(--bms-red)' : '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }}>
                        <input type="radio" name="payment" checked={method === 'card'} onChange={() => setMethod('card')} />
                        <strong>Credit / Debit Card</strong>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', border: method === 'upi' ? '2px solid var(--bms-red)' : '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }}>
                        <input type="radio" name="payment" checked={method === 'upi'} onChange={() => setMethod('upi')} />
                        <strong>UPI</strong>
                    </label>
                </div>

                <button
                    className="btn book-btn"
                    style={{ width: '100%', marginTop: '30px', padding: '16px', fontSize: '18px' }}
                    onClick={handlePayment}
                    disabled={loading}
                >
                    {loading ? 'Processing...' : `Pay Rs. ${finalTotal.toFixed(2)}`}
                </button>
            </div>

            {/* Order Summary */}
            <div style={{ flex: 1, background: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', height: 'max-content' }}>
                <h3>Order Summary</h3>
                <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', color: '#444' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Tickets ({selectedSeats.length})</span>
                        <span>Rs. {total.toFixed(2)}</span>
                    </div>
                    <div className="seats-list" style={{ fontSize: '12px', color: '#666' }}>
                        {selectedSeats.map(s => `${s.row_str}${s.col_num}`).join(', ')}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Convenience fees</span>
                        <span>Rs. {convenienceFee.toFixed(2)}</span>
                    </div>
                    <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '10px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', color: '#222' }}>
                        <span>Total Payable</span>
                        <span>Rs. {finalTotal.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payment;
