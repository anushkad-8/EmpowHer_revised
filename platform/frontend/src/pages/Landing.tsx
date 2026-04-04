import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Rocket, Baby, CalendarDays, BarChart3, ArrowRight, Loader2 } from 'lucide-react';
import heroTeam from '@/assets/hero-team.png';

const featurePills = [
  { icon: Rocket, label: 'Return-to-work support' },
  { icon: Baby, label: 'Child care support' },
  { icon: CalendarDays, label: 'Considered scheduling' },
  { icon: BarChart3, label: 'Outcome equity insights' },
];

const Landing = () => {
  const { isAuthenticated, login, signup } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Employee');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) { setError('Please enter a valid email'); return; }
    if (mode === 'signup' && !name.trim()) { setError('Please enter your name'); return; }
    setLoading(true);
    setTimeout(() => {
      if (mode === 'login') login(email, role);
      else signup(name, email, role);
      navigate('/dashboard');
    }, 600);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background p-4">
      {/* Animated orbs */}
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-primary/10 blur-3xl animate-pulse-slow" />
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-secondary/10 blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }} />
      <div className="absolute top-1/2 left-1/3 w-64 h-64 rounded-full bg-primary/5 blur-2xl animate-float" />

      <div className="relative z-10 w-full max-w-5xl grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
        {/* Hero */}
        <div className="animate-fade-in space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-extrabold text-lg">M</span>
            </div>
            <span className="font-extrabold text-2xl text-foreground tracking-tight">Meridian</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight">
            Work smarter,<br />
            feel supported,<br />
            <span className="text-primary">move with ease</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-md">
            A unified corporate wellbeing workspace where life and career aligns with{' '}
            <span className="font-semibold text-secondary">Smarter</span> systems &{' '}
            <span className="font-semibold text-secondary">Fairer</span> workplaces.
          </p>
          <div className="flex flex-wrap gap-2">
            {featurePills.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-card text-sm text-muted-foreground">
                <Icon className="w-3.5 h-3.5 text-primary" />
                {label}
              </span>
            ))}
          </div>
          <img src={heroTeam} alt="Team collaboration" width={400} height={300} className="mt-4 hidden lg:block" />
        </div>

        {/* Auth Card */}
        <div className="animate-slide-up">
          <div className="bg-card rounded-2xl shadow-large border border-border p-6 md:p-8 space-y-6">
            <div className="flex rounded-lg bg-muted p-1">
              <button
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${mode === 'login' ? 'bg-card shadow-subtle text-foreground' : 'text-muted-foreground'}`}
              >
                Login
              </button>
              <button
                onClick={() => { setMode('signup'); setError(''); }}
                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${mode === 'signup' ? 'bg-card shadow-subtle text-foreground' : 'text-muted-foreground'}`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-shadow"
                />
              )}
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-shadow"
              />
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 transition-shadow"
              >
                <option>Employee</option>
                <option>Team Member</option>
                <option>Manager</option>
              </select>

              {error && <p className="text-destructive text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>{mode === 'login' ? 'Login' : 'Create Account'} <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;

