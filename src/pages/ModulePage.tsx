import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Lock,
  Clock,
  FileText,
  ChevronDown,
  CheckCircle2,
  Circle,
  Award,
  ChevronRight,
} from 'lucide-react';
import { MODULES } from '../lib/data';
import { useProgress } from '../hooks/useProgress';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';

export const ModulePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getModuleProgress, isModuleLocked, isCompleted } = useProgress();
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  const module = MODULES.find((m) => m.id === id);
  const moduleIndex = MODULES.findIndex((m) => m.id === id);

  if (!module) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ color: 'var(--muted)' }}>Modulul nu a fost găsit.</p>
      </div>
    );
  }

  const locked = isModuleLocked(moduleIndex);
  const progress = getModuleProgress(module.id);

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs mb-6" style={{ color: 'var(--muted)' }}>
        <Link to="/dashboard" className="hover:text-[var(--fg)] transition-colors">
          Dashboard
        </Link>
        <ChevronRight size={12} />
        <span style={{ color: 'var(--fg)' }}>{module.title}</span>
      </div>

      {/* Module header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-3">
          <Badge variant="accent">{module.etapa}</Badge>
          <Badge variant="muted">{module.saptamana}</Badge>
          {locked && <Badge variant="warning">Blocat</Badge>}
        </div>

        <h1 className="font-aboreto text-3xl md:text-4xl mb-2" style={{ color: 'var(--fg)' }}>
          {module.title}
        </h1>
        <p className="text-base font-medium mb-3" style={{ color: 'var(--gold)' }}>
          {module.subtitle}
        </p>
        <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--muted)' }}>
          {module.description}
        </p>

        <ProgressBar value={progress} height={5} showLabel />
      </motion.div>

      {/* Lessons */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mb-8"
      >
        <h2 className="font-aboreto text-sm tracking-widest mb-4" style={{ color: 'var(--muted)' }}>
          LECȚII
        </h2>

        <div className="flex flex-col gap-2">
          {module.lessons.map((lesson, idx) => {
            const done = isCompleted(lesson.id);

            return (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 + 0.1 }}
                className={`glass-card px-4 py-3 flex items-center gap-3 group transition-all ${
                  locked
                    ? 'opacity-50 cursor-not-allowed'
                    : 'cursor-pointer hover:border-[var(--accent)]/30'
                }`}
                onClick={() => !locked && navigate(`/lesson/${lesson.id}`)}
              >
                {/* Play/Lock icon */}
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: done
                      ? 'rgba(52,211,153,0.1)'
                      : locked
                      ? 'var(--border)'
                      : 'var(--accent-dark)',
                  }}
                >
                  {locked ? (
                    <Lock size={14} style={{ color: 'var(--muted)' }} />
                  ) : done ? (
                    <CheckCircle2 size={14} className="text-emerald-400" />
                  ) : (
                    <Play size={14} style={{ color: 'var(--accent)' }} />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs mb-0.5" style={{ color: 'var(--muted)' }}>
                    Lecția {lesson.order_index}
                  </p>
                  <p
                    className="text-sm font-medium truncate"
                    style={{ color: done ? 'var(--muted)' : 'var(--fg)' }}
                  >
                    {lesson.title}
                  </p>
                </div>

                {/* Duration + PDF + completion */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div
                    className="flex items-center gap-1 text-xs"
                    style={{ color: 'var(--muted)' }}
                  >
                    <Clock size={12} />
                    {lesson.duration_min}min
                  </div>

                  {lesson.pdf_url && (
                    <span
                      className="text-xs px-2 py-0.5 rounded border font-mono uppercase"
                      style={{
                        background: 'rgba(196,240,228,0.08)',
                        borderColor: 'var(--border)',
                        color: 'var(--accent)',
                        fontSize: '10px',
                      }}
                    >
                      PDF
                    </span>
                  )}

                  {done ? (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  ) : (
                    <Circle size={16} style={{ color: 'var(--border)' }} />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Exercises */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="mb-8"
      >
        <h2 className="font-aboreto text-sm tracking-widest mb-4" style={{ color: 'var(--muted)' }}>
          EXERCIȚII PRACTICE
        </h2>

        <div className="flex flex-col gap-2">
          {module.exercises.map((ex, idx) => (
            <motion.div
              key={ex.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 + 0.2 }}
              className="glass-card overflow-hidden"
            >
              <button
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
                onClick={() =>
                  setExpandedExercise(
                    expandedExercise === ex.id ? null : ex.id
                  )
                }
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{
                    background: 'var(--accent-dark)',
                    color: 'var(--accent)',
                  }}
                >
                  {ex.order_index}
                </div>
                <p className="flex-1 text-sm font-medium text-left" style={{ color: 'var(--fg)' }}>
                  {ex.title}
                </p>
                <ChevronDown
                  size={16}
                  className={`flex-shrink-0 transition-transform`}
                  style={{
                    color: 'var(--muted)',
                    transform: expandedExercise === ex.id ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                />
              </button>

              <AnimatePresence initial={false}>
                {expandedExercise === ex.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div
                      className="px-4 pb-4 text-sm leading-relaxed"
                      style={{
                        color: 'var(--muted)',
                        borderTop: '1px solid var(--border)',
                        paddingTop: '12px',
                      }}
                    >
                      {ex.description}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Deliverable */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="glass-card p-5 border-l-2"
        style={{ borderLeftColor: 'var(--gold)' }}
      >
        <div className="flex items-start gap-3">
          <Award size={18} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
          <div>
            <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--gold)' }}>
              LIVRABILUL ETAPEI
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--fg)' }}>
              {module.deliverable}
            </p>
          </div>
        </div>
      </motion.div>

      {/* CTA */}
      {!locked && module.lessons.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 text-center"
        >
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate(`/lesson/${module.lessons[0].id}`)}
          >
            <Play size={16} />
            {isCompleted(module.lessons[0].id)
              ? 'Revedea prima lecție'
              : 'Începe prima lecție'}
          </Button>
        </motion.div>
      )}
    </div>
  );
};
