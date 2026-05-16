import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Sun, Moon, Menu, X, ChevronDown, LogOut, User as UserIcon, ShieldCheck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuthContext } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface HeaderProps {
  onMenuToggle?: () => void;
  sidebarOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onMenuToggle,
  sidebarOpen,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAdmin } = useAuthContext();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const initial = user?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U';

  return (
    <header
      className="sticky top-0 z-40 flex items-center justify-between px-4 md:px-6 h-14"
      style={{
        background: 'var(--glass)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* Left: logo + hamburger */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-1.5 rounded-lg hover:bg-[var(--glass)] text-[var(--muted)] hover:text-[var(--fg)] transition-colors"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--accent-dark)' }}
          >
            <span className="font-aboreto text-xs" style={{ color: 'var(--accent)' }}>
              AA
            </span>
          </div>
          <span className="font-aboreto text-sm tracking-wider hidden md:block" style={{ color: 'var(--fg)' }}>
            ARHITECTURA AFACERII
          </span>
        </Link>
      </div>

      {/* Center nav (desktop) */}
      <nav className="hidden md:flex items-center gap-1">
        {[
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/module/mod-0', label: 'Programă' },
        ].map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'text-[var(--accent)] bg-[var(--accent)]/10'
                  : 'text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--glass)]'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1 ${
                isActive
                  ? 'text-[var(--gold)] bg-[var(--gold)]/10'
                  : 'text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--glass)]'
              }`
            }
          >
            <ShieldCheck size={14} />
            Admin
          </NavLink>
        )}
      </nav>

      {/* Right: theme + avatar */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg hover:bg-[var(--glass)] text-[var(--muted)] hover:text-[var(--fg)] transition-colors"
          title={theme === 'dark' ? 'Mod luminos' : 'Mod întunecat'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Avatar + dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex items-center gap-1.5 px-1.5 py-1 rounded-lg hover:bg-[var(--glass)] transition-colors"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: 'var(--accent-dark)', color: 'var(--accent)' }}
            >
              {initial}
            </div>
            <ChevronDown
              size={14}
              className={`text-[var(--muted)] transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
            />
          </button>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden"
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                }}
              >
                <div
                  className="px-4 py-3 border-b"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <p className="text-xs font-medium text-[var(--fg)] truncate">
                    {user?.full_name || 'Utilizator'}
                  </p>
                  <p className="text-xs text-[var(--muted)] truncate">
                    {user?.email}
                  </p>
                </div>
                <div className="p-1">
                  <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--glass)] transition-colors">
                    <UserIcon size={14} />
                    Profil
                  </button>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[var(--gold)] hover:bg-[var(--gold)]/10 transition-colors"
                    >
                      <ShieldCheck size={14} />
                      Panou Admin
                    </Link>
                  )}
                  <button
                    onClick={() => { setDropdownOpen(false); logout(); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={14} />
                    Deconectare
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
