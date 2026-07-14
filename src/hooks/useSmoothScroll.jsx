import React, { createContext, useContext, useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SmoothScrollContext = createContext(null);

export const useSmoothScroll = () => useContext(SmoothScrollContext);

const isDebugMode = () =>
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('debug') === '1';

export const SmoothScrollProvider = ({ children }) => {
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    if (isDebugMode()) console.count('Lenis init');

    const lenisInstance = new Lenis({
      smoothWheel: true,
      duration: 1.1,
    });

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(lenisInstance);

    const updateScrollTrigger = () => {
      ScrollTrigger.update();
    };

    const tick = (time) => {
      lenisInstance.raf(time * 1000);
    };

    lenisInstance.on('scroll', updateScrollTrigger);
    gsap.ticker.add(tick);
    
    // Disable lag smoothing globally for GSAP to prevent jumps during heavy canvas rendering
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (isDebugMode()) console.count('Lenis destroy');
      lenisInstance.off('scroll', updateScrollTrigger);
      gsap.ticker.remove(tick);
      lenisInstance.destroy();
      // Not reverting lagSmoothing(0) as it is intended to be global for this project
    };
  }, []);

  return (
    <SmoothScrollContext.Provider value={lenis}>
      {children}
    </SmoothScrollContext.Provider>
  );
};
