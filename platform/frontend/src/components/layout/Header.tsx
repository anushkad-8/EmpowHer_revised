import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Bell } from 'lucide-react';

const featureNames: Record<string, string> = {
  '/dashboard': 'Feature Hub',
  '/return-to-work': 'Return-to-Work Support',
  '/childcare': 'Childcare Support',
  '/scheduling': 'Flexible Scheduling',
  '/outcome-equity': 'Outcome Equity',
};

const getFeatureName = (pathname: string) => {
  for (const [key, val] of Object.entries(featureNames)) {
    if (pathname.startsWith(key)) return val;
  }
  return '';
};

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const featureName = getFeatureName(location.pathname);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-4 md:px-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 group">
            <div className="relative flex items-center gap-1.5">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">M</span>
              </div>
              <span className="font-bold text-lg text-foreground tracking-tight">Meridian</span>
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
            </div>
          </button>
          {featureName && (
            <>
              <span className="text-border">|</span>
              <span className="text-sm font-medium text-muted-foreground">{featureName}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <>
              <span className="hidden sm:inline-flex items-center gap-2 text-sm">
                <span className="font-medium text-foreground">{user.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-xs font-medium">
                  {user.role}
                </span>
              </span>
              <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
                <Bell className="w-4 h-4" />
              </button>
              <button
                onClick={() => { logout(); navigate('/'); }}
                className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

