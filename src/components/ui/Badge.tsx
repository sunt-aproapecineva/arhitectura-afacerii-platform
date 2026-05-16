import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'accent' | 'gold' | 'muted' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'accent',
  size = 'sm',
  className = '',
}) => {
  const variants = {
    accent:
      'bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20',
    gold: 'bg-[var(--gold)]/10 text-[var(--gold)] border border-[var(--gold)]/20',
    muted:
      'bg-[var(--muted)]/10 text-[var(--muted)] border border-[var(--muted)]/20',
    success: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    danger: 'bg-red-500/10 text-red-400 border border-red-500/20',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
};
