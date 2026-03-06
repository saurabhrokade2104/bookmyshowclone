import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchApi } from '../api';
import { useAuth } from '../context/AuthContext';

const SeatSelection = () => {
    const { showId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [seats, setSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [loading, setLoading] = useState(true);

    // Use a ref for selectedSeats to access latest inside setInterval
    const selectedSeatsRef = useRef(selectedSeats);
    useEffect(() => {
        selectedSeatsRef.current = selectedSeats;
    }, [selectedSeats]);

    const fetchSeats = async () => {
        try {
            const data = await fetchApi(`/seats/${showId}`);
            setSeats(data);
        } catch (err) {
            console.error('Failed to fetch seats', err);
        } finally {
            if (loading) setLoading(false);
        }
    };

    // Poll every 5 seconds
    useEffect(() => {
        fetchSeats();
        const interval = setInterval(fetchSeats, 5000);
        return () => clearInterval(interval);
    }, [showId]);

    const toggleSeat = async (seat) => {
        if (!user) {
            alert("Please login to select seats.");
            navigate('/login');
            return;
        }

        // If it's booked, ignore
        if (seat.status === 'BOOKED') return;

        // If it's held by SOMEONE ELSE, ignore
        if (seat.status === 'HELD' && seat.held_by !== user.id && seat.held_by !== null) return;

        const isSelected = selectedSeats.find(s => s.id === seat.id);

        if (isSelected) {
            // Release hold on backend
            try {
                await fetchApi(`/seats/release`, {
                    method: 'POST',
                    body: JSON.stringify({ seatId: seat.id })
                });
                setSelectedSeats(prev => prev.filter(s => s.id !== seat.id));
                fetchSeats(); // Refresh immediately
            } catch (err) {
                console.error(err);
            }
        } else {
            // Hold seat on backend
            try {
                await fetchApi(`/seats/hold`, {
                    method: 'POST',
                    body: JSON.stringify({ seatIds: [seat.id] })
                });
                setSelectedSeats(prev => [...prev, seat]);
                fetchSeats(); // Refresh immediately
            } catch (err) {
                alert(err.message || 'Seat is no longer available');
                fetchSeats();
            }
        }
    };

    const calculateTotal = () => {
        return selectedSeats.reduce((acc, seat) => acc + Number(seat.price), 0);
    };

    const proceedToPay = () => {
        if (selectedSeats.length === 0) return;
        // Pass data to payment page
        navigate('/payment', { state: { showId, selectedSeats, total: calculateTotal() } });
    };

    if (loading) return <div className="container" style={{ padding: '50px 0' }}>Loading...</div>;

    // Group seats by Category then Row
    const groupedSeats = seats.reduce((acc, seat) => {
        if (!acc[seat.category]) acc[seat.category] = {};
        if (!acc[seat.category][seat.row_str]) acc[seat.category][seat.row_str] = [];
        acc[seat.category][seat.row_str].push(seat);
        return acc;
    }, {});

    return (
        <div className="seat-map-container">
            <div className="screen-indicator">Screen this way</div>

            <div className="container seats-grid">
                {/* Render categories order: Platinum, Gold, Silver for visual hierarchy bottom up? Actually BMS shows from top to bottom usually Silver, Gold, Platinum based on distance from screen.*/}
                {['Silver', 'Gold', 'Platinum'].map(category => (
                    groupedSeats[category] && (
                        <div key={category} style={{ width: '100%', marginBottom: '30px' }}>
                            <div style={{ paddingBottom: '10px', borderBottom: '1px solid #ddd', color: '#666', fontSize: '14px', marginBottom: '20px' }}>
                                {category} - Rs {groupedSeats[category][Object.keys(groupedSeats[category])[0]][0].price}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
                                {Object.keys(groupedSeats[category]).sort().map(row => (
                                    <div key={row} className="seat-row">
                                        <div className="row-label">{row}</div>
                                        {groupedSeats[category][row].map(seat => {
                                            let classNames = ['seat'];

                                            if (seat.status === 'BOOKED') {
                                                classNames.push('booked');
                                            } else if (seat.status === 'HELD') {
                                                if (user && seat.held_by === user.id) {
                                                    classNames.push('my-held');
                                                } else {
                                                    classNames.push('held');
                                                }
                                            } else {
                                                classNames.push('available');
                                            }

                                            // Local selected state visualization (should match 'my-held' theoretically, but just in case)
                                            if (selectedSeats.find(s => s.id === seat.id)) {
                                                if (!classNames.includes('my-held')) {
                                                    // This is a rare edge case before API responds
                                                    classNames.push('selected');
                                                }
                                            }

                                            return (
                                                <div
                                                    key={seat.id}
                                                    className={classNames.join(' ')}
                                                    onClick={() => toggleSeat(seat)}
                                                    title={`Row ${row} Seat ${seat.col_num}`}
                                                >
                                                    {seat.col_num}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )
                ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', padding: '20px', color: '#666', fontSize: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div className="seat available" style={{ width: '20px', height: '20px' }}></div> Available</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div className="seat selected" style={{ width: '20px', height: '20px', backgroundColor: '#4caf50', borderColor: '#4caf50' }}></div> Selected</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div className="seat booked" style={{ width: '20px', height: '20px' }}></div> Sold</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div className="seat held" style={{ width: '20px', height: '20px' }}></div> Held By Others</div>
            </div>

            {selectedSeats.length > 0 && (
                <div className="booking-bar">
                    <div className="container">
                        <div className="selected-info">
                            {selectedSeats.length} Ticket{selectedSeats.length > 1 ? 's' : ''} Selected
                        </div>
                        <button className="btn book-btn" onClick={proceedToPay}>
                            Pay Rs. {calculateTotal()}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SeatSelection;
