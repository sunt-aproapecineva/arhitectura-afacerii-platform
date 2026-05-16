import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChevronDown, ChevronUp, Shield, User } from 'lucide-react';
import { MockUser, Progress } from '../../lib/types';
import { MODULES } from '../../lib/data';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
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

function getWhitelist(): string[] {
  try {
    const s = localStorage.getItem('aa_whitelist');
    return s ? JSON.parse(s) : ['babaradumi@gmail.com', 'victor@arhitecturaafacerii.ro'];
  } catch { return []; }
}

function saveWhitelist(list: string[]) {
  localStorage.setItem('aa_whitelist', JSON.stringify(list));
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ro-RO', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<MockUser[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [whitelist, setWhitelist] = useState<string[]>([]);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [newEmail, setNewEmail] = useState('');
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const totalLessons = MODULES.flatMap((m) => m.lessons).length;

  useEffect(() => {
    setUsers(getStoredUsers());
    setProgress(getStoredProgress());
    setWhitelist(getWhitelist());
  }, []);

  const getUserProgress = (userId: string) => {
    const done = progress.filter((p) => p.user_id === userId).length;
    return Math.round((done / totalLessons) * 100);
  };

  const getUserLessonCount = (userId: string) => {
    return progress.filter((p) => p.user_id === userId).length;
  };

  const handleAddWhitelist = () => {
    const email = newEmail.trim().toLowerCase();
    if (!email || whitelist.includes(email)) return;
    const updated = [...whitelist, email];
    saveWhitelist(updated);
    setWhitelist(updated);
    setNewEmail('');
  };

  const handleRemoveWhitelist = (email: string) => {
    if (confirmRemove !== email) {
      setConfirmRemove(email);
      setTimeout(() => setConfirmRemove(null), 3000);
      return;
    }
    const updated = whitelist.filter((e) => e !== email);
    saveWhitelist(updated);
    setWhitelist(updated);
    setConfirmRemove(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-aboreto text-3xl mb-1" style={{ color: 'var(--fg)' }}>
          Utilizatori
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Gestionează utilizatorii înregistrați și lista de acces
        </p>
      </motion.div>

      {/* Add to whitelist */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="glass-card p-5 mb-6"
      >
        <h2 className="font-aboreto text-sm tracking-widest mb-3" style={{ color: 'var(--muted)' }}>
          ADAUGĂ ÎN LISTA DE ACCES
        </h2>
        <div className="flex gap-3">
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="email@exemplu.ro"
            className="flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleAddWhitelist()}
          />
          <Button variant="primary" onClick={handleAddWhitelist}>
            <Plus size={16} />
            Adaugă
          </Button>
        </div>

        {/* Whitelist table */}
        {whitelist.length > 0 && (
          <div className="mt-4">
            <p className="text-xs mb-2" style={{ color: 'var(--muted)' }}>
              Lista curentă ({whitelist.length})
            </p>
            <div className="flex flex-col gap-1">
              {whitelist.map((email) => (
                <div
                  key={email}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-sm"
                  style={{ background: 'var(--border)' }}
                >
                  <span style={{ color: 'var(--fg)' }}>{email}</span>
                  <button
                    onClick={() => handleRemoveWhitelist(email)}
                    className={`text-xs px-2 py-1 rounded transition-colors ${
                      confirmRemove === email
                        ? 'bg-red-500 text-white'
                        : 'text-red-400 hover:bg-red-500/10'
                    }`}
                  >
                    {confirmRemove === email ? 'Confirmă' : 'Elimină'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* Users table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card overflow-hidden"
      >
        <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-aboreto text-sm tracking-widest" style={{ color: 'var(--muted)' }}>
            UTILIZATORI ÎNREGISTRAȚI ({users.length})
          </h2>
        </div>

        {users.length === 0 ? (
          <div className="p-8 text-center">
            <p style={{ color: 'var(--muted)' }}>Niciun utilizator înregistrat.</p>
          </div>
        ) : (
          <div className="divide-y" style={{ '--tw-divide-opacity': 1, borderColor: 'var(--border)' } as React.CSSProperties}>
            {users.map((user) => {
              const pct = getUserProgress(user.id);
              const lessonCount = getUserLessonCount(user.id);
              const isExpanded = expandedUser === user.id;

              return (
                <div key={user.id}>
                  {/* Row */}
                  <div
                    className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-[var(--glass)] transition-colors"
                    onClick={() => setExpandedUser(isExpanded ? null : user.id)}
                  >
                    {/* Avatar */}
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{ background: 'var(--accent-dark)', color: 'var(--accent)' }}
                    >
                      {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>

                    {/* Name + email */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--fg)' }}>
                        {user.full_name}
                      </p>
                      <p className="text-xs truncate" style={{ color: 'var(--muted)' }}>
                        {user.email}
                      </p>
                    </div>

                    {/* Role badge */}
                    <div className="hidden md:block">
                      <Badge variant={user.role === 'admin' ? 'gold' : 'muted'}>
                        {user.role === 'admin' ? <Shield size={10} /> : <User size={10} />}
                        {user.role === 'admin' ? 'Admin' : 'Student'}
                      </Badge>
                    </div>

                    {/* Date */}
                    <div className="hidden md:block text-xs" style={{ color: 'var(--muted)' }}>
                      {formatDate(user.created_at)}
                    </div>

                    {/* Progress */}
                    <div className="hidden md:flex items-center gap-2 w-32">
                      <ProgressBar value={pct} height={3} className="flex-1" />
                      <span className="text-xs flex-shrink-0" style={{ color: 'var(--muted)' }}>
                        {pct}%
                      </span>
                    </div>

                    {/* Lesson count */}
                    <div className="text-xs" style={{ color: 'var(--muted)' }}>
                      {lessonCount}/{totalLessons}
                    </div>

                    {isExpanded ? (
                      <ChevronUp size={16} style={{ color: 'var(--muted)' }} />
                    ) : (
                      <ChevronDown size={16} style={{ color: 'var(--muted)' }} />
                    )}
                  </div>

                  {/* Expanded: module breakdown */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                        style={{ background: 'rgba(0,0,0,0.1)', borderTop: '1px solid var(--border)' }}
                      >
                        <div className="px-5 py-4">
                          <p className="text-xs font-medium mb-3" style={{ color: 'var(--muted)' }}>
                            Progres per modul
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {MODULES.map((mod) => {
                              const done = mod.lessons.filter((l) =>
                                progress.some((p) => p.user_id === user.id && p.lesson_id === l.id)
                              ).length;
                              const total = mod.lessons.length;
                              const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                              return (
                                <div
                                  key={mod.id}
                                  className="rounded-lg p-3"
                                  style={{ background: 'var(--border)' }}
                                >
                                  <p className="text-xs font-medium mb-1" style={{ color: 'var(--fg)' }}>
                                    {mod.etapa}
                                  </p>
                                  <p className="text-xs mb-2 truncate" style={{ color: 'var(--muted)' }}>
                                    {mod.title}
                                  </p>
                                  <ProgressBar value={pct} height={3} />
                                  <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                                    {done}/{total} lecții
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};
