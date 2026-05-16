import React, { useEffect, useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface LoadingScreenProps {
  onComplete: () => void;
}

const WORDS = ['Sistematizare', 'Claritate', 'Libertate'];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [wordIndex, setWordIndex] = useState(0);
  const [counter, setCounter] = useState(0);
  const [barWidth, setBarWidth] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const startTime = useRef(Date.now());

  // Word cycling
  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % WORDS.length);
    }, 900);
    return () => clearInterval(interval);
  }, []);

  // Counter & bar fill over 2.7s
  useEffect(() => {
    const duration = 2700;
    const tickInterval = 30;
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime.current;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setCounter(pct);
      setBarWidth(pct);
      if (pct >= 100) clearInterval(interval);
    }, tickInterval);
    return () => clearInterval(interval);
  }, []);

  // Fade out at 2.8s, call onComplete at 3.2s
  useEffect(() => {
    const t1 = setTimeout(() => setFadeOut(true), 2800);
    const t2 = setTimeout(() => onComplete(), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex flex-col overflow-hidden"
      style={{ background: '#231810' }}
      animate={{ opacity: fadeOut ? 0 : 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Top-left branding */}
      <motion.div
        className="absolute top-8 left-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <span
          className="font-aboreto text-xs tracking-[0.3em] uppercase"
          style={{ color: 'rgba(196,240,228,0.5)' }}
        >
          Arhitectura Afacerii
        </span>
      </motion.div>

      {/* Center: cycling words */}
      <div className="flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.h1
            key={wordIndex}
            className="font-aboreto text-4xl md:text-6xl"
            style={{ color: '#C4F0E4' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
          >
            {WORDS[wordIndex]}
          </motion.h1>
        </AnimatePresence>
      </div>

      {/* Bottom bar */}
      <div className="absolute bottom-8 left-8 right-8 flex flex-col gap-3">
        {/* Thin progress bar */}
        <div
          className="w-full rounded-full overflow-hidden"
          style={{ height: '1px', background: 'rgba(196,240,228,0.1)' }}
        >
          <motion.div
            className="h-full"
            style={{
              background: 'linear-gradient(90deg, #C4F0E4, #C9A96E)',
              width: `${barWidth}%`,
            }}
            transition={{ duration: 0.03 }}
          />
        </div>

        {/* Counter bottom-right */}
        <div className="flex justify-between items-center">
          <span
            className="text-xs font-mono"
            style={{ color: 'rgba(196,240,228,0.3)' }}
          >
            Inițializare sistem
          </span>
          <span
            className="font-mono text-sm tabular-nums"
            style={{ color: 'rgba(196,240,228,0.6)' }}
          >
            {String(counter).padStart(3, '0')}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
