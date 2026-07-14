import { useEffect, useState } from 'react';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';

/**
 * Full-screen loader overlay shown while the initial frame batch is loading.
 * Shows real progress (not a fake animation).
 * Fail-open: auto-hides after 8 seconds even if loading hasn't finished.
 */
export const SequenceLoader = ({ readyCount, targetCount, isReady, onSkip }) => {
  const lenis = useSmoothScroll();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (isReady) return;

    const timeoutId = setTimeout(() => {
      console.warn('[SequenceLoader] Timed out after 8s, forcing hide');
      setTimedOut(true);
    }, 8000);

    return () => clearTimeout(timeoutId);
  }, [isReady]);

  const pct = targetCount > 0 ? Math.round((readyCount / targetCount) * 100) : 0;

  const handleSkip = () => {
    // If Lenis was stopped during loading, re-enable it first
    if (lenis) {
      lenis.start();
      lenis.scrollTo('#test-content', { duration: 1.2, offset: 0 });
    } else {
      const target = document.querySelector('#test-content');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
    if (onSkip) onSkip();
  };

  if (isReady || timedOut) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black transition-opacity duration-700">
      {/* Pulsing ring */}
      <div className="relative mb-10">
        <div className="h-28 w-28 rounded-full border-2 border-white/10" />
        <div
          className="absolute inset-0 rounded-full border-2 border-t-amber-400 border-r-transparent border-b-transparent border-l-transparent animate-spin"
          style={{ animationDuration: '1.4s' }}
        />
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold text-white">
          {pct}%
        </span>
      </div>

      <p className="mb-1 text-lg font-medium tracking-wide text-white/90">
        Подготавливаем тепло
      </p>
      <p className="mb-8 text-sm text-white/50">
        {readyCount} / {targetCount} кадров
      </p>

      <button
        onClick={handleSkip}
        className="rounded-full border border-white/20 bg-white/5 px-6 py-2 text-sm uppercase tracking-widest text-white/60 transition-colors hover:bg-white/10 hover:text-white"
      >
        Пропустить
      </button>
    </div>
  );
};
