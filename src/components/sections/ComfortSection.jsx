import { Boiler3DGate } from './boiler3d/Boiler3DGate';
import { ComfortCTA } from './comfort/ComfortCTA';
import { HeatJourney } from './comfort/HeatJourney';
import { ProcessTimeline } from './comfort/ProcessTimeline';
import { SolutionsGrid } from './comfort/SolutionsGrid';
import { SystemStory } from './comfort/SystemStory';

const introFacts = [
  'Проектирование',
  'Монтаж',
  'Автоматика',
  'Сервис',
];

export const ComfortSection = () => {
  return (
    <section
      id="solutions"
      className="relative isolate bg-[#F6F1E9] text-[#17191B]"
    >
      <span
        id="test-content"
        className="absolute left-0 top-0 h-px w-px overflow-hidden"
        aria-hidden="true"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.025] mix-blend-multiply"
        style={{
          backgroundImage: 'url("/textures/paper-noise.webp")',
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 180px',
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-48 bg-gradient-to-b from-[#D8D0C3] via-[#EEE8DE] to-[#F6F1E9]"
      />

      <div className="relative z-10">
        <div className="mx-auto flex min-h-[105vh] max-w-7xl flex-col justify-center px-5 pb-20 pt-28 md:px-8 md:pb-28 md:pt-36">
          <div className="grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
            <div>
              <p className="hero-label mb-6 text-[#A96D2E]">Живой контур тепла</p>
              <h2 className="max-w-5xl text-5xl font-medium leading-[0.98] md:text-7xl lg:text-8xl">
                Тепло начинается не с оборудования.
                <span className="block text-[#A96D2E]">
                  Оно начинается с точного расчёта.
                </span>
              </h2>
            </div>

            <div className="max-w-xl lg:justify-self-end">
              <p className="text-lg leading-8 text-[#4F4942] md:text-xl md:leading-9">
                Проектируем систему как единый организм: от источника тепла до
                температуры каждого помещения. Дальше схема покажет, как энергия
                проходит через котельную, коллектор, тёплый пол, автоматику и
                превращается в стабильный комфорт.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#contact"
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#17191B] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#2A2D30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A96D2E]"
                >
                  Рассчитать систему
                </a>
                <a
                  href="tel:+998000000000"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#17191B]/18 px-7 text-sm font-semibold text-[#17191B] transition-colors hover:border-[#A96D2E]/60 hover:text-[#A96D2E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A96D2E]"
                >
                  Связаться с инженером
                </a>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-5 gap-y-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#6B6257]">
                {introFacts.map((fact) => (
                  <span key={fact} className="border-l border-[#A96D2E]/45 pl-3">
                    {fact}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <SystemStory />
        <HeatJourney />
        <Boiler3DGate />
        <SolutionsGrid />
        <ProcessTimeline />
        <ComfortCTA />
      </div>
    </section>
  );
};
