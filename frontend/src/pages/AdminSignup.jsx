import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { fetchApi } from '../api';
import { useAuth } from '../context/AuthContext';

const AdminSignup = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await fetchApi('/auth/admin/register', {
                method: 'POST',
                body: JSON.stringify({ name, email, password }),
            });

            // Auto login so they can go direct to dashboard
            const loginData = await fetchApi('/auth/admin/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            login(loginData.user, loginData.token);
            navigate('/admin');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="container" style={{ padding: '40px 16px', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '400px', background: '#fff', padding: '32px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>Admin Signup</h2>
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '24px' }}>Register new admin access</p>
                {error && <div style={{ color: 'white', background: 'var(--bms-red)', padding: '10px', borderRadius: '4px', marginBottom: '16px', fontSize: '14px', textAlign: 'center' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label>Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    </div>
                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <label>Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    </div>
                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <label>Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    </div>
                    <button type="submit" className="btn book-btn" style={{ width: '100%' }}>Register as Admin</button>
                </form>
                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    Already an admin? <Link to="/admin/login" style={{ color: 'var(--bms-red)' }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
};
export default AdminSignup;
