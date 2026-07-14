import { forwardRef } from 'react';
import { FINAL_CTA } from '../../config/heroNarrative';

export const FinalHeroCTA = forwardRef((props, ref) => {
  return (
    <section
      ref={ref}
      className="hero-final pointer-events-none absolute bottom-[11vh] left-5 right-5 z-30 mx-auto max-w-4xl text-center text-[#17191B] opacity-0 md:bottom-[13vh]"
      aria-label="Финальный призыв"
    >
      <p className="hero-label mb-4 text-[#A96D2E]">Расчёт системы</p>
      <h2 className="mx-auto max-w-3xl text-[clamp(2.5rem,5.4vw,5.9rem)] font-medium leading-[0.98]">
        {FINAL_CTA.title}
      </h2>
      <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-[#34302B] md:text-lg">
        {FINAL_CTA.description}
      </p>
      <div className="pointer-events-auto mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <a
          href="#contact"
          aria-label="Рассчитать систему отопления"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#17191B] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#2A2D30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A96D2E]"
        >
          Рассчитать систему
        </a>
        <a
          href="#solutions"
          aria-label="Посмотреть решения по отоплению"
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#17191B]/25 px-7 text-sm font-semibold text-[#17191B] transition-colors hover:bg-[#17191B]/7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A96D2E]"
        >
          Посмотреть решения
        </a>
      </div>
    </section>
  );
});

FinalHeroCTA.displayName = 'FinalHeroCTA';
