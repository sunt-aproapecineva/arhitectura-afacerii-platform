import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { LayoutDashboard, BookOpen, TrendingUp, ShieldCheck } from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';

export const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAdmin } = useAuthContext();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile sidebar */}
      <Sidebar
        mobile
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          onMenuToggle={() => setSidebarOpen((v) => !v)}
          sidebarOpen={sidebarOpen}
        />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-8">
          <Outlet />
        </main>

        {/* Mobile bottom tab bar */}
        <nav
          className="fixed bottom-0 left-0 right-0 md:hidden z-30 flex items-center"
          style={{
            background: 'var(--bg)',
            borderTop: '1px solid var(--border)',
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {[
            { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Acasă' },
            { to: '/module/mod-0', icon: <BookOpen size={20} />, label: 'Lecții' },
            { to: '/dashboard', icon: <TrendingUp size={20} />, label: 'Progres', exact: false },
            ...(isAdmin ? [{ to: '/admin', icon: <ShieldCheck size={20} />, label: 'Admin' }] : []),
          ].map(({ to, icon, label }) => (
            <NavLink
              key={`${to}-${label}`}
              to={to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs transition-colors ${
                  isActive
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--muted)]'
                }`
              }
            >
              {icon}
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};
