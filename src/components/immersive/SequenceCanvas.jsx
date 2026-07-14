import { forwardRef, useEffect, useImperativeHandle, useRef, useCallback } from 'react';
import { drawImageCover, drawPlaceholder } from '../../utils/canvas';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * SequenceCanvas — imperatively-controlled <canvas> that draws
 * either real WebP frames (via drawImageCover) or the debug placeholder.
 */
export const SequenceCanvas = forwardRef(({ getFrameSource, findNearestCached, setRenderedFrame, setPendingRenderFrame }, ref) => {
  const canvasRef   = useRef(null);
  const contextRef  = useRef(null);
  const rafId       = useRef(null);
  const requestedFrameRef = useRef(1);
  const renderedFrameRef  = useRef(-1);

  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });

  const renderCanvas = useCallback(() => {
    const ctx = contextRef.current;
    if (!ctx) return;

    const { width, height } = sizeRef.current;
    const requested = requestedFrameRef.current;

    let source = getFrameSource ? getFrameSource(requested) : null;
    let actualFrame = requested;

    if (!source && findNearestCached) {
      const nearest = findNearestCached(requested);
      if (nearest !== null) {
        source = getFrameSource(nearest);
        actualFrame = nearest;
      }
    }

    if (source) {
      ctx.clearRect(0, 0, width, height);
      drawImageCover(ctx, source, width, height);
      renderedFrameRef.current = actualFrame;
      if (setRenderedFrame) setRenderedFrame(actualFrame);
    } else {
      drawPlaceholder(ctx, width, height, requested);
    }

    if (setPendingRenderFrame) setPendingRenderFrame(null);
  }, [getFrameSource, findNearestCached, setRenderedFrame, setPendingRenderFrame]);

  useImperativeHandle(ref, () => ({
    requestFrame(frame) {
      requestedFrameRef.current = frame;
      if (setPendingRenderFrame) setPendingRenderFrame(frame);
      renderCanvas();
    },

    redraw() {
      renderCanvas();
    },

    getMetrics() {
      return sizeRef.current;
    },

    getRequestedFrame() {
      return requestedFrameRef.current;
    },

    getRenderedFrame() {
      return renderedFrameRef.current;
    },
  }), [renderCanvas, setPendingRenderFrame]);

  useEffect(() => {
    let resizeRaf = null;

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      if (!contextRef.current) {
        contextRef.current = canvas.getContext('2d', { alpha: false });
        contextRef.current.imageSmoothingEnabled = true;
        contextRef.current.imageSmoothingQuality = 'medium';
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width  = window.innerWidth;
      const height = window.innerHeight;

      sizeRef.current = { width, height, dpr };

      canvas.width  = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width  = `${width}px`;
      canvas.style.height = `${height}px`;

      contextRef.current.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeCanvas();
        renderCanvas();
        ScrollTrigger.refresh();
        resizeRaf = null;
      });
    };

    resizeCanvas();
    renderCanvas();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [renderCanvas]);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
});

SequenceCanvas.displayName = 'SequenceCanvas';
