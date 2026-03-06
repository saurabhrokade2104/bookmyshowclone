import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchApi } from '../api';

const MovieDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadMovie = async () => {
            try {
                const data = await fetchApi(`/movies/${id}`);
                setMovie(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadMovie();
    }, [id]);

    if (loading) return <div className="container" style={{ padding: '50px 0' }}>Loading...</div>;
    if (!movie) return <div className="container" style={{ padding: '50px 0' }}>Movie not found</div>;

    return (
        <div>
            <div className="details-banner-container" style={{
                backgroundImage: `linear-gradient(90deg, #1A1A1A 24.97%, #1A1A1A 38.3%, rgba(26, 26, 26, 0.0409746) 97.47%, #1A1A1A 100%), url(${movie.poster_url})`,
                backgroundPosition: 'right',
                backgroundSize: 'cover'
            }}>
                <div className="container details-content">
                    <img src={movie.poster_url} alt={movie.title} className="details-poster" />
                    <div className="details-info">
                        <h1>{movie.title}</h1>
                        <div className="details-tags">
                            <span className="tag">{movie.language}</span>
                            <span className="tag">2D</span>
                        </div>
                        <div style={{ fontSize: '18px', marginBottom: '24px' }}>
                            {movie.duration} • {movie.genre} • {movie.release_date && new Date(movie.release_date).toLocaleDateString()}
                        </div>

                        <button
                            className="btn book-btn"
                            onClick={() => navigate(`/buytickets/${movie.id}`)}
                        >
                            Book tickets
                        </button>
                    </div>
                </div>
            </div>

            <div className="container" style={{ padding: '40px 16px' }}>
                <h2>About the movie</h2>
                <p style={{ marginTop: '16px', lineHeight: '1.6', color: '#444' }}>{movie.synopsis}</p>

                <h2 style={{ marginTop: '40px' }}>Cast</h2>
                <p style={{ marginTop: '16px', color: '#444' }}>{movie.cast_list}</p>
            </div>
        </div>
    );
};

export default MovieDetails;
