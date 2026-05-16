import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Lock, BookOpen, Dumbbell, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Module } from '../../lib/types';
import { Badge } from './Badge';
import { ProgressBar } from './ProgressBar';

interface ModuleCardProps {
  module: Module;
  progress: number;
  locked: boolean;
  active: boolean;
  index: number;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({
  module,
  progress,
  locked,
  active,
  index,
}) => {
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    cardRef.current?.style.setProperty('--mx', String(mx));
    cardRef.current?.style.setProperty('--my', String(my));
  };

  const handleClick = () => {
    if (!locked) navigate(`/module/${module.id}`);
  };

  const isCompleted = progress === 100;

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      whileHover={!locked ? { y: -2 } : {}}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      className={`glass-card p-6 relative overflow-hidden select-none ${
        locked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
      } ${active ? 'border-[var(--accent)]/40' : ''}`}
    >
      {/* Active left border */}
      {active && (
        <div
          className="absolute left-0 top-4 bottom-4 w-0.5 rounded-full"
          style={{ background: 'var(--accent)' }}
        />
      )}

      {/* Ghost number watermark */}
      <div
        className="absolute -right-4 -top-6 font-aboreto text-8xl font-bold select-none pointer-events-none"
        style={{ color: 'var(--border)', lineHeight: 1 }}
      >
        {module.order_index}
      </div>

      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex flex-col gap-1.5">
          <Badge variant={isCompleted ? 'success' : active ? 'accent' : 'muted'}>
            {module.etapa}
          </Badge>
          <h3 className="font-aboreto text-lg text-[var(--fg)] leading-tight">
            {module.title}
          </h3>
          <p className="text-xs text-[var(--muted)]">{module.subtitle}</p>
        </div>
        <div className="flex-shrink-0 mt-1">
          {locked ? (
            <Lock size={18} className="text-[var(--muted)]" />
          ) : isCompleted ? (
            <CheckCircle size={18} className="text-emerald-400" />
          ) : null}
        </div>
      </div>

      {/* Progress */}
      <ProgressBar value={progress} height={3} className="mb-4" />

      {/* Footer stats */}
      <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1">
          <BookOpen size={12} />
          {module.lessons.length} lecții
        </span>
        <span className="flex items-center gap-1">
          <Dumbbell size={12} />
          {module.exercises.length} exerciții
        </span>
        {active && !isCompleted && (
          <span className="ml-auto">
            <Badge variant="accent" size="sm">
              În curs
            </Badge>
          </span>
        )}
        {isCompleted && (
          <span className="ml-auto">
            <Badge variant="success" size="sm">
              Finalizat
            </Badge>
          </span>
        )}
      </div>
    </motion.div>
  );
};
