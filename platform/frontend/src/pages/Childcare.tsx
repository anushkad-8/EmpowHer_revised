import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Baby, MapPin, Users, Star, ArrowRight, Building2 } from 'lucide-react';

const stats = [
  { icon: Building2, label: 'Organization', value: 'Meridian Corp', color: 'bg-primary/10 text-primary' },
  { icon: Baby, label: 'Children', value: '2', color: 'bg-secondary/10 text-secondary' },
  { icon: MapPin, label: 'Location', value: 'San Jose, CA', color: 'bg-success/10 text-success' },
];

const featureCards = [
  { icon: Baby, title: 'Childcare Support', desc: 'Find trusted, verified childcare providers with AI-powered matching', badge: 'Smart Matching', color: 'bg-secondary/10 text-secondary', badgeColor: 'bg-secondary/10 text-secondary', path: '/childcare/search' },
  { icon: MapPin, title: 'Nearby Providers', desc: 'Discover childcare options near your workplace or home', badge: 'Location-Based', color: 'bg-primary/10 text-primary', badgeColor: 'bg-primary/10 text-primary', path: '/childcare/search' },
  { icon: Users, title: 'Community Support', desc: 'Connect with other parents and share childcare resources', badge: 'Coming Soon', color: 'bg-success/10 text-success', badgeColor: 'bg-muted text-muted-foreground', path: '' },
  { icon: Star, title: 'Trust Scores', desc: 'AI-powered trust scoring for peace of mind', badge: 'Verified Providers', color: 'bg-warning/10 text-warning', badgeColor: 'bg-warning/10 text-warning', path: '/childcare/search' },
];

const Childcare = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8">
      <div className="animate-fade-in space-y-2 mb-8">
        <h1 className="text-3xl font-extrabold text-foreground">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-muted-foreground">Your personalized dashboard for finding trusted childcare support</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 animate-slide-up">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="font-bold text-foreground">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <h2 className="text-xl font-bold text-foreground mb-4">Available Features</h2>
      <div className="grid sm:grid-cols-2 gap-4 mb-10">
        {featureCards.map(({ icon: Icon, title, desc, badge, color, badgeColor, path }, i) => (
          <button
            key={title}
            onClick={() => path && navigate(path)}
            className={`animate-slide-up stagger-${i + 1} opacity-0 text-left p-6 rounded-2xl border border-border bg-card card-hover group`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${badgeColor}`}>{badge}</span>
            </div>
            <h3 className="font-bold text-foreground mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </button>
        ))}
      </div>

      {/* CTA */}
      <div className="rounded-2xl bg-gradient-to-r from-primary to-secondary p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 animate-fade-in">
        <div>
          <h3 className="text-2xl font-bold text-primary-foreground mb-2">Ready to find childcare support?</h3>
          <p className="text-primary-foreground/80">Get AI-powered recommendations tailored to your needs</p>
        </div>
        <button
          onClick={() => navigate('/childcare/search')}
          className="flex items-center gap-2 px-6 py-3 rounded-lg bg-card text-foreground font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          Get Started <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Childcare;

