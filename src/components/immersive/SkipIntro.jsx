import { useSmoothScroll } from '../../hooks/useSmoothScroll';

export const SkipIntro = () => {
  const lenis = useSmoothScroll();

  const handleSkip = () => {
    window.dispatchEvent(new CustomEvent('hero:skip'));

    if (lenis) {
      lenis.start();
      lenis.scrollTo('#solutions', {
        duration: 1.2,
        offset: 0,
      });
      return;
    }

    const target = document.querySelector('#solutions');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      onClick={handleSkip}
      className="hero-skip-button pointer-events-auto absolute bottom-4 right-4 z-50 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:bottom-8 md:right-8 md:px-5 md:py-3 md:text-xs"
      aria-label="Пропустить интро"
    >
      Пропустить интро
    </button>
  );
};
