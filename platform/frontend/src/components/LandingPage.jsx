import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const PLATFORM_API_BASE_URL = import.meta.env.VITE_PLATFORM_API_URL || 'http://localhost:5000';

const roles = ['Employee', 'Team Member', 'Manager'];

const featurePreview = [
  'Return-to-work support',
  'Child care support',
  'Considered scheduling',
  'Outcome equity insights',
];

const initialSignup = {
  name: '',
  email: '',
  role: 'Employee',
};

const initialLogin = {
  email: '',
  role: 'Employee',
};

export default function LandingPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [signupForm, setSignupForm] = useState(initialSignup);

  const hasToken = useMemo(() => Boolean(localStorage.getItem('empowher_token')), []);

  useEffect(() => {
    if (hasToken) {
      setMode('continue');
    }
  }, [hasToken]);

  const persistSession = (token, user) => {
    localStorage.setItem('empowher_token', token);
    localStorage.setItem('empowher_user', JSON.stringify(user));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${PLATFORM_API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      persistSession(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${PLATFORM_API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Sign up failed');
      }

      persistSession(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const goToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="landing-page">
      <div className="landing-bg" />
      <div className="landing-orb landing-orb-a" />
      <div className="landing-orb landing-orb-b" />

      <main className="landing-shell">
        <section className="hero-panel">
          <div className="eyebrow">EmpowHer Platform</div>
          <h1>One entry point for every support feature.</h1>
          <p className="hero-copy">
            Start on a polished landing page, sign in once, and move through the four feature areas without being asked to authenticate again.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className={`primary-action ${mode === 'login' ? 'active' : ''}`}
              onClick={() => setMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              className={`secondary-action ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => setMode('signup')}
            >
              Sign up
            </button>
            {hasToken && (
              <button type="button" className="text-action" onClick={goToDashboard}>
                Continue to dashboard
              </button>
            )}
          </div>

          <div className="feature-pills">
            {featurePreview.map((feature) => (
              <span key={feature} className="feature-pill">
                {feature}
              </span>
            ))}
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-card">
            <div className="auth-tabs">
              <button
                type="button"
                className={mode === 'login' ? 'tab active' : 'tab'}
                onClick={() => setMode('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={mode === 'signup' ? 'tab active' : 'tab'}
                onClick={() => setMode('signup')}
              >
                Sign up
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            {mode === 'login' ? (
              <form className="auth-form" onSubmit={handleLogin}>
                <label>
                  Email
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="your.email@example.com"
                    required
                  />
                </label>

                <label>
                  Role
                  <select
                    value={loginForm.role}
                    onChange={(e) => setLoginForm({ ...loginForm, role: e.target.value })}
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Signing in...' : 'Enter the platform'}
                </button>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleSignup}>
                <label>
                  Full name
                  <input
                    type="text"
                    value={signupForm.name}
                    onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                    placeholder="Jane Doe"
                    required
                  />
                </label>

                <label>
                  Email
                  <input
                    type="email"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    placeholder="your.email@example.com"
                    required
                  />
                </label>

                <label>
                  Role
                  <select
                    value={signupForm.role}
                    onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value })}
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Creating account...' : 'Create account'}
                </button>
              </form>
            )}

            <div className="auth-footer">
              <span>Already have an account?</span>
              <button type="button" onClick={() => setMode('login')}>
                Use login
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}