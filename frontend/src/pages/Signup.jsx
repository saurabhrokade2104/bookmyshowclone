import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { fetchApi } from '../api';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [roleToggle, setRoleToggle] = useState('user'); // 'user' or 'admin'
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const apiEndpoint = roleToggle === 'admin' ? '/auth/admin/register' : '/auth/register';
            const loginEndpoint = roleToggle === 'admin' ? '/auth/admin/login' : '/auth/login';

            await fetchApi(apiEndpoint, {
                method: 'POST',
                body: JSON.stringify({ name, email, password }),
            });

            // Auto-login after successful registration
            const loginData = await fetchApi(loginEndpoint, {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });

            login(loginData.user, loginData.token);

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
                <h2>Create {roleToggle === 'admin' ? 'Admin' : 'an'} Account</h2>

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
                        <label>Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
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
                    <button type="submit" className="btn auth-btn">Sign up {roleToggle === 'admin' && 'as Admin'}</button>
                </form>
                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--bms-red)' }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
};

export default Signup;
