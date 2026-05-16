import React from 'react';
import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  TrendingUp,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';
import { Header } from '../../components/layout/Header';

export const AdminLayout: React.FC = () => {
  const { user, logout, isAdmin } = useAuthContext();
  const navigate = useNavigate();

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  const navItems = [
    { to: '/admin', icon: <LayoutDashboard size={16} />, label: 'Prezentare generală', end: true },
    { to: '/admin/users', icon: <Users size={16} />, label: 'Utilizatori' },
    { to: '/admin/lessons', icon: <BookOpen size={16} />, label: 'Lecții' },
    { to: '/admin/progress', icon: <TrendingUp size={16} />, label: 'Progres' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Admin Sidebar */}
      <div
        className="hidden md:flex flex-col w-[240px] flex-shrink-0 h-screen sticky top-0"
        style={{
          background: 'var(--glass)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRight: '1px solid var(--border)',
        }}
      >
        {/* Brand */}
        <div className="px-5 py-5 flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--accent-dark)' }}
          >
            <ShieldCheck size={16} style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <p className="font-aboreto text-xs tracking-widest" style={{ color: 'var(--fg)' }}>
              ADMIN
            </p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Panel de control
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2">
          {navItems.map(({ to, icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm transition-all ${
                  isActive
                    ? 'bg-[var(--gold)]/10 text-[var(--gold)] border border-[var(--gold)]/20'
                    : 'text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--glass)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {icon}
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight size={14} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Back to student view */}
        <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <NavLink
            to="/dashboard"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--glass)] transition-colors mb-1"
          >
            <LayoutDashboard size={14} />
            Vizualizare student
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={14} />
            Deconectare
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
