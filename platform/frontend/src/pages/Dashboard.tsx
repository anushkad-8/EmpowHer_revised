import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Rocket, Baby, CalendarDays, BarChart3, ArrowUpRight } from 'lucide-react';

const features = [
  {
    icon: Rocket,
    title: 'Return-to-Work Support',
    description: 'Adaptive career continuity planning for smooth re-entry after leave',
    path: '/return-to-work',
    color: 'bg-primary/10 text-primary',
  },
  {
    icon: Baby,
    title: 'Child Care Support',
    description: 'AI-powered childcare matching and trusted provider discovery',
    path: '/childcare',
    color: 'bg-secondary/10 text-secondary',
  },
  {
    icon: CalendarDays,
    title: 'Considered Scheduling',
    description: 'Intelligent workload optimization aligned with energy and constraints',
    path: '/scheduling',
    color: 'bg-primary/10 text-primary',
  },
  {
    icon: BarChart3,
    title: 'Outcome Equity Insights',
    description: 'Data-driven fairness audits to ensure equitable recognition',
    path: '/outcome-equity',
    color: 'bg-warning/10 text-warning',
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="animate-fade-in space-y-2 mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-muted-foreground text-lg">
          Choose a module to continue. Your session stays active across all features.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
        {features.map(({ icon: Icon, title, description, path, color }, i) => (
          <button
            key={path}
            onClick={() => navigate(path)}
            className={`animate-slide-up stagger-${i + 1} opacity-0 group relative text-left p-6 rounded-2xl border border-border bg-card card-hover`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-5 h-5 text-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;

