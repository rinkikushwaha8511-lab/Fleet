import { useAuth } from '@/contexts/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Truck, Users, Route, Wrench, Fuel, BarChart3, LogOut } from 'lucide-react';
import { UserRole } from '@/types/fleet';

const navItems: { path: string; label: string; icon: typeof LayoutDashboard; roles: UserRole[] }[] = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'] },
  { path: '/vehicles', label: 'Vehicles', icon: Truck, roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer'] },
  { path: '/drivers', label: 'Drivers', icon: Users, roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer'] },
  { path: '/trips', label: 'Trips', icon: Route, roles: ['Fleet Manager', 'Dispatcher'] },
  { path: '/maintenance', label: 'Maintenance', icon: Wrench, roles: ['Fleet Manager', 'Safety Officer'] },
  { path: '/fuel', label: 'Fuel & Expenses', icon: Fuel, roles: ['Fleet Manager', 'Financial Analyst'] },
  { path: '/analytics', label: 'Analytics', icon: BarChart3, roles: ['Fleet Manager', 'Financial Analyst'] },
];

export const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const filtered = navItems.filter(item => user && item.roles.includes(user.role));

  return (
    <div className="flex flex-col h-full w-64 bg-sidebar border-r border-sidebar-border">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10 glow-primary">
            <Truck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-primary tracking-tight">FleetFlow</h1>
            <p className="text-[10px] text-sidebar-foreground opacity-50 uppercase tracking-widest">Fleet Management</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {filtered.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-primary/10 text-primary font-medium shadow-[inset_0_0_20px_-10px_hsl(var(--primary)/0.2)]'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
            >
              <item.icon className={`h-5 w-5 shrink-0 ${isActive ? 'drop-shadow-[0_0_6px_hsl(var(--primary)/0.5)]' : ''}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-3 px-3">
          <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center text-primary text-sm font-bold shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]">
            {user?.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground hover:bg-destructive/10 hover:text-destructive w-full transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
};
