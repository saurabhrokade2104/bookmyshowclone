import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchApi } from '../api';
import { Heart } from 'lucide-react';

const Theaters = () => {
    const { movieId } = useParams();
    const navigate = useNavigate();
    const [theaters, setTheaters] = useState([]);
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);

    // We'll just hardcode 2 dates based on our seeded data
    const dates = [
        { label: 'THU 05 MAR', value: '2026-03-05' },
        { label: 'FRI 06 MAR', value: '2026-03-06' },
        { label: 'SAT 07 MAR', value: '2026-03-07' }
    ];
    const [selectedDate, setSelectedDate] = useState(dates[0].value);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [movieData, showsData] = await Promise.all([
                    fetchApi(`/movies/${movieId}`),
                    fetchApi(`/shows/${movieId}`)
                ]);
                setMovie(movieData);
                setTheaters(showsData);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [movieId]);

    if (loading) return <div className="container" style={{ padding: '50px 0' }}>Loading...</div>;

    return (
        <div className="theaters-page">
            <div style={{ backgroundColor: '#fff', borderBottom: '1px solid #eee', marginBottom: '20px' }}>
                <div className="container" style={{ padding: '20px 16px' }}>
                    <h1 style={{ fontSize: '32px', color: '#222' }}>{movie?.title}</h1>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                        <span style={{ border: '1px solid #666', borderRadius: '12px', padding: '2px 8px', fontSize: '10px', color: '#666', textTransform: 'uppercase' }}>{movie?.genre}</span>
                    </div>
                </div>

                {/* Date Tabs */}
                <div className="container" style={{ display: 'flex', borderTop: '1px solid #eee' }}>
                    {dates.map((d) => (
                        <div
                            key={d.value}
                            onClick={() => setSelectedDate(d.value)}
                            style={{
                                padding: '12px 20px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                borderBottom: selectedDate === d.value ? '2px solid var(--bms-red)' : '2px solid transparent',
                                color: selectedDate === d.value ? 'var(--bms-red)' : '#666',
                                background: selectedDate === d.value ? '#ffe6eb' : 'transparent',
                                fontSize: '14px'
                            }}
                        >
                            <div style={{ fontWeight: 'bold' }}>{d.label.split(' ')[0]}</div>
                            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{d.label.split(' ')[1]}</div>
                            <div style={{ fontSize: '12px' }}>{d.label.split(' ')[2]}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="container">
                {theaters.map(theater => {
                    // Filter shows by selected date
                    // DB dates might come with time appended (e.g. 2026-03-05T00:00:00.000Z), we need to split
                    const filteredShows = theater.shows.filter(s => s.date.startsWith(selectedDate));
                    if (filteredShows.length === 0) return null;

                    return (
                        <div key={theater.id} className="theater-card">
                            <div style={{ width: '40px', display: 'flex', justifyContent: 'center' }}>
                                <Heart size={20} color="#999" />
                            </div>
                            <div className="theater-info">
                                <div className="theater-name">{theater.name}</div>
                                <div className="theater-location">{theater.location}</div>
                            </div>

                            <div style={{ flex: 2 }} className="showtimes">
                                {filteredShows.map(show => (
                                    <button
                                        key={show.id}
                                        className="time-btn"
                                        onClick={() => navigate(`/seat-layout/${show.id}`)}
                                    >
                                        {/* Format time '09:45:00' to '09:45 AM' */}
                                        {new Date('1970-01-01T' + show.show_time + 'Z').toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })}
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
                {theaters.every(t => t.shows.filter(s => s.date.startsWith(selectedDate)).length === 0) && (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#666' }}>No shows available on this date.</div>
                )}
            </div>
        </div>
    );
};

export default Theaters;
