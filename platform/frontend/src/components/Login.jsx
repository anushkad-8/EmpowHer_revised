import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const PLATFORM_API_BASE_URL = import.meta.env.VITE_PLATFORM_API_URL || 'http://localhost:5000';

const Login = () => {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('Employee');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        // Check if user is already logged in
        const token = localStorage.getItem('empowher_token');
        if (token) {
            navigate('/dashboard');
        }
    }, [navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const response = await fetch(`${PLATFORM_API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, role })
            });
            
            if (response.ok) {
                const { token } = await response.json();
                localStorage.setItem('empowher_token', token);
                navigate('/dashboard');
            } else {
                setError('Invalid email or role. Please try again.');
            }
        } catch (err) {
            setError('Login failed. Please ensure the backend server is running.');
            console.error('Login error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h1>EmpowHer</h1>
                    <p>Unified Platform</p>
                </div>
                <form onSubmit={handleLogin} className="login-form">
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input 
                            id="email"
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            placeholder="your.email@example.com" 
                            required 
                            disabled={loading}
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="role">Role</label>
                        <select 
                            id="role"
                            value={role} 
                            onChange={(e) => setRole(e.target.value)}
                            disabled={loading}
                        >
                            <option value="Employee">Employee</option>
                            <option value="Team Member">Team Member</option>
                            <option value="Manager">Manager</option>
                        </select>
                    </div>
                    
                    {error && <div className="error-message">{error}</div>}
                    
                    <button type="submit" disabled={loading} className="login-button">
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                
                <div className="demo-users">
                    <p className="demo-title">Demo Credentials:</p>
                    <ul>
                        <li>anushka@example.com - Employee</li>
                        <li>john@example.com - Manager</li>
                        <li>abhay@example.com - Employee</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Login;
