import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GUIDED_SCROLL_CONFIG, SEQUENCE_CONFIG } from '../../config/sequence';
import { useImageSequence } from '../../hooks/useImageSequence';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';
import { SequenceCanvas } from './SequenceCanvas';
import { DebugOverlay } from './DebugOverlay';
import { SkipIntro } from './SkipIntro';
import { SequenceLoader } from './SequenceLoader';
import { HeroOverlay } from './HeroOverlay';

const getStepPoints = (frameCount) =>
  GUIDED_SCROLL_CONFIG.frames.map((frame) => (frame - 1) / (frameCount - 1 || 1));

const shouldUseGuidedSteps = () => {
  if (typeof window === 'undefined') return false;
  if (window.innerWidth < 768) return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const getScrollForProgress = (trigger, progress) =>
  trigger.start + (trigger.end - trigger.start) * progress;

const getNearestStep = (frame) => {
  let nearestIndex = 0;
  let nearestDistance = Infinity;

  GUIDED_SCROLL_CONFIG.frames.forEach((stepFrame, index) => {
    const distance = Math.abs(stepFrame - frame);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
};

export const HeroSequence = () => {
  const containerRef = useRef(null);
  const canvasShellRef = useRef(null);
  const canvasRef    = useRef(null);
  const overlayRef   = useRef(null);
  const debugRef     = useRef(null);
  const lastFrameRef = useRef(-1);
  const prevProgressRef = useRef(0);
  const lenisRef = useRef(null);
  const triggerRef = useRef(null);
  const isStepTransitioningRef = useRef(false);
  const stepTimeoutRef = useRef(null);
  const failSafeTimerRef = useRef(null);
  const transitionIdRef = useRef(0);
  const currentStepRef = useRef(-1);
  const targetStepRef = useRef(-1);
  const wheelAccumulatorRef = useRef(0);
  const lastWheelDirectionRef = useRef(0);
  const guidedEnabledRef = useRef(true);
  const skipBypassedRef = useRef(false);

  const lenis = useSmoothScroll();
  const cfg   = SEQUENCE_CONFIG;

  const {
    requestFrame,
    setRenderedFrame,
    setPendingRenderFrame,
    getFrameSource,
    findNearestCached,
    setOnFrameReady,
    getStats,
    readyCount,
    isReady,
    readyThreshold,
  } = useImageSequence();

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  /* ---- Always keep Lenis running (crisis patch: no blocking) ---- */
  useEffect(() => {
    if (!lenis) return;

    lenis.start();

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      lenis.resize?.();
    });

    return () => cancelAnimationFrame(rafId);
  }, [lenis, isReady]);

  /* ---- Safe onFrameReady callback ---- */
  const handleFrameReady = useCallback((frameNumber) => {
    if (!canvasRef.current) return;
    const requested = canvasRef.current.getRequestedFrame();
    if (frameNumber === requested) {
      canvasRef.current.redraw();
    }
  }, []);

  useEffect(() => {
    setOnFrameReady(handleFrameReady);
    return () => {
      setOnFrameReady(null);
    };
  }, [setOnFrameReady, handleFrameReady]);

  /* ---- ScrollTrigger setup ---- */
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.requestFrame(1);
    }
    if (overlayRef.current) {
      overlayRef.current.update({
        frame: 1,
        progress: 0,
        direction: 'idle',
        velocity: 0,
      });
    }

    const ctx = gsap.context(() => {
      const heroTrigger = ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: '+=500%',
        pin: true,
        scrub: 0.85,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnterBack: () => {
          const currentFrame = canvasRef.current?.getRequestedFrame() ?? 1;
          const closestStep = currentFrame < GUIDED_SCROLL_CONFIG.frames[0]
            ? -1
            : getNearestStep(currentFrame);

          skipBypassedRef.current = false;
          guidedEnabledRef.current = true;
          currentStepRef.current = closestStep;
          targetStepRef.current = closestStep;
        },
        onUpdate: (self) => {
          const totalFrames = cfg.frameCount;
          const progress = self.progress;

          let frame = Math.round(progress * (totalFrames - 1)) + 1;
          if (frame < 1) frame = 1;
          if (frame > totalFrames) frame = totalFrames;

          const direction = progress > prevProgressRef.current
            ? 'forward'
            : progress < prevProgressRef.current
              ? 'backward'
              : 'idle';
          prevProgressRef.current = progress;

          const finishProgress = Math.min(1, Math.max(0, (frame - 211) / 29));

          if (frame !== lastFrameRef.current) {
            if (!isStepTransitioningRef.current) {
              const nearestStep = frame < GUIDED_SCROLL_CONFIG.frames[0]
                ? -1
                : getNearestStep(frame);
              currentStepRef.current = nearestStep;
              targetStepRef.current = nearestStep;
            }

            if (containerRef.current) {
              containerRef.current.style.setProperty(
                '--hero-finish-progress',
                finishProgress.toFixed(3),
              );
              containerRef.current.dataset.finishing =
                finishProgress > 0.72 ? 'true' : 'false';
            }
            requestFrame(frame, direction);
            if (canvasRef.current) {
              canvasRef.current.requestFrame(frame);
            }
            if (overlayRef.current) {
              overlayRef.current.update({
                frame,
                progress,
                direction,
                velocity: self.getVelocity(),
              });
            }
            if (canvasShellRef.current) {
              gsap.set(canvasShellRef.current, {
                scale: 1 + finishProgress * 0.025,
                opacity: 1 - finishProgress * 0.65,
                filter: `contrast(${1 - finishProgress * 0.22}) saturate(${1 - finishProgress * 0.14})`,
              });
            }
            lastFrameRef.current = frame;
          }

          if (debugRef.current) {
            const metrics = canvasRef.current
              ? canvasRef.current.getMetrics()
              : { width: 0, height: 0, dpr: 1 };

            debugRef.current.updateInfo({
              progress,
              requestedFrame: frame,
              renderedFrame: canvasRef.current
                ? canvasRef.current.getRenderedFrame()
                : -1,
              velocity: self.getVelocity(),
              canvasWidth: metrics.width,
              canvasHeight: metrics.height,
              dpr: metrics.dpr,
              stats: getStats(),
              guided: {
                currentStep: currentStepRef.current,
                targetStep: targetStepRef.current,
                currentChapterFrame:
                  GUIDED_SCROLL_CONFIG.frames[currentStepRef.current] ?? 1,
                targetChapterFrame:
                  GUIDED_SCROLL_CONFIG.frames[targetStepRef.current] ?? 1,
                transitioning: isStepTransitioningRef.current,
                wheelAccumulator: wheelAccumulatorRef.current,
                guidedEnabled: guidedEnabledRef.current,
              },
            });
          }
        },
      });

      triggerRef.current = heroTrigger;

      ScrollTrigger.refresh();
    }, containerRef);

    return () => {
      if (stepTimeoutRef.current) {
        clearTimeout(stepTimeoutRef.current);
      }
      if (failSafeTimerRef.current) {
        clearTimeout(failSafeTimerRef.current);
      }
      transitionIdRef.current += 1;
      isStepTransitioningRef.current = false;
      triggerRef.current = null;
      ctx.revert();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!shouldUseGuidedSteps()) return undefined;

    const stepPoints = getStepPoints(cfg.frameCount);
    const lastStepIndex = GUIDED_SCROLL_CONFIG.frames.length - 1;
    const lastStepFrame = GUIDED_SCROLL_CONFIG.frames[lastStepIndex];

    const clearTransitionTimers = () => {
      if (stepTimeoutRef.current) {
        clearTimeout(stepTimeoutRef.current);
        stepTimeoutRef.current = null;
      }
      if (failSafeTimerRef.current) {
        clearTimeout(failSafeTimerRef.current);
        failSafeTimerRef.current = null;
      }
    };

    const finishTransition = (transitionId) => {
      if (transitionId !== transitionIdRef.current) return;

      clearTransitionTimers();
      currentStepRef.current = targetStepRef.current;
      isStepTransitioningRef.current = false;
      wheelAccumulatorRef.current = 0;
      lastWheelDirectionRef.current = 0;
    };

    const lockTransition = () => {
      const transitionId = transitionIdRef.current + 1;
      transitionIdRef.current = transitionId;

      isStepTransitioningRef.current = true;
      clearTransitionTimers();

      failSafeTimerRef.current = setTimeout(
        () => finishTransition(transitionId),
        GUIDED_SCROLL_CONFIG.duration * 1000 + 500,
      );

      return transitionId;
    };

    const completeAfterCooldown = (transitionId) => {
      if (transitionId !== transitionIdRef.current) return;

      if (stepTimeoutRef.current) {
        clearTimeout(stepTimeoutRef.current);
      }
      stepTimeoutRef.current = setTimeout(
        () => finishTransition(transitionId),
        GUIDED_SCROLL_CONFIG.cooldown,
      );
    };

    const cancelTransition = () => {
      transitionIdRef.current += 1;
      clearTransitionTimers();
      isStepTransitioningRef.current = false;
      wheelAccumulatorRef.current = 0;
      lastWheelDirectionRef.current = 0;
    };

    const scrollToTarget = (target, options = {}) => {
      const lenisInstance = lenisRef.current;

      const transitionId = lockTransition();

      if (lenisInstance) {
        lenisInstance.scrollTo(target, {
          duration: GUIDED_SCROLL_CONFIG.duration,
          easing: GUIDED_SCROLL_CONFIG.easing,
          force: true,
          ...options,
          onComplete: () => {
            if (transitionId !== transitionIdRef.current) return;
            options.onComplete?.();
            completeAfterCooldown(transitionId);
          },
        });
        return;
      }

      window.scrollTo({
        top: typeof target === 'number'
          ? target
          : target.getBoundingClientRect().top + window.scrollY,
        behavior: 'smooth',
      });
      stepTimeoutRef.current = setTimeout(
        () => finishTransition(transitionId),
        GUIDED_SCROLL_CONFIG.duration * 1000 + GUIDED_SCROLL_CONFIG.cooldown,
      );
    };

    const isInsideHero = (trigger) => {
      const currentScroll = window.scrollY || window.pageYOffset;
      return (
        currentScroll >= trigger.start - 2 &&
        currentScroll <= trigger.end + 2
      );
    };

    const handleWheel = (event) => {
      const trigger = triggerRef.current;
      if (!trigger || !isInsideHero(trigger)) return;
      if (skipBypassedRef.current) return;
      if (!guidedEnabledRef.current) return;

      event.preventDefault();
      event.stopPropagation();

      if (isStepTransitioningRef.current) {
        return;
      }

      const wheelDirection = Math.sign(event.deltaY);
      if (wheelDirection === 0) return;

      if (
        lastWheelDirectionRef.current !== 0 &&
        wheelDirection !== lastWheelDirectionRef.current
      ) {
        wheelAccumulatorRef.current = 0;
      }

      lastWheelDirectionRef.current = wheelDirection;
      wheelAccumulatorRef.current += event.deltaY;

      if (
        Math.abs(wheelAccumulatorRef.current) <
        GUIDED_SCROLL_CONFIG.wheelThreshold
      ) {
        return;
      }

      const direction = wheelAccumulatorRef.current > 0 ? 1 : -1;
      wheelAccumulatorRef.current = 0;

      const currentFrame = Math.round(
        trigger.progress * (cfg.frameCount - 1),
      ) + 1;
      const effectiveCurrentStep = currentFrame < GUIDED_SCROLL_CONFIG.frames[0]
        ? -1
        : getNearestStep(currentFrame);
      currentStepRef.current = effectiveCurrentStep;

      let targetStep = direction > 0
        ? effectiveCurrentStep + 1
        : effectiveCurrentStep - 1;

      if (
        direction > 0 &&
        currentFrame < GUIDED_SCROLL_CONFIG.frames[0]
      ) {
        targetStep = 0;
      }

      if (direction < 0 && targetStep < 0) {
        targetStepRef.current = -1;
        scrollToTarget(trigger.start);
        return;
      }

      if (
        direction > 0 &&
        targetStep > lastStepIndex &&
        currentFrame >= lastStepFrame - 2
      ) {
        const nextSection = document.querySelector('#solutions');

        if (!nextSection) return;

        guidedEnabledRef.current = false;
        targetStepRef.current = lastStepIndex;
        scrollToTarget(nextSection);
        return;
      }

      if (direction > 0 && targetStep > lastStepIndex) {
        targetStep = lastStepIndex;
      }

      targetStepRef.current = targetStep;

      scrollToTarget(getScrollForProgress(trigger, stepPoints[targetStep]), {
        onComplete: () => {
          currentStepRef.current = targetStepRef.current;
        },
      });
    };

    const handleSkip = () => {
      skipBypassedRef.current = true;
      guidedEnabledRef.current = false;
      cancelTransition();
    };

    window.addEventListener('wheel', handleWheel, {
      passive: false,
    });
    window.addEventListener('hero:skip', handleSkip);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('hero:skip', handleSkip);
      cancelTransition();
    };
  }, [cfg.frameCount]);

  return (
    <>
      <SequenceLoader
        readyCount={readyCount}
        targetCount={readyThreshold}
        isReady={isReady}
      />

      <div
        id="top"
        ref={containerRef}
        className="relative h-screen w-full bg-black overflow-hidden"
      >
        <div ref={canvasShellRef} className="absolute inset-0 will-change-transform">
          <SequenceCanvas
            ref={canvasRef}
            getFrameSource={getFrameSource}
            findNearestCached={findNearestCached}
            setRenderedFrame={setRenderedFrame}
            setPendingRenderFrame={setPendingRenderFrame}
          />
        </div>
        <HeroOverlay ref={overlayRef} />
        <DebugOverlay ref={debugRef} />
        <SkipIntro />
      </div>
    </>
  );
};
