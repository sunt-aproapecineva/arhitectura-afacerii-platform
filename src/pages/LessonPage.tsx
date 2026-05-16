import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  FileText,
  Play,
  ExternalLink,
} from 'lucide-react';
import { MODULES } from '../lib/data';
import { useProgress } from '../hooks/useProgress';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

// Extract YouTube video ID from various URL formats
function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /youtu\.be\/([^?&]+)/,
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtube\.com\/embed\/([^?&]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export const LessonPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { markComplete, isCompleted } = useProgress();
  const [completing, setCompleting] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  // Find lesson and its module
  let lesson = null;
  let module = null;
  let lessonIndex = -1;

  for (const mod of MODULES) {
    const idx = mod.lessons.findIndex((l) => l.id === id);
    if (idx !== -1) {
      lesson = mod.lessons[idx];
      module = mod;
      lessonIndex = idx;
      break;
    }
  }

  if (!lesson || !module) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ color: 'var(--muted)' }}>Lecția nu a fost găsită.</p>
      </div>
    );
  }

  const done = isCompleted(lesson.id);
  const prevLesson = lessonIndex > 0 ? module.lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex < module.lessons.length - 1
      ? module.lessons[lessonIndex + 1]
      : null;

  // Check next module's first lesson
  const moduleIndex = MODULES.findIndex((m) => m.id === module!.id);
  const nextModule =
    moduleIndex < MODULES.length - 1 ? MODULES[moduleIndex + 1] : null;
  const nextModuleLesson = nextModule?.lessons[0] || null;

  const youtubeId = getYouTubeId(lesson.video_url);

  const handleMarkComplete = async () => {
    if (done || completing) return;
    setCompleting(true);
    await markComplete(lesson!.id);
    setJustCompleted(true);
    setCompleting(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
      {/* Breadcrumb */}
      <div
        className="flex items-center gap-2 text-xs mb-6"
        style={{ color: 'var(--muted)' }}
      >
        <Link to="/dashboard" className="hover:text-[var(--fg)] transition-colors">
          Dashboard
        </Link>
        <ChevronRight size={12} />
        <Link
          to={`/module/${module.id}`}
          className="hover:text-[var(--fg)] transition-colors"
        >
          {module.title}
        </Link>
        <ChevronRight size={12} />
        <span style={{ color: 'var(--fg)' }}>
          Lecția {lesson.order_index}
        </span>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Video player */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="glass-card overflow-hidden mb-6"
          >
            {youtubeId ? (
              <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                  title={lesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div
                className="relative w-full flex flex-col items-center justify-center gap-4 p-12"
                style={{ paddingTop: '56.25%', position: 'relative' }}
              >
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center"
                  style={{ background: 'var(--accent-dark)', minHeight: '240px' }}
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{ background: 'rgba(196,240,228,0.1)' }}
                  >
                    <Play size={24} style={{ color: 'var(--accent)' }} />
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--accent)' }}>
                    Video în curs de adăugare
                  </p>
                  <p
                    className="text-sm leading-relaxed max-w-md"
                    style={{ color: 'rgba(196,240,228,0.6)' }}
                  >
                    {lesson.description}
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Lesson info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mb-6"
          >
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="muted">Lecția {lesson.order_index}</Badge>
              <Badge variant="accent">{lesson.duration_min} min</Badge>
              {done && <Badge variant="success">Finalizat</Badge>}
            </div>
            <h1
              className="font-aboreto text-2xl md:text-3xl mb-3"
              style={{ color: 'var(--fg)' }}
            >
              {lesson.title}
            </h1>
            <p
              className="text-sm leading-relaxed"
              style={{ color: 'var(--muted)' }}
            >
              {lesson.description}
            </p>
          </motion.div>

          {/* PDF button */}
          {lesson.pdf_url && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="mb-6"
            >
              <a
                href={lesson.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all hover:opacity-80"
                style={{
                  background: 'rgba(196,240,228,0.1)',
                  border: '1px solid rgba(196,240,228,0.2)',
                  color: 'var(--accent)',
                  fontFamily: "'Inter', monospace",
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                <FileText size={14} />
                Descarcă materialul PDF
                <ExternalLink size={12} />
              </a>
            </motion.div>
          )}

          {/* Mark complete button */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <AnimatePresence mode="wait">
              {done || justCompleted ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 text-emerald-400"
                >
                  <CheckCircle2 size={20} />
                  <span className="font-medium">Lecție finalizată</span>
                </motion.div>
              ) : (
                <motion.div key="btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Button
                    variant="primary"
                    size="lg"
                    loading={completing}
                    onClick={handleMarkComplete}
                  >
                    <CheckCircle2 size={16} />
                    Marchează ca Finalizat
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Navigation */}
          <div className="flex items-center justify-between gap-4 pt-6" style={{ borderTop: '1px solid var(--border)' }}>
            <div>
              {prevLesson ? (
                <button
                  onClick={() => navigate(`/lesson/${prevLesson.id}`)}
                  className="flex items-center gap-2 text-sm transition-colors hover:text-[var(--fg)]"
                  style={{ color: 'var(--muted)' }}
                >
                  <ChevronLeft size={16} />
                  <span>
                    <span className="block text-xs opacity-60">Anterior</span>
                    {prevLesson.title}
                  </span>
                </button>
              ) : (
                <button
                  onClick={() => navigate(`/module/${module.id}`)}
                  className="flex items-center gap-2 text-sm transition-colors hover:text-[var(--fg)]"
                  style={{ color: 'var(--muted)' }}
                >
                  <ChevronLeft size={16} />
                  <span>Înapoi la modul</span>
                </button>
              )}
            </div>

            <div className="text-right">
              {nextLesson ? (
                <button
                  onClick={() => navigate(`/lesson/${nextLesson.id}`)}
                  className="flex items-center gap-2 text-sm transition-colors hover:text-[var(--fg)]"
                  style={{ color: 'var(--muted)' }}
                >
                  <span className="text-right">
                    <span className="block text-xs opacity-60">Următor</span>
                    {nextLesson.title}
                  </span>
                  <ChevronRight size={16} />
                </button>
              ) : nextModuleLesson ? (
                <button
                  onClick={() => navigate(`/lesson/${nextModuleLesson.id}`)}
                  className="flex items-center gap-2 text-sm transition-colors"
                  style={{ color: 'var(--accent)' }}
                >
                  <span className="text-right">
                    <span className="block text-xs opacity-60">Modul următor</span>
                    {nextModule?.title}
                  </span>
                  <ChevronRight size={16} />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Sidebar: module lesson list */}
        <div className="lg:w-64 flex-shrink-0">
          <div
            className="glass-card p-4 sticky top-20"
          >
            <p
              className="text-xs tracking-widest font-medium mb-3"
              style={{ color: 'var(--muted)' }}
            >
              {module.etapa.toUpperCase()} · {module.title.toUpperCase()}
            </p>
            <div className="flex flex-col gap-1">
              {module.lessons.map((l) => {
                const isActive = l.id === lesson.id;
                const isDone = isCompleted(l.id);

                return (
                  <button
                    key={l.id}
                    onClick={() => navigate(`/lesson/${l.id}`)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm transition-all ${
                      isActive
                        ? 'bg-[var(--accent)]/10 border border-[var(--accent)]/20'
                        : 'hover:bg-[var(--glass)]'
                    }`}
                  >
                    <div className="flex-shrink-0">
                      {isDone ? (
                        <CheckCircle2 size={14} className="text-emerald-400" />
                      ) : (
                        <div
                          className="w-3.5 h-3.5 rounded-full border"
                          style={{
                            borderColor: isActive ? 'var(--accent)' : 'var(--border)',
                          }}
                        />
                      )}
                    </div>
                    <span
                      className="truncate text-xs"
                      style={{
                        color: isActive
                          ? 'var(--fg)'
                          : isDone
                          ? 'var(--muted)'
                          : 'var(--muted)',
                      }}
                    >
                      {l.order_index}. {l.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
