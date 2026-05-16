import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy } from 'lucide-react';
import { MockUser, Progress } from '../../lib/types';
import { MODULES } from '../../lib/data';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';

function getStoredUsers(): MockUser[] {
  try {
    const s = localStorage.getItem('aa_users');
    return s ? JSON.parse(s) : [];
  } catch { return []; }
}

function getStoredProgress(): Progress[] {
  try {
    const s = localStorage.getItem('aa_progress');
    return s ? JSON.parse(s) : [];
  } catch { return []; }
}

interface CellModalProps {
  userName: string;
  moduleName: string;
  lessons: { title: string; completed: boolean; completedAt?: string }[];
  onClose: () => void;
}

const CellModal: React.FC<CellModalProps> = ({ userName, moduleName, lessons, onClose }) => (
  <motion.div
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
  >
    <div className="absolute inset-0 bg-black/60" />
    <motion.div
      initial={{ scale: 0.95, y: 16 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.95, y: 16 }}
      className="relative glass-card p-6 w-full max-w-md z-10"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>{userName}</p>
          <h3 className="font-aboreto text-lg" style={{ color: 'var(--fg)' }}>{moduleName}</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-[var(--glass)] transition-colors"
          style={{ color: 'var(--muted)' }}
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {lessons.map((l, i) => (
          <div key={i} className="flex items-center gap-3 text-sm">
            <div
              className={`w-2 h-2 rounded-full flex-shrink-0 ${l.completed ? 'bg-emerald-400' : ''}`}
              style={{ background: l.completed ? undefined : 'var(--border)' }}
            />
            <span
              className="flex-1 truncate"
              style={{ color: l.completed ? 'var(--fg)' : 'var(--muted)' }}
            >
              {l.title}
            </span>
            {l.completed && l.completedAt && (
              <span className="text-xs flex-shrink-0" style={{ color: 'var(--muted)' }}>
                {new Date(l.completedAt).toLocaleDateString('ro-RO', { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  </motion.div>
);

export const AdminProgress: React.FC = () => {
  const [users, setUsers] = useState<MockUser[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [modal, setModal] = useState<{
    userId: string;
    moduleId: string;
  } | null>(null);

  const totalLessons = MODULES.flatMap((m) => m.lessons).length;

  useEffect(() => {
    setUsers(getStoredUsers());
    setProgress(getStoredProgress());
  }, []);

  const getUserModulePct = (userId: string, moduleId: string) => {
    const mod = MODULES.find((m) => m.id === moduleId);
    if (!mod || mod.lessons.length === 0) return 0;
    const done = mod.lessons.filter((l) =>
      progress.some((p) => p.user_id === userId && p.lesson_id === l.id)
    ).length;
    return Math.round((done / mod.lessons.length) * 100);
  };

  const getUserOverallPct = (userId: string) => {
    const done = progress.filter((p) => p.user_id === userId).length;
    return totalLessons > 0 ? Math.round((done / totalLessons) * 100) : 0;
  };

  // Sorted by overall progress desc
  const sortedUsers = [...users].sort(
    (a, b) => getUserOverallPct(b.id) - getUserOverallPct(a.id)
  );

  const getModalData = () => {
    if (!modal) return null;
    const user = users.find((u) => u.id === modal.userId);
    const mod = MODULES.find((m) => m.id === modal.moduleId);
    if (!user || !mod) return null;
    return {
      userName: user.full_name || user.email,
      moduleName: `${mod.etapa} — ${mod.title}`,
      lessons: mod.lessons.map((l) => {
        const done = progress.find(
          (p) => p.user_id === modal.userId && p.lesson_id === l.id
        );
        return {
          title: l.title,
          completed: !!done,
          completedAt: done?.completed_at,
        };
      }),
    };
  };

  const cellColor = (pct: number) => {
    if (pct === 0) return { bg: 'transparent', text: 'var(--border)' };
    if (pct === 100) return { bg: 'rgba(52,211,153,0.15)', text: 'rgb(52,211,153)' };
    return { bg: 'rgba(201,169,110,0.15)', text: 'var(--gold)' };
  };

  const modalData = getModalData();

  return (
    <div className="max-w-full px-4 md:px-6 py-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-aboreto text-3xl mb-1" style={{ color: 'var(--fg)' }}>
          Progres Studenți
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Vizualizare globală a progresului per modul
        </p>
      </motion.div>

      {/* Leaderboard */}
      {sortedUsers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card p-5 mb-6"
        >
          <h2 className="font-aboreto text-sm tracking-widest mb-4 flex items-center gap-2" style={{ color: 'var(--muted)' }}>
            <Trophy size={14} style={{ color: 'var(--gold)' }} />
            CLASAMENT
          </h2>
          <div className="flex flex-col gap-3">
            {sortedUsers.slice(0, 5).map((user, idx) => {
              const pct = getUserOverallPct(user.id);
              return (
                <div key={user.id} className="flex items-center gap-4">
                  <span
                    className="w-6 text-center text-sm font-aboreto flex-shrink-0"
                    style={{ color: idx === 0 ? 'var(--gold)' : 'var(--muted)' }}
                  >
                    {idx + 1}
                  </span>
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: 'var(--accent-dark)', color: 'var(--accent)' }}
                  >
                    {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="flex-1 text-sm truncate" style={{ color: 'var(--fg)' }}>
                    {user.full_name || user.email}
                  </span>
                  <ProgressBar value={pct} className="w-32 hidden md:block" />
                  <span className="text-sm font-medium w-12 text-right" style={{ color: 'var(--fg)' }}>
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Progress grid */}
      {users.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-8 text-center"
        >
          <p style={{ color: 'var(--muted)' }}>Niciun student înregistrat.</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card overflow-x-auto"
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th className="text-left px-4 py-3 text-xs font-medium" style={{ color: 'var(--muted)', minWidth: '160px' }}>
                  Student
                </th>
                {MODULES.map((mod) => (
                  <th
                    key={mod.id}
                    className="px-3 py-3 text-center text-xs font-medium"
                    style={{ color: 'var(--muted)', minWidth: '80px' }}
                  >
                    <div className="font-aboreto">{mod.order_index}</div>
                    <div className="font-normal truncate max-w-[70px]">{mod.title}</div>
                  </th>
                ))}
                <th className="px-4 py-3 text-center text-xs font-medium" style={{ color: 'var(--muted)', minWidth: '80px' }}>
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedUsers.map((user) => (
                <tr
                  key={user.id}
                  style={{ borderBottom: '1px solid var(--border)' }}
                  className="hover:bg-[var(--glass)] transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ background: 'var(--accent-dark)', color: 'var(--accent)' }}
                      >
                        {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <span className="truncate max-w-[120px]" style={{ color: 'var(--fg)' }}>
                        {user.full_name || user.email}
                      </span>
                    </div>
                  </td>
                  {MODULES.map((mod) => {
                    const pct = getUserModulePct(user.id, mod.id);
                    const { bg, text } = cellColor(pct);

                    return (
                      <td
                        key={mod.id}
                        className="px-3 py-3 text-center cursor-pointer"
                        onClick={() => setModal({ userId: user.id, moduleId: mod.id })}
                      >
                        <div
                          className="inline-flex items-center justify-center px-2 py-1 rounded-lg text-xs font-medium min-w-[44px] transition-all hover:ring-1 hover:ring-[var(--accent)]/30"
                          style={{ background: bg, color: text }}
                        >
                          {pct === 0 ? '—' : `${pct}%`}
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-4 py-3 text-center">
                    <span className="font-medium" style={{ color: 'var(--fg)' }}>
                      {getUserOverallPct(user.id)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Cell detail modal */}
      <AnimatePresence>
        {modal && modalData && (
          <CellModal
            userName={modalData.userName}
            moduleName={modalData.moduleName}
            lessons={modalData.lessons}
            onClose={() => setModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
