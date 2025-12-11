import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Truck, 
  ClipboardList,
  LogOut,
  Plus
} from 'lucide-react';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Inicio' },
  { path: '/events', icon: ClipboardList, label: 'Eventos' },
  { path: '/calendar', icon: Calendar, label: 'Calendario' },
  { path: '/staff', icon: Users, label: 'Personal' },
  { path: '/vehicles', icon: Truck, label: 'Vans' },
];

export default function Layout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Don't show FAB on event creation page
  const showFab = !location.pathname.includes('/events/new');

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed top-0 left-0 z-30 h-full w-20 bg-white border-r border-gray-200 flex-col items-center py-6">
        {/* Logo */}
        <div className="w-12 h-12 bg-pickle-600 rounded-xl flex items-center justify-center mb-8">
          <span className="text-2xl">🥒</span>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 flex flex-col items-center gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `
                w-12 h-12 rounded-xl flex items-center justify-center transition-all
                ${isActive 
                  ? 'bg-pickle-100 text-pickle-700' 
                  : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                }
              `}
              title={item.label}
            >
              <item.icon size={24} />
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-12 h-12 rounded-xl flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all"
          title="Cerrar Sesión"
        >
          <LogOut size={24} />
        </button>
      </aside>

      {/* Main content */}
      <div className="lg:pl-20">
        <main className="p-4 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => 
              isActive ? 'bottom-nav-item-active' : 'bottom-nav-item-inactive'
            }
          >
            <item.icon size={22} />
            <span className="text-xs font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Floating Action Button */}
      {showFab && (
        <button
          onClick={() => navigate('/events/new')}
          className="fab"
        >
          <Plus size={28} />
        </button>
      )}
    </div>
  );
}
