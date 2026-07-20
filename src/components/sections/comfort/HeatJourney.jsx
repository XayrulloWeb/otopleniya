import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const journeySteps = [
  {
    number: '01',
    label: 'Источник',
    title: 'Котельная формирует ровную мощность',
    text: 'Источник тепла подбирается под теплопотери дома, режим проживания и будущую нагрузку.',
  },
  {
    number: '02',
    label: 'Распределение',
    title: 'Коллектор направляет тепло по контурам',
    text: 'Каждая зона получает свой расход и температуру, а система остаётся управляемой.',
  },
  {
    number: '03',
    label: 'Поверхность',
    title: 'Тёплый пол отдаёт энергию равномерно',
    text: 'Контуры укладываются с правильным шагом, чтобы не было холодных полос и перегрева.',
  },
  {
    number: '04',
    label: 'Контроль',
    title: 'Автоматика удерживает сценарий',
    text: 'Датчики и сервоприводы поддерживают температуру без ручной регулировки.',
  },
  {
    number: '05',
    label: 'Комфорт',
    title: 'Система становится незаметной',
    text: 'Остаётся тишина, стабильное тепло и пространство, где инженерия работает в фоне.',
  },
];

const hotspots = {
  boiler: {
    label: 'Котельная',
    title: 'Котельная',
    text: 'Источник тепла подбирается под теплопотери дома и работает в связке с насосными группами и автоматикой.',
    buttonClass: 'left-[19%] top-[66%]',
    tooltipClass: 'left-4 top-[calc(66%+28px)] md:left-[8%]',
  },
  collector: {
    label: 'Коллектор',
    title: 'Коллекторная группа',
    text: 'Распределяет тепло по независимым контурам и помогает балансировать систему по зонам.',
    buttonClass: 'left-[49%] top-[64%]',
    tooltipClass: 'left-1/2 top-[calc(64%+28px)] -translate-x-1/2',
  },
  automation: {
    label: 'Автоматика',
    title: 'Автоматика',
    text: 'Датчики и приводы поддерживают сценарии отопления без ручной регулировки в каждой комнате.',
    buttonClass: 'left-[73%] top-[57%]',
    tooltipClass: 'right-4 top-[calc(57%+28px)] md:right-[8%]',
  },
};

export const HeatJourney = () => {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const diagramRef = useRef(null);
  const pathRef = useRef(null);
  const markerRef = useRef(null);
  const roomGlowRef = useRef(null);
  const stepRefs = useRef([]);
  const [activeHotspot, setActiveHotspot] = useState(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const path = pathRef.current;
    const marker = markerRef.current;
    const roomGlow = roomGlowRef.current;

    if (!section || !sticky || !path || !marker || !roomGlow) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const usePinnedScene = window.innerWidth >= 768;
    const totalLength = path.getTotalLength();
    const progressState = { value: prefersReducedMotion ? 1 : 0 };

    const updateScene = (progress) => {
      path.style.strokeDashoffset = String(1 - progress);

      const point = path.getPointAtLength(progress * totalLength);
      marker.setAttribute('cx', point.x);
      marker.setAttribute('cy', point.y);

      gsap.set(roomGlow, {
        opacity: Math.max(0, (progress - 0.72) / 0.28),
        scale: 0.92 + progress * 0.14,
        transformOrigin: '50% 50%',
      });

      const activeIndex = Math.min(
        journeySteps.length - 1,
        Math.floor(progress * journeySteps.length),
      );

      stepRefs.current.forEach((node, index) => {
        if (!node) return;
        const isActive = index === activeIndex;
        gsap.set(node, {
          opacity: isActive ? 1 : 0.32,
          y: isActive ? 0 : 8,
        });
      });
    };

    updateScene(progressState.value);

    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.to(progressState, {
        value: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          pin: usePinnedScene ? sticky : false,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          scrub: true,
          onUpdate: () => updateScene(progressState.value),
        },
      });
    }, section);

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (!activeHotspot) return undefined;

    const handlePointerDown = (event) => {
      if (!diagramRef.current?.contains(event.target)) {
        setActiveHotspot(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setActiveHotspot(null);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeHotspot]);

  const toggleHotspot = (key) => {
    setActiveHotspot((current) => (current === key ? null : key));
  };

  return (
    <section ref={sectionRef} className="relative py-12 md:min-h-[250vh] md:py-0 motion-reduce:md:min-h-0">
      <div ref={stickyRef} className="md:flex md:h-screen md:items-center md:px-8">
        <div className="mx-auto grid w-full max-w-[1520px] gap-7 px-5 md:px-0 lg:grid-cols-[0.52fr_1.48fr] lg:items-center">
          <div className="lg:max-h-[78vh]">
            <p className="hero-label mb-5 text-[#A96D2E]">Как движется тепло</p>
            <div className="space-y-2 md:space-y-2.5">
              {journeySteps.map((step, index) => (
                <article
                  key={step.number}
                  ref={(node) => {
                    stepRefs.current[index] = node;
                  }}
                  className="border-l border-[#A96D2E]/24 py-1 pl-4 opacity-30 md:pl-5"
                >
                  <div className="mb-1.5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A96D2E]">
                    <span>{step.number}</span>
                    <span>{step.label}</span>
                  </div>
                  <h3 className="max-w-xl text-lg font-semibold leading-tight tracking-[-0.01em] md:text-2xl xl:text-[1.7rem]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-lg text-xs leading-5 text-[#5D554D] md:text-sm md:leading-6">
                    {step.text}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div ref={diagramRef} className="relative h-[540px] rounded-lg border border-[#17191B]/10 bg-[#FBF7EF]/72 p-3 shadow-[0_24px_70px_rgba(23,25,27,0.08)] md:h-[min(84vh,800px)] md:p-6 xl:p-8">
            <svg
              viewBox="0 0 760 520"
              role="img"
              aria-label="Схема движения тепла от котельной к помещениям"
              className="h-full w-full"
            >
              <defs>
                <radialGradient id="roomGlow" cx="50%" cy="50%" r="58%">
                  <stop offset="0%" stopColor="#F3C27A" stopOpacity="0.55" />
                  <stop offset="58%" stopColor="#E9B56F" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#E9B56F" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect x="95" y="70" width="570" height="360" rx="10" fill="none" stroke="#312A24" strokeOpacity="0.18" strokeWidth="2" />
              <path d="M95 165H665M95 260H665M285 70V430M475 70V430" fill="none" stroke="#312A24" strokeOpacity="0.12" strokeWidth="2" />
              <path d="M95 70L380 24L665 70" fill="none" stroke="#312A24" strokeOpacity="0.18" strokeWidth="2" />

              <g aria-hidden="true">
                <circle cx="165" cy="348" r="45" fill="#F1E9DD" stroke="#312A24" strokeOpacity="0.22" strokeWidth="2" />
                <rect x="133" y="318" width="64" height="64" rx="8" fill="#F8F1E7" stroke="#A96D2E" strokeOpacity="0.42" />
                <path d="M148 338H182M148 352H182M148 366H172" stroke="#A96D2E" strokeWidth="3" strokeLinecap="round" />
                <text x="115" y="418" fill="#6B6257" fontSize="13" fontWeight="600">Котельная</text>
              </g>

              <g aria-hidden="true">
                <rect x="332" y="314" width="96" height="72" rx="12" fill="#F8F1E7" stroke="#312A24" strokeOpacity="0.2" />
                <path d="M350 336H410M350 354H410M350 372H392" stroke="#A96D2E" strokeOpacity="0.72" strokeWidth="3" strokeLinecap="round" />
                <text x="336" y="418" fill="#6B6257" fontSize="13" fontWeight="600">Коллектор</text>
              </g>

              <g aria-hidden="true">
                <rect x="520" y="290" width="110" height="92" rx="16" fill="#F8F1E7" stroke="#312A24" strokeOpacity="0.18" />
                <path d="M540 324C560 300 594 300 612 324C594 348 560 348 540 324Z" fill="none" stroke="#A96D2E" strokeOpacity="0.7" strokeWidth="3" />
                <circle cx="576" cy="324" r="8" fill="#A96D2E" opacity="0.72" />
                <text x="526" y="418" fill="#6B6257" fontSize="13" fontWeight="600">Автоматика</text>
              </g>

              <g aria-hidden="true">
                <path d="M535 120C575 92 625 118 625 158C625 198 575 222 535 194C500 168 502 144 535 120Z" fill="#F8F1E7" stroke="#312A24" strokeOpacity="0.16" />
                <path d="M528 166H626M544 146H610M552 186H602" stroke="#A96D2E" strokeOpacity="0.42" strokeWidth="3" strokeLinecap="round" />
                <text x="524" y="244" fill="#6B6257" fontSize="13" fontWeight="600">Комната</text>
              </g>

              <g aria-hidden="true">
                <path
                  d="M330 142C360 118 405 118 435 142C465 166 465 205 435 229C405 253 360 253 330 229C300 205 300 166 330 142Z"
                  fill="none"
                  stroke="#312A24"
                  strokeOpacity="0.14"
                  strokeWidth="2"
                />
                <path d="M318 184H448M336 162H430M342 206H424" stroke="#A96D2E" strokeOpacity="0.34" strokeWidth="3" strokeLinecap="round" />
                <text x="322" y="265" fill="#6B6257" fontSize="13" fontWeight="600">Тёплый пол</text>
              </g>

              <circle
                ref={roomGlowRef}
                cx="575"
                cy="158"
                r="118"
                fill="url(#roomGlow)"
                opacity="0"
                className="will-change-transform"
              />

              <path
                d="M165 348C220 348 255 348 332 348C382 348 394 305 378 252C366 213 350 198 382 184C426 164 488 184 520 210C548 232 566 270 576 324C590 260 616 212 590 170"
                fill="none"
                stroke="#5A4A3A"
                strokeOpacity="0.16"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                ref={pathRef}
                className="heat-path"
                d="M165 348C220 348 255 348 332 348C382 348 394 305 378 252C366 213 350 198 382 184C426 164 488 184 520 210C548 232 566 270 576 324C590 260 616 212 590 170"
                pathLength="1"
                fill="none"
                stroke="#B76E3C"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                style={{ filter: 'drop-shadow(0 0 8px rgba(183,110,60,0.28))' }}
              />
              <circle ref={markerRef} cx="165" cy="348" r="9" fill="#C77B43" stroke="#FFF3E4" strokeWidth="4" />
            </svg>

            {Object.entries(hotspots).map(([key, hotspot]) => (
              <button
                key={key}
                type="button"
                className={`absolute z-20 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B76E3C] ${hotspot.buttonClass}`}
                aria-label={`Подробнее: ${hotspot.label}`}
                aria-expanded={activeHotspot === key}
                onMouseEnter={() => setActiveHotspot(key)}
                onFocus={() => setActiveHotspot(key)}
                onClick={() => toggleHotspot(key)}
              >
                <span className="absolute inset-2.5 rounded-full bg-[#B76E3C] shadow-[0_0_18px_rgba(183,110,60,0.32)]" />
                <span className="hotspot-pulse absolute inset-0 rounded-full border border-[#B76E3C]/45" />
              </button>
            ))}

            {activeHotspot && (
              <div
                role="tooltip"
                className={`absolute z-30 w-[min(16rem,calc(100vw-2rem))] rounded-2xl border border-[#6F5845]/15 bg-[#FBF7F0]/95 p-4 text-sm text-[#241F1A] shadow-[0_20px_60px_rgba(62,45,31,0.12)] backdrop-blur-md ${hotspots[activeHotspot].tooltipClass}`}
              >
                <strong>{hotspots[activeHotspot].title}</strong>
                <p className="mt-2 leading-6 text-[#241F1A]/60">
                  {hotspots[activeHotspot].text}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
