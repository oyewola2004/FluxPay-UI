import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CreditCard, 
  History, 
  BarChart2, 
  Settings, 
  LogOut, 
  ShieldAlert,
  Landmark // NEW: Import for Payouts icon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SidebarItem = ({ to, icon: Icon, label, active }) => (
  <Link 
    to={to} 
    className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-all duration-200 ${
      active 
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
        : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </Link>
);

const DashboardLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 fixed h-full p-4 flex flex-col z-30">
        <div className="text-2xl font-bold text-indigo-600 mb-8 px-4 italic flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center italic text-white text-base not-italic font-black">F</div>
          FluxPay
        </div>
        
        <nav className="flex-1">
          <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Menu</p>
          <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" active={location.pathname === '/'} />
          <SidebarItem to="/payments" icon={CreditCard} label="Payments" active={location.pathname === '/payments'} />
          <SidebarItem to="/history" icon={History} label="History" active={location.pathname === '/history'} />
          
          {/* NEW: Payouts Sidebar Item */}
          <SidebarItem to="/payouts" icon={Landmark} label="Payouts" active={location.pathname === '/payouts'} />
          
          <SidebarItem to="/analytics" icon={BarChart2} label="Analytics" active={location.pathname === '/analytics'} />
          
          {isAdmin && (
            <div className="mt-6">
              <p className="px-4 text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-2">Security</p>
              <SidebarItem 
                to="/admin/fraud" 
                icon={ShieldAlert} 
                label="Fraud Radar" 
                active={location.pathname === '/admin/fraud'} 
              />
            </div>
          )}
        </nav>

        <div className="border-t border-slate-100 pt-4 mt-auto">
          <SidebarItem to="/settings" icon={Settings} label="Settings" active={location.pathname === '/settings'} />
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors mt-1"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-20">
          <div>
            <h2 className="text-sm font-medium text-slate-400">
              {getGreeting()}, 👋
            </h2>
            <p className="text-lg font-bold text-slate-900 leading-tight">
              {user?.name || 'Merchant'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-900 leading-none mb-1.5">
                {user?.name || 'User'}
              </p>
              <span className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-2 py-1 rounded-md tracking-wider border border-indigo-100">
                {user?.role || 'Merchant'}
              </span>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-full flex items-center justify-center text-white font-bold text-sm border-2 border-white shadow-md">
              {user?.name ? user.name.substring(0, 2).toUpperCase() : 'AO'}
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;