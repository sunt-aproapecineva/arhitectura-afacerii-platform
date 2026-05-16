import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, LogOut, ChevronRight } from 'lucide-react';
import { MODULES } from '../../lib/data';
import { useProgress } from '../../hooks/useProgress';
import { useAuthContext } from '../../context/AuthContext';
import { ProgressBar } from '../ui/ProgressBar';

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
  mobile?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  open = true,
  onClose,
  mobile = false,
}) => {
  const { getModuleProgress, isModuleLocked } = useProgress();
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();

  const initial = user?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div
      className="flex flex-col h-full"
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
          <span className="font-aboreto text-sm" style={{ color: 'var(--accent)' }}>
            AA
          </span>
        </div>
        <div>
          <p className="font-aboreto text-xs tracking-widest" style={{ color: 'var(--fg)' }}>
            ARHITECTURA
          </p>
          <p className="font-aboreto text-xs tracking-widest" style={{ color: 'var(--muted)' }}>
            AFACERII
          </p>
        </div>
      </div>

      {/* Module list */}
      <nav className="flex-1 overflow-y-auto px-3 py-2">
        <p className="px-2 mb-2 text-[10px] tracking-[0.15em] uppercase font-medium" style={{ color: 'var(--muted)' }}>
          Curriculum
        </p>
        {MODULES.map((mod, idx) => {
          const progress = getModuleProgress(mod.id);
          const locked = isModuleLocked(idx);

          return (
            <NavLink
              key={mod.id}
              to={`/module/${mod.id}`}
              onClick={mobile ? onClose : undefined}
              className={({ isActive }) =>
                `group flex items-start gap-2 px-3 py-2.5 rounded-xl mb-1 transition-all relative overflow-hidden ${
                  locked
                    ? 'opacity-50 pointer-events-none'
                    : isActive
                    ? 'bg-[var(--accent)]/10 border border-[var(--accent)]/20'
                    : 'hover:bg-[var(--glass)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div
                      className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
                      style={{ background: 'var(--accent)' }}
                    />
                  )}
                  {/* Ghost number */}
                  <div
                    className="absolute right-2 top-1 font-aboreto text-3xl font-bold select-none pointer-events-none"
                    style={{ color: 'var(--border)', lineHeight: 1 }}
                  >
                    {mod.order_index}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 mb-0.5">
                      <span
                        className="text-[10px] tracking-wider"
                        style={{
                          color: isActive ? 'var(--accent)' : 'var(--muted)',
                        }}
                      >
                        {mod.etapa}
                      </span>
                      {locked && (
                        <Lock size={10} style={{ color: 'var(--muted)' }} />
                      )}
                    </div>
                    <p
                      className="text-sm font-medium truncate"
                      style={{
                        color: isActive ? 'var(--fg)' : 'var(--muted)',
                      }}
                    >
                      {mod.title}
                    </p>
                    <ProgressBar value={progress} height={2} className="mt-1.5" />
                  </div>

                  {!locked && (
                    <ChevronRight
                      size={14}
                      className={`flex-shrink-0 mt-1 transition-opacity ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`}
                      style={{ color: 'var(--accent)' }}
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User info + logout */}
      <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-xl">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
            style={{ background: 'var(--accent-dark)', color: 'var(--accent)' }}
          >
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate" style={{ color: 'var(--fg)' }}>
              {user?.full_name || 'Utilizator'}
            </p>
            <p className="text-[10px] truncate" style={{ color: 'var(--muted)' }}>
              {user?.email}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--muted)] hover:text-red-400 transition-colors"
            title="Deconectare"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  if (mobile) {
    return (
      <AnimatePresence>
        {open && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/60 md:hidden"
              onClick={onClose}
            />
            {/* Sidebar panel */}
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-[280px] md:hidden"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <div className="hidden md:flex flex-col w-[260px] flex-shrink-0 h-screen sticky top-0">
      {sidebarContent}
    </div>
  );
};
