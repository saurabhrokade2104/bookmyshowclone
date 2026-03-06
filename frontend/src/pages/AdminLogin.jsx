import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await fetchApi('/auth/admin/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            login(data.user, data.token);
            navigate('/admin');
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '40px 16px', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '400px', background: '#fff', padding: '32px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>Admin Access</h2>
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '24px' }}>Sign in to manage movies & theaters</p>

                {error && <div style={{ background: '#ffebee', color: 'var(--bms-red)', padding: '10px', borderRadius: '4px', marginBottom: '16px', fontSize: '14px', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label>Admin Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn book-btn"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Authenticating...' : 'Login as Admin'}
                    </button>
                </form>
                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    Don't have an admin account? <Link to="/admin/register" style={{ color: 'var(--bms-red)' }}>Register</Link>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
