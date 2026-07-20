import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const solutions = [
  {
    number: '01',
    title: 'Котельные',
    text: 'Подбираем источник тепла, насосные группы и автоматику так, чтобы система не работала на пределе.',
    metric: 'до 30% меньше лишней мощности',
    className: 'lg:col-span-2',
    diagram: 'boiler',
  },
  {
    number: '02',
    title: 'Автоматика',
    text: 'Датчики, сервоприводы и сценарии зонального контроля без ручного перегрева помещений.',
    metric: 'сценарии по зонам',
    className: '',
    diagram: 'automation',
  },
  {
    number: '03',
    title: 'Тёплый пол',
    text: 'Контуры, шаг укладки и балансировка проектируются под каждую комнату отдельно.',
    metric: 'равномерная поверхность',
    className: '',
    diagram: 'floor',
  },
  {
    number: '04',
    title: 'Радиаторное отопление',
    text: 'Подбор приборов под температуру подачи, дизайн помещения и независимое управление зонами.',
    metric: 'до 12 зон управления',
    className: 'lg:col-span-2',
    diagram: 'radiator',
  },
];

const SolutionDiagram = ({ type, refCallback }) => {
  const common = 'absolute -right-6 -top-8 h-44 w-56 opacity-55';

  if (type === 'automation') {
    return (
      <svg ref={refCallback} aria-hidden="true" viewBox="0 0 220 170" className={common}>
        <rect x="66" y="34" width="88" height="78" rx="18" fill="none" stroke="#A96D2E" strokeOpacity="0.38" strokeWidth="2" />
        <path d="M82 78C98 57 124 57 140 78C124 99 98 99 82 78Z" fill="none" stroke="#A96D2E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="111" cy="78" r="8" fill="#A96D2E" opacity="0.55" />
        <path d="M36 132H184" stroke="#A96D2E" strokeOpacity="0.2" strokeWidth="2" />
      </svg>
    );
  }

  if (type === 'floor') {
    return (
      <svg ref={refCallback} aria-hidden="true" viewBox="0 0 220 170" className={common}>
        <path d="M34 118C58 88 88 88 110 118C132 148 164 148 188 118" fill="none" stroke="#A96D2E" strokeOpacity="0.5" strokeWidth="6" strokeLinecap="round" />
        <path d="M34 86C58 56 88 56 110 86C132 116 164 116 188 86" fill="none" stroke="#A96D2E" strokeOpacity="0.28" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 138H190" stroke="#3D332B" strokeOpacity="0.12" strokeWidth="2" />
      </svg>
    );
  }

  if (type === 'radiator') {
    return (
      <svg ref={refCallback} aria-hidden="true" viewBox="0 0 220 170" className={common}>
        <rect x="48" y="52" width="124" height="70" rx="10" fill="none" stroke="#A96D2E" strokeOpacity="0.32" strokeWidth="3" />
        <path d="M72 66V108M94 66V108M116 66V108M138 66V108" stroke="#A96D2E" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" />
        <path d="M34 132H186" stroke="#3D332B" strokeOpacity="0.12" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg ref={refCallback} aria-hidden="true" viewBox="0 0 220 170" className={common}>
      <circle cx="72" cy="84" r="42" fill="none" stroke="#A96D2E" strokeOpacity="0.26" strokeWidth="2" />
      <rect x="48" y="60" width="48" height="48" rx="8" fill="none" stroke="#A96D2E" strokeOpacity="0.5" strokeWidth="3" />
      <path d="M62 76H88M62 88H88M62 100H80M104 84H184" stroke="#A96D2E" strokeWidth="5" strokeLinecap="round" />
      <circle cx="184" cy="84" r="6" fill="#A96D2E" opacity="0.65" />
    </svg>
  );
};

export const SolutionsGrid = () => {
  const sectionRef = useRef(null);
  const diagramRefs = useRef([]);
  const [area, setArea] = useState(180);

  const heatPowerMin = Math.round(area * 0.07);
  const heatPowerMax = Math.round(area * 0.11);
  const pipeMin = Math.round(area * 4.5);
  const pipeMax = Math.round(area * 6.5);
  const installationMin = Math.max(3, Math.ceil(area / 60));
  const installationMax = Math.max(5, Math.ceil(area / 35));

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const ctx = gsap.context(() => {
          diagramRefs.current.forEach((diagram) => {
            if (!diagram) return;

            gsap.fromTo(
              diagram,
              { yPercent: -4 },
              {
                yPercent: 4,
                ease: 'none',
                scrollTrigger: {
                  trigger: diagram.closest('[data-solution-card]'),
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              },
            );
          });
        }, sectionRef);

        return () => ctx.revert();
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <p className="hero-label text-[#A96D2E]">Инженерные решения</p>
          <h2 className="max-w-4xl text-4xl font-medium leading-tight tracking-[-0.025em] md:text-6xl">
            Не отдельные товары, а связанная система для дома
          </h2>
        </div>

        <div className="grid auto-rows-[minmax(270px,auto)] gap-5 lg:grid-cols-3">
          {solutions.map((item, index) => (
            <article
              key={item.number}
              data-solution-card
              className={`group relative overflow-hidden rounded-lg border border-[#17191B]/10 bg-[#FBF7EF] p-6 shadow-[0_18px_55px_rgba(23,25,27,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#A96D2E]/40 ${item.className}`}
            >
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <div className="mb-8 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-[#A96D2E]">
                    <span>{item.number}</span>
                    <span className="h-px w-14 bg-[#A96D2E]/45 transition-all duration-300 group-hover:w-24" />
                  </div>
                  <h3 className="text-3xl font-semibold tracking-[-0.02em] md:text-4xl">{item.title}</h3>
                  <p className="mt-5 max-w-xl text-sm leading-7 text-[#5D554D] md:text-base">
                    {item.text}
                  </p>
                </div>
                <div className="mt-10 inline-flex w-fit rounded-full border border-[#A96D2E]/28 bg-[#F6F1E9] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#7A4B2F]">
                  {item.metric}
                </div>
              </div>

              <SolutionDiagram
                type={item.diagram}
                refCallback={(node) => {
                  diagramRefs.current[index] = node;
                }}
              />
            </article>
          ))}

          <article
            data-solution-card
            className="relative overflow-hidden rounded-lg border border-[#17191B]/10 bg-[#FFF9EF] p-6 shadow-[0_18px_55px_rgba(23,25,27,0.06)] lg:col-span-3"
          >
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="hero-label text-[#A96D2E]">Предварительная оценка</p>
                <h3 className="mt-5 max-w-2xl text-3xl font-semibold tracking-[-0.02em] md:text-5xl">
                  Предварительная оценка системы
                </h3>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#5D554D] md:text-base">
                  Ориентировочные значения. Точный расчёт зависит от утепления,
                  остекления, высоты потолков и климата.
                </p>
              </div>

              <div className="rounded-lg border border-[#17191B]/10 bg-[#F6F1E9] p-5">
                <div className="flex items-end justify-between gap-4">
                  <label htmlFor="area-range" className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A96D2E]">
                    Площадь дома
                  </label>
                  <span className="text-3xl font-semibold tracking-[-0.02em]">{area} м²</span>
                </div>

                <input
                  id="area-range"
                  type="range"
                  min="80"
                  max="350"
                  step="10"
                  value={area}
                  onChange={(event) => setArea(Number(event.target.value))}
                  aria-label="Площадь дома"
                  className="mt-6 w-full accent-[#B76E3C]"
                />

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-[#17191B]/10 bg-[#FBF7EF] p-4">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#6B6257]">Мощность</p>
                    <p className="mt-2 text-xl font-semibold">{heatPowerMin}-{heatPowerMax} кВт</p>
                  </div>
                  <div className="rounded-lg border border-[#17191B]/10 bg-[#FBF7EF] p-4">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#6B6257]">Тёплый пол</p>
                    <p className="mt-2 text-xl font-semibold">{pipeMin}-{pipeMax} м</p>
                  </div>
                  <div className="rounded-lg border border-[#17191B]/10 bg-[#FBF7EF] p-4">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#6B6257]">Монтаж</p>
                    <p className="mt-2 text-xl font-semibold">{installationMin}-{installationMax} дней</p>
                  </div>
                </div>

                <p className="mt-5 text-xs leading-5 text-[#5D554D]">
                  Не является коммерческим предложением или теплотехническим расчётом.
                  Цена не рассчитывается до согласования тарифов, валюты, материалов и
                  реальных формул компании.
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
