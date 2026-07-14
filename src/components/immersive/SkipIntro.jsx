import { useSmoothScroll } from '../../hooks/useSmoothScroll';

export const SkipIntro = () => {
  const lenis = useSmoothScroll();

  const handleSkip = () => {
    if (lenis) {
      lenis.start();
      lenis.scrollTo('#test-content', {
        duration: 1.2,
        offset: 0,
      });
      return;
    }

    const target = document.querySelector('#test-content');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      onClick={handleSkip}
      className="hero-skip-button pointer-events-auto absolute bottom-8 right-8 z-50 hidden rounded-full border border-white/30 bg-white/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:inline-flex"
      aria-label="Пропустить интро"
    >
      Пропустить интро
    </button>
  );
};
