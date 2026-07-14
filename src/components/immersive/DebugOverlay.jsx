import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { getChapter } from '../../config/sequence';

/**
 * Debug overlay — updates DOM nodes directly via refs to avoid
 * triggering React re-renders on every scroll tick.
 * Activated by ?debug=1 in the URL.
 */
export const DebugOverlay = forwardRef((props, ref) => {
  const [isVisible, setIsVisible] = useState(false);

  // Frame / scroll refs
  const progressRef      = useRef(null);
  const requestedRef     = useRef(null);
  const renderedRef      = useRef(null);
  const chapterRef       = useRef(null);
  const velocityRef      = useRef(null);
  const canvasSizeRef    = useRef(null);
  const dprRef           = useRef(null);
  const directionRef     = useRef(null);

  // Loader / cache refs
  const cachedRef        = useRef(null);
  const everLoadedRef    = useRef(null);
  const failedRef        = useRef(null);
  const queueRef         = useRef(null);
  const activeRef        = useRef(null);
  const concurrencyRef   = useRef(null);
  const cacheLimitRef    = useRef(null);
  const initialReadyRef  = useRef(null);
  const initialTargetRef = useRef(null);

  // Guided scroll refs
  const currentStepRef = useRef(null);
  const targetStepRef = useRef(null);
  const currentChapterFrameRef = useRef(null);
  const targetChapterFrameRef = useRef(null);
  const transitioningRef = useRef(null);
  const wheelAccumulatorRef = useRef(null);
  const guidedEnabledRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('debug') === '1') {
      setIsVisible(true);
    }
  }, []);

  useImperativeHandle(ref, () => ({
    updateInfo({
      progress, requestedFrame, renderedFrame, velocity,
      canvasWidth, canvasHeight, dpr, stats, guided,
    }) {
      if (!isVisible) return;

      if (progressRef.current)   progressRef.current.textContent   = progress.toFixed(4);
      if (requestedRef.current)  requestedRef.current.textContent  = requestedFrame;
      if (renderedRef.current)   renderedRef.current.textContent   = renderedFrame;
      if (chapterRef.current)    chapterRef.current.textContent    = getChapter(requestedFrame);
      if (velocityRef.current)   velocityRef.current.textContent   = velocity.toFixed(2);
      if (canvasSizeRef.current) canvasSizeRef.current.textContent = `${canvasWidth}×${canvasHeight}`;
      if (dprRef.current)        dprRef.current.textContent        = dpr;

      if (stats) {
        if (directionRef.current)     directionRef.current.textContent     = stats.direction;
        if (cachedRef.current)        cachedRef.current.textContent        = stats.cachedCount;
        if (everLoadedRef.current)    everLoadedRef.current.textContent    = stats.everLoaded;
        if (failedRef.current)        failedRef.current.textContent       = stats.failedCount;
        if (queueRef.current)         queueRef.current.textContent        = stats.queueLength;
        if (activeRef.current)        activeRef.current.textContent       = stats.activeRequests;
        if (concurrencyRef.current)   concurrencyRef.current.textContent  = stats.concurrencyLimit;
        if (cacheLimitRef.current)    cacheLimitRef.current.textContent   = stats.cacheLimit;
        if (initialReadyRef.current)  initialReadyRef.current.textContent = stats.initialReady;
        if (initialTargetRef.current) initialTargetRef.current.textContent = stats.initialTarget;
      }

      if (guided) {
        if (currentStepRef.current) {
          currentStepRef.current.textContent = guided.currentStep;
        }
        if (targetStepRef.current) {
          targetStepRef.current.textContent = guided.targetStep;
        }
        if (currentChapterFrameRef.current) {
          currentChapterFrameRef.current.textContent = guided.currentChapterFrame;
        }
        if (targetChapterFrameRef.current) {
          targetChapterFrameRef.current.textContent = guided.targetChapterFrame;
        }
        if (transitioningRef.current) {
          transitioningRef.current.textContent = guided.transitioning ? 'true' : 'false';
        }
        if (wheelAccumulatorRef.current) {
          wheelAccumulatorRef.current.textContent = guided.wheelAccumulator.toFixed(2);
        }
        if (guidedEnabledRef.current) {
          guidedEnabledRef.current.textContent = guided.guidedEnabled ? 'true' : 'false';
        }
      }
    },
  }), [isVisible]);

  if (!isVisible) return null;

  const Row = ({ label, refProp, init }) => (
    <>
      <span className="text-white/60">{label}</span>
      <span ref={refProp}>{init}</span>
    </>
  );

  return (
    <div className="pointer-events-none fixed left-4 top-4 z-[200] rounded-lg bg-black/85 p-4 font-mono text-xs text-green-400 shadow-xl backdrop-blur-sm">
      <div className="mb-2 border-b border-white/20 pb-1 font-bold text-white">
        Debug Panel
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-[2px]">
        <Row label="Progress"       refProp={progressRef}      init="0.0000" />
        <Row label="Requested"      refProp={requestedRef}     init="1" />
        <Row label="Rendered"       refProp={renderedRef}      init="-" />
        <Row label="Chapter"        refProp={chapterRef}       init="Холод" />
        <Row label="Velocity"       refProp={velocityRef}      init="0.00" />
        <Row label="Canvas"         refProp={canvasSizeRef}    init="0×0" />
        <Row label="DPR"            refProp={dprRef}           init="1" />
        <Row label="Direction"      refProp={directionRef}     init="forward" />

        <div className="col-span-2 my-1 border-t border-white/10" />

        <Row label="Cached"         refProp={cachedRef}        init="0" />
        <Row label="Ever loaded"    refProp={everLoadedRef}    init="0" />
        <Row label="Failed"         refProp={failedRef}        init="0" />
        <Row label="Queue"          refProp={queueRef}         init="0" />
        <Row label="Active"         refProp={activeRef}        init="0" />
        <Row label="Concurrency"    refProp={concurrencyRef}   init="-" />
        <Row label="Cache limit"    refProp={cacheLimitRef}    init="-" />
        <Row label="Initial ready"  refProp={initialReadyRef}  init="0" />
        <Row label="Initial target" refProp={initialTargetRef} init="-" />

        <div className="col-span-2 my-1 border-t border-white/10" />

        <Row label="Current step"   refProp={currentStepRef}          init="0" />
        <Row label="Target step"    refProp={targetStepRef}           init="0" />
        <Row label="Current frame"  refProp={currentChapterFrameRef}  init="28" />
        <Row label="Target frame"   refProp={targetChapterFrameRef}   init="28" />
        <Row label="Transitioning"  refProp={transitioningRef}        init="false" />
        <Row label="Wheel acc"      refProp={wheelAccumulatorRef}     init="0" />
        <Row label="Guided enabled" refProp={guidedEnabledRef}        init="true" />
      </div>
    </div>
  );
});

DebugOverlay.displayName = 'DebugOverlay';
