import { useEffect, useRef, useState } from 'react';
import { BoilerCanvas } from './BoilerCanvas';

const STATIC_BOILER_PROGRESS = 0.28;

const systemParts = [
  ['01', 'Источник тепла', 'котел работает в расчетном диапазоне, без лишнего запаса мощности'],
  ['02', 'Обвязка', 'насосы, клапаны и защита держат стабильный расход'],
  ['03', 'Коллектор', 'контуры пола и радиаторов получают независимый режим'],
  ['04', 'Автоматика', 'датчики и приводы поддерживают сценарии по зонам'],
];

export const Boiler3DSection = () => {
  const sceneRef = useRef(null);
  const progressRef = useRef(STATIC_BOILER_PROGRESS);
  const invalidateRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isSceneVisible, setIsSceneVisible] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);

    update();
    media.addEventListener('change', update);

    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsSceneVisible(entry.isIntersecting),
      {
        rootMargin: '240px 0px',
        threshold: 0.01,
      },
    );

    observer.observe(scene);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isSceneVisible) {
      invalidateRef.current?.();
    }
  }, [isSceneVisible]);

  return (
    <section
      id="boiler-inside"
      className="relative overflow-hidden bg-[#050505] px-5 py-20 text-[#F3EEE7] md:px-8 md:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-52 bg-[linear-gradient(to_bottom,#F6F1E9_0%,rgba(91,71,55,0.72)_32%,rgba(5,5,5,0)_100%)]"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.76fr_1.24fr] lg:items-center">
        <div>
          <p className="hero-label text-[#B76E3C]">Котельный узел</p>
          <h2 className="mt-6 max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
            Не просто нагреваем воду. Управляем движением тепла.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-8 text-[#F3EEE7]/62 md:text-lg">
            3D-сцена показывает логику узла: источник, обвязка,
            коллектор и автоматика работают как одна управляемая система.
          </p>

          <div className="mt-9 grid gap-3">
            {systemParts.map(([number, title, text]) => (
              <article
                key={number}
                className="grid grid-cols-[42px_1fr] gap-4 border-l border-white/10 bg-white/[0.035] p-4"
              >
                <p className="font-mono text-xs font-semibold text-[#D68A43]">
                  {number}
                </p>
                <div>
                  <h3 className="text-base font-semibold leading-tight text-[#F3EEE7]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#F3EEE7]/54">
                    {text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div
          ref={sceneRef}
          className="relative min-h-[560px] overflow-hidden rounded-lg border border-white/10 bg-[#070707] lg:min-h-[680px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_64%_48%,rgba(214,138,67,0.28),rgba(5,5,5,0)_38%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 bottom-[15%] z-10 h-px bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[15%] right-[12%] z-10 h-24 w-px bg-white/10"
          />
          <div className="absolute inset-0 z-10">
            <BoilerCanvas
              progressRef={progressRef}
              invalidateRef={invalidateRef}
              reducedMotion={reducedMotion}
              isSceneVisible={isSceneVisible}
            />
          </div>

          <div className="pointer-events-none absolute left-5 top-5 z-20 rounded border border-white/10 bg-black/30 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/38 backdrop-blur-sm">
            расчетный узел / thermal node
          </div>
          <div className="pointer-events-none absolute bottom-5 right-5 z-20 rounded border border-white/10 bg-black/30 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/38 backdrop-blur-sm">
            модель можно вращать
          </div>
        </div>
      </div>
    </section>
  );
};

export default Boiler3DSection;
