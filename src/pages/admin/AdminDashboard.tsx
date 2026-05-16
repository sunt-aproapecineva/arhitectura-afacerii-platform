import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, BookOpen, TrendingUp, Activity, Plus, Check } from 'lucide-react';
import { MODULES } from '../../lib/data';
import { MockUser, Progress } from '../../lib/types';
import { Button } from '../../components/ui/Button';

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

function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'acum';
  if (mins < 60) return `acum ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `acum ${hours}h`;
  return `acum ${Math.floor(hours / 24)}z`;
}

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<MockUser[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [whitelist, setWhitelist] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [addedEmail, setAddedEmail] = useState(false);

  useEffect(() => {
    setUsers(getStoredUsers());
    setProgress(getStoredProgress());
    setWhitelist(getWhitelist());
  }, []);

  const totalLessons = MODULES.flatMap((m) => m.lessons).length;
  const publishedLessons = MODULES.flatMap((m) => m.lessons).filter((l) => l.is_published).length;

  const avgProgress = users.length > 0
    ? Math.round(
        users.reduce((sum, u) => {
          const userDone = progress.filter((p) => p.user_id === u.id).length;
          return sum + Math.round((userDone / totalLessons) * 100);
        }, 0) / users.length
      )
    : 0;

  // Recent activity: last 10 completions across all users
  const allLessons = MODULES.flatMap((m) => m.lessons);
  const recentActivity = [...progress]
    .sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime())
    .slice(0, 10)
    .map((p) => {
      const user = users.find((u) => u.id === p.user_id);
      const lesson = allLessons.find((l) => l.id === p.lesson_id);
      return {
        userName: user?.full_name || user?.email || 'Utilizator necunoscut',
        lessonTitle: lesson?.title || 'Lecție ștearsă',
        time: timeAgo(p.completed_at),
      };
    });

  const handleAddWhitelist = () => {
    const email = newEmail.trim().toLowerCase();
    if (!email || whitelist.includes(email)) return;
    const updated = [...whitelist, email];
    saveWhitelist(updated);
    setWhitelist(updated);
    setNewEmail('');
    setAddedEmail(true);
    setTimeout(() => setAddedEmail(false), 2000);
  };

  const stats = [
    {
      icon: <Users size={20} />,
      label: 'Studenți înregistrați',
      value: users.length,
      color: 'var(--accent)',
    },
    {
      icon: <BookOpen size={20} />,
      label: 'Lecții publicate',
      value: `${publishedLessons}/${totalLessons}`,
      color: 'var(--gold)',
    },
    {
      icon: <TrendingUp size={20} />,
      label: 'Medie progres',
      value: `${avgProgress}%`,
      color: 'var(--accent)',
    },
    {
      icon: <Activity size={20} />,
      label: 'Total completări',
      value: progress.length,
      color: 'var(--gold)',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-aboreto text-3xl mb-1" style={{ color: 'var(--fg)' }}>
          Prezentare Generală
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Statusul platformei în timp real
        </p>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-5"
          >
            <div className="mb-3" style={{ color: stat.color }}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold mb-1" style={{ color: 'var(--fg)' }}>
              {stat.value}
            </p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5"
        >
          <h2 className="font-aboreto text-sm tracking-widest mb-4" style={{ color: 'var(--muted)' }}>
            ACTIVITATE RECENTĂ
          </h2>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
              Nicio activitate înregistrată.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {recentActivity.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 text-sm"
                  style={{ color: 'var(--muted)' }}
                >
                  <div
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{ background: 'var(--accent)' }}
                  />
                  <p className="flex-1">
                    <span style={{ color: 'var(--fg)' }}>{item.userName}</span>
                    {' '}a finalizat{' '}
                    <span style={{ color: 'var(--fg)' }}>{item.lessonTitle}</span>
                  </p>
                  <span className="text-xs flex-shrink-0">{item.time}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card p-5"
        >
          <h2 className="font-aboreto text-sm tracking-widest mb-4" style={{ color: 'var(--muted)' }}>
            ACȚIUNI RAPIDE
          </h2>

          <div className="flex flex-col gap-3">
            {/* Add to whitelist */}
            <div>
              <p className="text-xs font-medium mb-2" style={{ color: 'var(--fg)' }}>
                Adaugă email în lista de acces
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="email@exemplu.ro"
                  className="flex-1 text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddWhitelist()}
                />
                <Button
                  variant={addedEmail ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={handleAddWhitelist}
                >
                  {addedEmail ? <Check size={14} /> : <Plus size={14} />}
                  {addedEmail ? 'Adăugat' : 'Adaugă'}
                </Button>
              </div>
            </div>

            {/* Whitelist preview */}
            <div>
              <p className="text-xs mb-2" style={{ color: 'var(--muted)' }}>
                Lista de acces ({whitelist.length} emailuri)
              </p>
              <div
                className="rounded-lg p-3 max-h-32 overflow-y-auto"
                style={{ background: 'var(--border)' }}
              >
                {whitelist.map((e) => (
                  <p key={e} className="text-xs py-0.5" style={{ color: 'var(--fg)' }}>
                    {e}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
