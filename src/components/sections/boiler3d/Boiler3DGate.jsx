import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const Boiler3DSection = lazy(() => import('./Boiler3DSection'));

const BoilerSectionLoader = () => (
  <section className="flex min-h-screen items-center justify-center bg-[#050505] px-5 text-[#F3EEE7]">
    <div className="text-center">
      <p className="hero-label text-[#B76E3C]">Тепло изнутри</p>
      <p className="mt-5 text-lg text-[#F3EEE7]/60">
        Подготавливаем инженерную модель
      </p>
    </div>
  </section>
);

const BoilerSectionPreview = () => (
  <section className="relative min-h-screen overflow-hidden bg-[#050505] px-5 py-20 text-[#F3EEE7] md:px-8">
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 h-[42vh] bg-[linear-gradient(to_bottom,#F6F1E9_0%,#D8C7B4_12%,#5B4737_28%,#14100D_48%,#050505_65%)]"
    />
    <div className="relative z-10 mx-auto flex min-h-[72vh] max-w-7xl items-end">
      <div>
        <p className="hero-label text-[#B76E3C]">Тепло изнутри</p>
        <h2 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
          Не просто нагреваем воду.
          <span className="block text-[#D68A43]">Управляем движением тепла.</span>
        </h2>
      </div>
    </div>
  </section>
);

export const Boiler3DGate = () => {
  const placeholderRef = useRef(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const element = placeholderRef.current;
    if (!element || shouldMount) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        setShouldMount(true);
        observer.disconnect();
        requestAnimationFrame(() => ScrollTrigger.refresh());
      },
      {
        rootMargin: '800px 0px',
        threshold: 0,
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [shouldMount]);

  return (
    <div ref={placeholderRef} className="relative min-h-screen bg-[#050505]">
      {shouldMount ? (
        <Suspense fallback={<BoilerSectionLoader />}>
          <Boiler3DSection />
        </Suspense>
      ) : (
        <BoilerSectionPreview />
      )}
    </div>
  );
};

export default Boiler3DGate;
