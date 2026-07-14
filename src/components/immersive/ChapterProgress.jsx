import { forwardRef, useImperativeHandle, useRef } from 'react';
import gsap from 'gsap';
import { HERO_CHAPTERS } from '../../config/heroNarrative';

export const ChapterProgress = forwardRef((props, ref) => {
  const itemRefs = useRef([]);
  const fillRefs = useRef([]);
  const mobileFillRefs = useRef([]);

  useImperativeHandle(ref, () => ({
    update(activeIndex, chapterProgress) {
      itemRefs.current.forEach((item, index) => {
        if (!item) return;
        const active = index === activeIndex;

        gsap.set(item, {
          opacity: active ? 1 : 0.32,
          scale: active ? 1.04 : 1,
        });
      });

      fillRefs.current.forEach((fill, index) => {
        if (!fill) return;
        const scale = index < activeIndex ? 1 : index === activeIndex ? chapterProgress : 0;
        gsap.set(fill, { scaleY: scale });
      });

      mobileFillRefs.current.forEach((fill, index) => {
        if (!fill) return;
        const scale = index < activeIndex ? 1 : index === activeIndex ? chapterProgress : 0;
        gsap.set(fill, { scaleX: scale });
      });
    },
  }));

  return (
    <>
      <nav
        className="pointer-events-none absolute right-8 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-4 text-white md:flex"
        aria-label="Этапы пути тепла"
      >
        {HERO_CHAPTERS.map((chapter, index) => (
          <div
            key={chapter.id}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            className="group grid grid-cols-[2.5rem_2px] items-center gap-3 transition-none"
          >
            <span className="font-mono text-xs">{chapter.number}</span>
            <span className="relative h-14 w-px overflow-hidden bg-white/20">
              <span
                ref={(node) => {
                  fillRefs.current[index] = node;
                }}
                className="absolute inset-x-0 top-0 h-full origin-top bg-[#E8A75B]"
              />
            </span>
            <span className="pointer-events-none absolute right-12 rounded bg-black/45 px-2 py-1 text-[11px] text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
              {chapter.label}
            </span>
          </div>
        ))}
      </nav>

      <div
        className="pointer-events-none absolute bottom-7 left-5 right-5 z-30 grid grid-cols-4 gap-2 md:hidden"
        aria-hidden="true"
      >
        {HERO_CHAPTERS.map((chapter, index) => (
          <span key={chapter.id} className="h-px overflow-hidden bg-white/25">
            <span
              ref={(node) => {
                mobileFillRefs.current[index] = node;
              }}
              className="block h-full origin-left bg-[#E8A75B]"
            />
          </span>
        ))}
      </div>
    </>
  );
});

ChapterProgress.displayName = 'ChapterProgress';
