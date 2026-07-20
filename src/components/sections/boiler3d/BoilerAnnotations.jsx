import { boilerChapters, getActiveBoilerChapter } from './boilerSceneConfig';

const getChapterIndex = (chapterId) => (
  boilerChapters.findIndex((chapter) => chapter.id === chapterId)
);

const getSegmentProgress = (progress, range) => {
  const [start, end] = range;
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return (progress - start) / (end - start);
};

export const BoilerAnnotations = ({ progress = 0, reducedMotion = false }) => {
  const currentProgress = reducedMotion ? 1 : progress;
  const active = getActiveBoilerChapter(currentProgress);
  const activeIndex = Math.max(0, getChapterIndex(active.id));

  if (reducedMotion) {
    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-8 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-3 md:grid-cols-5">
          {boilerChapters.map((chapter, index) => (
            <article key={chapter.id} className="rounded-md border border-white/10 bg-black/42 p-4 text-[#F3EEE7] backdrop-blur-md">
              <p className="font-mono text-[11px] text-[#D68A43]">
                {String(index + 1).padStart(2, '0')} / 05
              </p>
              <p className="mt-2 text-xs font-semibold uppercase text-[#F3EEE7]/78">
                {chapter.eyebrow}
              </p>
              <p className="mt-3 text-sm leading-6 text-[#F3EEE7]/68">{chapter.title}</p>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <aside className="pointer-events-none absolute inset-x-5 bottom-7 z-20 max-w-[380px] text-[#F3EEE7] md:bottom-12 md:left-8 md:right-auto">
      <div className="border-l border-white/14 bg-black/24 py-1 pl-5 backdrop-blur-[2px]">
        <div className="flex items-center justify-between gap-5">
          <p className="font-mono text-[11px] uppercase text-[#D68A43]">
            {String(activeIndex + 1).padStart(2, '0')} / 05
          </p>
          <p className="text-[10px] uppercase text-white/34">thermal route</p>
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-tight text-[#F3EEE7] md:text-xl">
          {active.eyebrow}
        </h3>
        <p className="mt-3 text-sm leading-6 text-[#F3EEE7]/62">
          {active.title}
        </p>

        <div className="mt-5 grid gap-2">
          {boilerChapters.map((chapter, index) => {
            const isPast = index < activeIndex;
            const isActive = index === activeIndex;
            const fill = isPast ? 100 : getSegmentProgress(currentProgress, chapter.range) * 100;

            return (
              <div key={chapter.id} className="grid grid-cols-[36px_1fr] items-center gap-3">
                <span className={`font-mono text-[10px] ${isActive ? 'text-[#D68A43]' : 'text-white/34'}`}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="h-px overflow-hidden bg-white/12">
                  <span
                    className={`block h-full ${isActive || isPast ? 'bg-[#D68A43]' : 'bg-white/16'}`}
                    style={{ width: `${fill}%` }}
                  />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default BoilerAnnotations;
