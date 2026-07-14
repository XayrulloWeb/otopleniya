import { forwardRef, useImperativeHandle, useRef } from 'react';
import gsap from 'gsap';
import {
  FINAL_CTA,
  HERO_CHAPTERS,
  getActiveChapterIndex,
} from '../../config/heroNarrative';
import { ChapterProgress } from './ChapterProgress';
import { ChapterText } from './ChapterText';
import { FinalHeroCTA } from './FinalHeroCTA';

const clamp01 = (value) => Math.min(1, Math.max(0, value));

const smoothstep = (value) => {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
};

const getChapterProgress = (frame, chapter) => {
  const length = chapter.endFrame - chapter.startFrame || 1;
  return clamp01((frame - chapter.startFrame) / length);
};

const getChapterOpacity = (frame, chapter) => {
  const fadeIn = 10;
  const fadeOut = 10;

  if (frame < chapter.startFrame || frame > chapter.endFrame) return 0;

  const inProgress =
    chapter.startFrame === 1 ? 1 : smoothstep((frame - chapter.startFrame) / fadeIn);
  const outProgress = smoothstep((chapter.endFrame - frame) / fadeOut);
  return Math.min(inProgress, outProgress);
};

export const HeroOverlay = forwardRef((props, ref) => {
  const chapterRefs = useRef([]);
  const progressRef = useRef(null);
  const finalRef = useRef(null);
  const lightWashRef = useRef(null);
  const vignetteRef = useRef(null);
  const headerRef = useRef(null);

  useImperativeHandle(ref, () => ({
    update({ frame }) {
      const activeIndex = getActiveChapterIndex(frame);
      const activeChapter = HERO_CHAPTERS[activeIndex];
      const activeProgress = getChapterProgress(frame, activeChapter);
      const finalProgress = smoothstep(
        (frame - FINAL_CTA.startFrame) / (FINAL_CTA.endFrame - FINAL_CTA.startFrame || 1),
      );
      const lightProgress = smoothstep((frame - 211) / 29);

      chapterRefs.current.forEach((node, index) => {
        if (!node) return;
        const chapter = HERO_CHAPTERS[index];
        const opacity = getChapterOpacity(frame, chapter) * (1 - finalProgress);
        const chapterProgress = getChapterProgress(frame, chapter);
        const y = 40 - 65 * chapterProgress;
        const blur = opacity > 0.01 ? (1 - opacity) * 10 : 10;
        const isLight = chapter.tone === 'light';

        gsap.set(node, {
          autoAlpha: opacity,
          y,
          filter: `blur(${blur.toFixed(2)}px)`,
          color: isLight ? '#17191B' : chapter.tone === 'cold' ? '#F3F7FA' : '#FFF8EF',
        });
      });

      progressRef.current?.update(activeIndex, activeProgress);

      if (finalRef.current) {
        gsap.set(finalRef.current, {
          autoAlpha: finalProgress,
          y: 28 - finalProgress * 28,
          filter: `blur(${((1 - finalProgress) * 8).toFixed(2)}px)`,
          pointerEvents: finalProgress > 0.5 ? 'auto' : 'none',
        });
      }

      if (lightWashRef.current) {
        gsap.set(lightWashRef.current, {
          opacity: lightProgress,
        });
      }

      if (vignetteRef.current) {
        const mirror = activeChapter.align === 'right';
        gsap.set(vignetteRef.current, {
          opacity: 1 - lightProgress * 0.78,
          scaleX: mirror ? -1 : 1,
        });
      }

      if (headerRef.current) {
        gsap.set(headerRef.current, {
          color: lightProgress > 0.62 ? '#17191B' : '#FFFFFF',
        });
      }
    },
  }));

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      <div ref={vignetteRef} className="hero-vignette" aria-hidden="true" />
      <div ref={lightWashRef} className="absolute inset-0 bg-[#F3EFE7] opacity-0" aria-hidden="true" />

      <header
        ref={headerRef}
        className="pointer-events-auto absolute left-0 right-0 top-0 z-40 flex items-center justify-between px-5 py-5 text-white md:px-8 md:py-7"
      >
        <a
          href="#top"
          className="leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          aria-label="THERMO Engineering Systems"
        >
          <span className="block text-sm font-semibold">THERMO</span>
          <span className="block text-[10px] uppercase tracking-[0.18em] opacity-70">
            Engineering Systems
          </span>
        </a>
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex" aria-label="Главная навигация">
          <a className="transition-opacity hover:opacity-65" href="#solutions">Решения</a>
          <a className="transition-opacity hover:opacity-65" href="#projects">Проекты</a>
          <a className="transition-opacity hover:opacity-65" href="#contact">Контакты</a>
        </nav>
        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-current/25 text-sm md:hidden"
          aria-label="Открыть меню"
          type="button"
        >
          <span aria-hidden="true">≡</span>
        </button>
      </header>

      {HERO_CHAPTERS.map((chapter, index) => (
        <ChapterText
          key={chapter.id}
          ref={(node) => {
            chapterRefs.current[index] = node;
          }}
          chapter={chapter}
        />
      ))}

      <ChapterProgress ref={progressRef} />
      <FinalHeroCTA ref={finalRef} />
    </div>
  );
});

HeroOverlay.displayName = 'HeroOverlay';
