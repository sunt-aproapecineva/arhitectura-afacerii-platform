import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Plus, Edit2, Trash2, Eye, EyeOff, Check, X } from 'lucide-react';
import { MODULES } from '../../lib/data';
import { Lesson } from '../../lib/types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

// In mock mode: store lesson overrides in localStorage
const LS_KEY = 'aa_lesson_overrides';

function getOverrides(): Record<string, Partial<Lesson>> {
  try {
    const s = localStorage.getItem(LS_KEY);
    return s ? JSON.parse(s) : {};
  } catch { return {}; }
}

function saveOverrides(overrides: Record<string, Partial<Lesson>>) {
  localStorage.setItem(LS_KEY, JSON.stringify(overrides));
}

const EMPTY_FORM = {
  title: '',
  video_url: '',
  pdf_url: '',
  duration_min: 10,
  description: '',
};

export const AdminLessons: React.FC = () => {
  const [expandedModule, setExpandedModule] = useState<string | null>(MODULES[0]?.id || null);
  const [overrides, setOverrides] = useState<Record<string, Partial<Lesson>>>(getOverrides);
  const [editingLesson, setEditingLesson] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [addForm, setAddForm] = useState<typeof EMPTY_FORM>({ ...EMPTY_FORM });

  const getLessonData = (lesson: Lesson): Lesson => ({
    ...lesson,
    ...overrides[lesson.id],
  });

  const togglePublish = (lessonId: string, current: boolean) => {
    const updated = {
      ...overrides,
      [lessonId]: {
        ...overrides[lessonId],
        is_published: !current,
      },
    };
    setOverrides(updated);
    saveOverrides(updated);
  };

  const startEdit = (lesson: Lesson) => {
    const data = getLessonData(lesson);
    setEditingLesson(lesson.id);
    setEditForm({
      title: data.title,
      video_url: data.video_url,
      pdf_url: data.pdf_url || '',
      duration_min: data.duration_min,
      description: data.description,
    });
  };

  const saveEdit = (lessonId: string) => {
    const updated = {
      ...overrides,
      [lessonId]: {
        ...overrides[lessonId],
        ...editForm,
        duration_min: Number(editForm.duration_min),
      },
    };
    setOverrides(updated);
    saveOverrides(updated);
    setEditingLesson(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-aboreto text-3xl mb-1" style={{ color: 'var(--fg)' }}>
          Lecții
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Gestionează lecțiile din fiecare modul
        </p>
      </motion.div>

      <div className="flex flex-col gap-3">
        {MODULES.map((mod, modIdx) => {
          const isExpanded = expandedModule === mod.id;

          return (
            <motion.div
              key={mod.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: modIdx * 0.04 }}
              className="glass-card overflow-hidden"
            >
              {/* Module header */}
              <button
                className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-[var(--glass)] transition-colors"
                onClick={() => setExpandedModule(isExpanded ? null : mod.id)}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-aboreto"
                  style={{ background: 'var(--accent-dark)', color: 'var(--accent)' }}
                >
                  {mod.order_index}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm" style={{ color: 'var(--fg)' }}>
                    {mod.title}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {mod.etapa} · {mod.lessons.length} lecții
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp size={16} style={{ color: 'var(--muted)' }} />
                ) : (
                  <ChevronDown size={16} style={{ color: 'var(--muted)' }} />
                )}
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                    style={{ borderTop: '1px solid var(--border)' }}
                  >
                    {/* Lessons list */}
                    <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                      {mod.lessons.map((rawLesson) => {
                        const lesson = getLessonData(rawLesson);
                        const isEditing = editingLesson === lesson.id;

                        return (
                          <div key={lesson.id} className="px-5 py-3">
                            {isEditing ? (
                              /* Edit form */
                              <div className="flex flex-col gap-3">
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="col-span-2">
                                    <label className="text-xs mb-1 block" style={{ color: 'var(--muted)' }}>
                                      Titlu
                                    </label>
                                    <input
                                      value={editForm.title}
                                      onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                                      className="w-full text-sm"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs mb-1 block" style={{ color: 'var(--muted)' }}>
                                      URL Video (YouTube)
                                    </label>
                                    <input
                                      value={editForm.video_url}
                                      onChange={(e) => setEditForm((f) => ({ ...f, video_url: e.target.value }))}
                                      placeholder="https://youtube.com/watch?v=..."
                                      className="w-full text-sm"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs mb-1 block" style={{ color: 'var(--muted)' }}>
                                      URL PDF
                                    </label>
                                    <input
                                      value={editForm.pdf_url}
                                      onChange={(e) => setEditForm((f) => ({ ...f, pdf_url: e.target.value }))}
                                      placeholder="https://..."
                                      className="w-full text-sm"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs mb-1 block" style={{ color: 'var(--muted)' }}>
                                      Durată (minute)
                                    </label>
                                    <input
                                      type="number"
                                      value={editForm.duration_min}
                                      onChange={(e) => setEditForm((f) => ({ ...f, duration_min: Number(e.target.value) }))}
                                      className="w-full text-sm"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs mb-1 block" style={{ color: 'var(--muted)' }}>
                                      Descriere
                                    </label>
                                    <input
                                      value={editForm.description}
                                      onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                                      className="w-full text-sm"
                                    />
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button size="sm" variant="primary" onClick={() => saveEdit(lesson.id)}>
                                    <Check size={14} /> Salvează
                                  </Button>
                                  <Button size="sm" variant="ghost" onClick={() => setEditingLesson(null)}>
                                    <X size={14} /> Anulează
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              /* Normal row */
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-6 h-6 rounded flex items-center justify-center text-xs flex-shrink-0"
                                  style={{ background: 'var(--border)', color: 'var(--muted)' }}
                                >
                                  {lesson.order_index}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate" style={{ color: 'var(--fg)' }}>
                                    {lesson.title}
                                  </p>
                                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                                    {lesson.duration_min} min
                                    {lesson.video_url && ' · video adăugat'}
                                    {lesson.pdf_url && ' · PDF'}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant={lesson.is_published ? 'success' : 'muted'}>
                                    {lesson.is_published ? 'Publicat' : 'Draft'}
                                  </Badge>
                                  <button
                                    onClick={() => togglePublish(lesson.id, lesson.is_published)}
                                    className="p-1.5 rounded hover:bg-[var(--glass)] transition-colors"
                                    title={lesson.is_published ? 'Retrage' : 'Publică'}
                                    style={{ color: 'var(--muted)' }}
                                  >
                                    {lesson.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                                  </button>
                                  <button
                                    onClick={() => startEdit(rawLesson)}
                                    className="p-1.5 rounded hover:bg-[var(--glass)] transition-colors"
                                    title="Editează"
                                    style={{ color: 'var(--muted)' }}
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Add lesson form */}
                    <div className="px-5 py-3" style={{ borderTop: '1px solid var(--border)' }}>
                      {addingTo === mod.id ? (
                        <div className="flex flex-col gap-3">
                          <p className="text-xs font-medium" style={{ color: 'var(--fg)' }}>
                            Lecție nouă (salvare locală în dev)
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2">
                              <input
                                value={addForm.title}
                                onChange={(e) => setAddForm((f) => ({ ...f, title: e.target.value }))}
                                placeholder="Titlul lecției"
                                className="w-full text-sm"
                              />
                            </div>
                            <input
                              value={addForm.video_url}
                              onChange={(e) => setAddForm((f) => ({ ...f, video_url: e.target.value }))}
                              placeholder="URL Video"
                              className="w-full text-sm"
                            />
                            <input
                              value={addForm.pdf_url}
                              onChange={(e) => setAddForm((f) => ({ ...f, pdf_url: e.target.value }))}
                              placeholder="URL PDF"
                              className="w-full text-sm"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="primary" onClick={() => setAddingTo(null)}>
                              <Check size={14} /> Salvează
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setAddingTo(null)}>
                              <X size={14} /> Anulează
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setAddingTo(mod.id); setAddForm({ ...EMPTY_FORM }); }}
                          className="flex items-center gap-2 text-sm transition-colors"
                          style={{ color: 'var(--muted)' }}
                        >
                          <Plus size={14} />
                          Adaugă lecție
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
