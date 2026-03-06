import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [roleToggle, setRoleToggle] = useState('user'); // 'user' or 'admin'
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const apiEndpoint = roleToggle === 'admin' ? '/auth/admin/login' : '/auth/login';

            const data = await fetchApi(apiEndpoint, {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });

            login(data.user, data.token);

            if (roleToggle === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-form">
                <h2>Sign in {roleToggle === 'admin' ? 'as Admin' : ''}</h2>

                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', justifyContent: 'center' }}>
                    <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <input type="radio" checked={roleToggle === 'user'} onChange={() => setRoleToggle('user')} /> User
                    </label>
                    <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <input type="radio" checked={roleToggle === 'admin'} onChange={() => setRoleToggle('admin')} /> Admin
                    </label>
                </div>

                {error && <div style={{ color: 'red', marginBottom: '16px' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn auth-btn">Sign in</button>
                </form>
                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    Don't have an account? <Link to="/signup" style={{ color: 'var(--bms-red)' }}>Sign up</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
