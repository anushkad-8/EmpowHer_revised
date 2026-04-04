import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { CalendarDays, CheckSquare, Sparkles, Settings, Clock } from 'lucide-react';

const cards = [
  { icon: CalendarDays, title: 'Calendar View', desc: 'View and manage your weekly schedule', path: '/scheduling/calendar', color: 'bg-primary/10 text-primary' },
  { icon: CheckSquare, title: 'Tasks', desc: 'Create and manage your tasks', path: '/scheduling/tasks', color: 'bg-success/10 text-success' },
  { icon: Sparkles, title: 'Optimize My Week', desc: 'Let AI optimize your schedule based on energy and constraints', path: '/scheduling/calendar', color: 'bg-warning/10 text-warning' },
  { icon: Settings, title: 'Settings', desc: 'Configure energy preferences and constraints', path: '/scheduling/settings', color: 'bg-muted text-muted-foreground' },
];

const quickStats = [
  { value: '5', label: 'Tasks This Week', bg: 'bg-primary/5' },
  { value: '2', label: 'Optimizations', bg: 'bg-warning/5' },
  { value: '100%', label: 'Privacy Protected', bg: 'bg-success/5' },
];

const Scheduling = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8">
      <div className="animate-fade-in space-y-2 mb-8">
        <h1 className="text-3xl font-extrabold text-foreground">Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p className="text-muted-foreground">Manage your schedule with AI-powered optimization</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-10">
        {cards.map(({ icon: Icon, title, desc, path, color }, i) => (
          <button
            key={title}
            onClick={() => navigate(path)}
            className={`animate-slide-up stagger-${i + 1} opacity-0 text-left p-6 rounded-2xl border border-border bg-card card-hover group`}
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-foreground mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </button>
        ))}
      </div>

      <div className="animate-fade-in">
        <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" /> Quick Stats
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {quickStats.map(({ value, label, bg }) => (
            <div key={label} className={`p-5 rounded-xl ${bg} text-center`}>
              <p className="text-2xl font-extrabold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Scheduling;

