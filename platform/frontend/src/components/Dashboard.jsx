import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const PLATFORM_API_BASE_URL = import.meta.env.VITE_PLATFORM_API_URL || 'http://localhost:5000';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem('empowher_token');
            if (!token) {
                navigate('/');
                return;
            }
            
            try {
                const response = await fetch(`${PLATFORM_API_BASE_URL}/auth/me`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                if (response.ok) {
                    const userData = await response.json();
                    setUser(userData);
                } else {
                    localStorage.removeItem('empowher_token');
                    navigate('/');
                }
            } catch (err) {
                console.error('Error fetching user:', err);
                localStorage.removeItem('empowher_token');
                navigate('/');
            } finally {
                setLoading(false);
            }
        };
        
        fetchUser();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('empowher_token');
        navigate('/');
    };

    const features = [
        {
            id: 1,
            name: 'Return-to-Work Support',
            description: 'Support resources for returning to work',
            icon: '🚀',
            path: 'http://localhost:5175'
        },
        {
            id: 2,
            name: 'Child Care Support',
            description: 'Find and manage child care solutions',
            icon: '👶',
            path: 'http://localhost:5176'
        },
        {
            id: 3,
            name: 'Considered Scheduling',
            description: 'Intelligent scheduling solutions',
            icon: '📅',
            path: 'http://localhost:3000'
        },
        {
            id: 4,
            name: 'Outcome Equity Insights',
            description: 'Data-driven equity insights',
            icon: '📊',
            path: 'http://localhost:5002'
        },
    ];

    if (loading) {
        return <div className="dashboard-loading">Loading...</div>;
    }

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-content">
                    <h1>EmpowHer Platform</h1>
                    <div className="user-section">
                        <span className="user-info">Welcome, <strong>{user ? user.name : 'User'}</strong> ({user?.role})</span>
                        <button onClick={handleLogout} className="logout-btn">Logout</button>
                    </div>
                </div>
            </header>

            <main className="dashboard-main">
                <div className="dashboard-content">
                    <div className="welcome-section">
                        <h2>Welcome to Your EmpowHer Dashboard</h2>
                        <p>You can take this at your own pace. Choose what you need support with.</p>
                    </div>

                    <div className="features-grid">
                        {features.map((feature) => (
                            <a 
                                key={feature.id}
                                href={feature.path}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="feature-card"
                            >
                                <div className="feature-icon">{feature.icon}</div>
                                <h3>{feature.name}</h3>
                                <p>{feature.description}</p>
                                <span className="feature-arrow">→</span>
                            </a>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
