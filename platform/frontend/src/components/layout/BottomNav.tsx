import { useNavigate, useLocation } from 'react-router-dom';
import { Rocket, Baby, CalendarDays, BarChart3, Settings } from 'lucide-react';

const navItems = [
  { path: '/return-to-work', icon: Rocket, label: 'Return' },
  { path: '/childcare', icon: Baby, label: 'Childcare' },
  { path: '/scheduling', icon: CalendarDays, label: 'Schedule' },
  { path: '/outcome-equity', icon: BarChart3, label: 'Equity' },
];

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-xl md:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map(({ path, icon: Icon, label }) => {
          const active = location.pathname.startsWith(path);
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${
                active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;

