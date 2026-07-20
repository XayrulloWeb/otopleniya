import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const steps = [
  ['01', 'Аудит объекта'],
  ['02', 'Теплотехнический расчёт'],
  ['03', 'Проектирование'],
  ['04', 'Монтаж'],
  ['05', 'Пуск и балансировка'],
  ['06', 'Сервис'],
];

export const ProcessTimeline = () => {
  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    const section = sectionRef.current;
    const line = lineRef.current;

    if (!section || !line) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(line, { scaleX: 1, scaleY: 1 });
      gsap.set(itemRefs.current, { opacity: 1, y: 0 });
      return undefined;
    }

    gsap.set(line, { scaleX: 0, scaleY: 0, transformOrigin: '0% 50%' });
    gsap.set(itemRefs.current, { opacity: 0.3, y: 18 });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 72%',
        end: 'bottom 62%',
        scrub: true,
      },
    });

    timeline
      .to(line, { scaleX: 1, scaleY: 1, ease: 'none' }, 0)
      .to(itemRefs.current, { opacity: 1, y: 0, stagger: 0.08, ease: 'none' }, 0.08);

    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
    };
  }, []);

  return (
    <section ref={sectionRef} className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl border-y border-[#17191B]/12 py-16">
        <div className="mb-14 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <p className="hero-label text-[#A96D2E]">Система без случайностей</p>
          <h2 className="max-w-4xl text-4xl font-medium leading-tight tracking-[-0.025em] md:text-6xl">
            Каждый этап связан с расчётом, а не с догадками на монтаже
          </h2>
        </div>

        <div className="relative">
          <div className="absolute left-4 top-0 h-full w-px bg-[#17191B]/12 md:left-0 md:top-9 md:h-px md:w-full" aria-hidden="true" />
          <div
            ref={lineRef}
            className="absolute left-4 top-0 h-full w-px bg-[#B76E3C] md:left-0 md:top-9 md:h-px md:w-full"
            aria-hidden="true"
          />

          <div className="grid gap-8 md:grid-cols-6 md:gap-5">
            {steps.map(([number, title], index) => (
              <article
                key={number}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                className="relative pl-12 md:pl-0 md:pt-16"
              >
                <span className="absolute left-[11px] top-1 h-3 w-3 rounded-full bg-[#B76E3C] ring-8 ring-[#F6F1E9] md:left-0 md:top-[31px]" />
                <p className="text-sm font-semibold text-[#A96D2E]">{number}</p>
                <h3 className="mt-3 text-lg font-semibold leading-tight">{title}</h3>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
