import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SEQUENCE_CONFIG } from '../../config/sequence';
import { useImageSequence } from '../../hooks/useImageSequence';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';
import { SequenceCanvas } from './SequenceCanvas';
import { DebugOverlay } from './DebugOverlay';
import { SkipIntro } from './SkipIntro';
import { SequenceLoader } from './SequenceLoader';
import { HeroOverlay } from './HeroOverlay';

export const HeroSequence = () => {
  const containerRef = useRef(null);
  const canvasShellRef = useRef(null);
  const canvasRef    = useRef(null);
  const overlayRef   = useRef(null);
  const debugRef     = useRef(null);
  const lastFrameRef = useRef(-1);
  const prevProgressRef = useRef(0);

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
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: '+=500%',
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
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
            });
          }
        },
      });

      ScrollTrigger.refresh();
    }, containerRef);

    return () => ctx.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
