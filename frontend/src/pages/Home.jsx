import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchApi } from '../api';

const Home = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const loadMovies = async () => {
            try {
                const data = await fetchApi('/movies');
                setMovies(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadMovies();
    }, []);

    return (
        <div>
            {/* Hero Carousel Area */}
            <div style={{ background: '#ebebeb', padding: '10px 0' }}>
                <div className="container" style={{ position: 'relative' }}>
                    {/* Using a placeholder banner for exact BMS style look */}
                    <img
                        src="https://assets-in.bmscdn.com/promotions/cms/creatives/1706382336630_web.jpg"
                        alt="Banner"
                        style={{ width: '100%', borderRadius: '8px', cursor: 'pointer' }}
                    />
                    {/* Simulating carousel controls */}
                    <div style={{ position: 'absolute', top: '50%', left: '20px', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: 'white', padding: '10px', borderRadius: '5px', cursor: 'pointer' }}>&lt;</div>
                    <div style={{ position: 'absolute', top: '50%', right: '20px', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: 'white', padding: '10px', borderRadius: '5px', cursor: 'pointer' }}>&gt;</div>
                </div>
            </div>

            <div className="container" style={{ padding: '40px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '24px', color: '#333' }}>Recommended Movies</h2>
                    <a href="#" style={{ color: 'var(--bms-red)', fontSize: '14px' }}>See All &rsaquo;</a>
                </div>

                {loading ? (
                    <div>Loading movies...</div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '24px'
                    }}>
                        {movies.map(movie => (
                            <div
                                key={movie.id}
                                className="movie-card"
                                onClick={() => navigate(`/movie/${movie.id}`)}
                                style={{ cursor: 'pointer' }}
                            >
                                <img
                                    src={movie.poster_url || 'https://via.placeholder.com/300x169.png?text=No+Thumbnail'}
                                    alt={movie.title}
                                    className="thumbnail-poster"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://via.placeholder.com/300x169.png?text=No+Thumbnail';
                                    }}
                                />
                                <div className="movie-info">
                                    <div className="movie-title">{movie.title}</div>
                                    <div className="movie-genre">{movie.genre}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
