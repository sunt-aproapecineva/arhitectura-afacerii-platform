import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Layers } from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { useProgress } from '../hooks/useProgress';
import { MODULES } from '../lib/data';
import { ModuleCard } from '../components/ui/ModuleCard';
import { ProgressRing } from '../components/ui/ProgressRing';
import { Button } from '../components/ui/Button';

export const Dashboard: React.FC = () => {
  const { user } = useAuthContext();
  const {
    getModuleProgress,
    getOverallProgress,
    isModuleLocked,
    getCompletedLessonsCount,
    getTotalLessonsCount,
  } = useProgress();
  const navigate = useNavigate();

  const overallPct = getOverallProgress();
  const completedLessons = getCompletedLessonsCount();
  const totalLessons = getTotalLessonsCount();
  const completedModules = MODULES.filter(
    (m) => getModuleProgress(m.id) === 100
  ).length;

  // Find current active module (first non-completed, non-locked)
  const currentModule =
    MODULES.find((m, i) => !isModuleLocked(i) && getModuleProgress(m.id) < 100) ||
    MODULES[0];
  const currentLesson = currentModule.lessons[0];

  const firstName = user?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Antreprenor';
  const hasProgress = completedLessons > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-6">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <h1 className="font-aboreto text-3xl md:text-4xl mb-2" style={{ color: 'var(--fg)' }}>
          Bun venit, {firstName}.
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Ești la{' '}
          <span style={{ color: 'var(--accent)' }}>{currentModule.etapa}</span>
          {' '}·{' '}
          <span style={{ color: 'var(--fg)' }}>{currentModule.title}</span>
        </p>
      </motion.div>

      {/* Progress overview card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="glass-card p-6 mb-8 flex flex-col md:flex-row items-center gap-6"
      >
        <ProgressRing value={overallPct} size={140} />

        <div className="flex-1 w-full">
          <h2 className="font-aboreto text-lg mb-4" style={{ color: 'var(--fg)' }}>
            Progresul tău global
          </h2>

          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              {
                icon: <BookOpen size={16} />,
                value: `${completedLessons}/${totalLessons}`,
                label: 'Lecții finalizate',
              },
              {
                icon: <Layers size={16} />,
                value: `${completedModules}/${MODULES.length}`,
                label: 'Module finalizate',
              },
              {
                icon: <CheckCircle2 size={16} />,
                value: `${overallPct}%`,
                label: 'Progres total',
              },
            ].map(({ icon, value, label }) => (
              <div key={label} className="text-center">
                <div
                  className="flex items-center justify-center gap-1 mb-1"
                  style={{ color: 'var(--accent)' }}
                >
                  {icon}
                </div>
                <p className="text-xl font-bold" style={{ color: 'var(--fg)' }}>
                  {value}
                </p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  {label}
                </p>
              </div>
            ))}
          </div>

          {currentLesson && (
            <Button
              variant="primary"
              onClick={() => navigate(`/lesson/${currentLesson.id}`)}
              className="gap-2"
            >
              Continuă lecția
              <ArrowRight size={16} />
            </Button>
          )}
        </div>
      </motion.div>

      {/* Empty state */}
      {!hasProgress && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="glass-card p-8 mb-8 text-center"
        >
          <p className="text-lg font-medium mb-2" style={{ color: 'var(--fg)' }}>
            Suntem la start.
          </p>
          <p className="text-sm mb-5" style={{ color: 'var(--muted)' }}>
            Hai să construim prima etapă. Deschide Modulul 0 și începe diagnosticul.
          </p>
          <motion.div
            animate={{ x: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="inline-block"
          >
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/module/mod-0')}
            >
              Deschide Modulul 0
              <ArrowRight size={18} />
            </Button>
          </motion.div>
        </motion.div>
      )}

      {/* Module grid */}
      <div>
        <h2 className="font-aboreto text-sm tracking-widest mb-4" style={{ color: 'var(--muted)' }}>
          TOATE MODULELE
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MODULES.map((mod, idx) => (
            <ModuleCard
              key={mod.id}
              module={mod}
              progress={getModuleProgress(mod.id)}
              locked={isModuleLocked(idx)}
              active={mod.id === currentModule.id}
              index={idx}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
