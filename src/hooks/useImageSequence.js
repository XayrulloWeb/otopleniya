/**
 * useImageSequence.js
 * Core engine for downloading, decoding, and caching the image sequence.
 *
 * Crisis patch: fixes DECODING deadlock, adds decodeBlob fallback,
 * response.ok checks, activeJobs limit, runtime logs,
 * and disables background tasks temporarily.
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import { SEQUENCE_CONFIG, isSlowConnection } from '../config/sequence';

/* ------------------------------------------------------------------ */
/*  Enums                                                              */
/* ------------------------------------------------------------------ */
const STATUS = {
  IDLE: 'idle',
  QUEUED_DOWNLOAD: 'queued-download',
  DOWNLOADING: 'downloading',
  DOWNLOADED: 'downloaded',
  QUEUED_DECODE: 'queued-decode',
  DECODING: 'decoding',
  READY: 'ready',
  ERROR: 'error',
};

const PRIORITY = {
  REQUESTED: 0,
  DYNAMIC: 1,
  INITIAL: 2,
  KEYFRAME: 3,
  BACKGROUND: 4,
};

const isDebugMode = () =>
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('debug') === '1';

/* ------------------------------------------------------------------ */
/*  SequenceEngine Class                                               */
/* ------------------------------------------------------------------ */
class SequenceEngine {
  constructor(cfg, onReadyCountChange, onBecomeReady) {
    this.cfg = cfg;
    this._onReadyCountChange = onReadyCountChange;
    this._onBecomeReady = onBecomeReady;

    this.frameCache = new Map();     // frame# -> { source, type }
    this.frameStatus = new Map();    // frame# -> STATUS
    this.jobQueue = new Map();       // frame# -> { priority, decodeNeeded }

    this.inFlightFetches = new Map(); // frame# -> AbortController
    this.inFlightDecodes = new Set(); // frame#
    this.activeJobs = new Set();      // frame# — total active jobs
    this.retryCount = new Map();
    this.retryTimers = new Set();     // setTimeout IDs for cleanup

    this.destroyed = false;
    this.processing = false;

    this.currentFrame = 1;
    this.renderedFrame = -1;
    this.pendingRenderFrame = null;
    this.direction = 'forward';

    this.onFrameReadyCb = null;

    this.everLoaded = 0;
    this.failedCount = 0;
    this.initialReadyCount = 0;
    this.initialPhase = true;
    this.isSlow = isSlowConnection();
    this.isTabVisible = true;
    this.debug = isDebugMode();

    this._handleVisibilityChange = this._handleVisibilityChange.bind(this);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._handleVisibilityChange);
    }
  }

  _handleVisibilityChange() {
    this.isTabVisible = document.visibilityState === 'visible';
    if (this.isTabVisible) this.processQueue();
  }

  getStatus(frame) {
    return this.frameStatus.get(frame) || STATUS.IDLE;
  }

  setStatus(frame, status) {
    this.frameStatus.set(frame, status);
  }

  /* ---- Decode with fallback ---- */
  async decodeBlob(blob, frame) {
    if (typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(blob);
        return { source: bitmap, type: 'bitmap' };
      } catch (error) {
        console.warn(
          `[Sequence] createImageBitmap failed for frame ${frame}, using Image.decode()`,
          error,
        );
      }
    }

    const image = new Image();
    image.decoding = 'async';
    const objectUrl = URL.createObjectURL(blob);

    try {
      image.src = objectUrl;
      await image.decode();
      return { source: image, type: 'image' };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  /* ---- Cache Eviction ---- */
  evictIfNeeded() {
    const cache = this.frameCache;
    const limit = this.cfg.cacheLimit;
    if (cache.size <= limit) return;

    const protectedSet = new Set();
    protectedSet.add(this.currentFrame);
    if (this.renderedFrame !== -1) protectedSet.add(this.renderedFrame);
    if (this.pendingRenderFrame !== null) protectedSet.add(this.pendingRenderFrame);
    if (this.initialPhase) protectedSet.add(1);

    const lookahead = this.cfg.lookahead;
    for (let d = 1; d <= lookahead; d++) {
      if (this.currentFrame - d >= 1) protectedSet.add(this.currentFrame - d);
      if (this.currentFrame + d <= this.cfg.frameCount) protectedSet.add(this.currentFrame + d);
    }

    const candidates = [];
    for (const [frame] of cache) {
      if (!protectedSet.has(frame)) {
        candidates.push({ frame, dist: Math.abs(frame - this.currentFrame) });
      }
    }

    candidates.sort((a, b) => b.dist - a.dist);

    let toEvict = cache.size - limit;
    for (const { frame } of candidates) {
      if (toEvict <= 0) break;
      const entry = cache.get(frame);
      if (entry) {
        if (entry.type === 'bitmap' && entry.source && typeof entry.source.close === 'function') {
          entry.source.close();
        } else if (entry.type === 'image' && entry.source) {
          entry.source.src = '';
        }
        cache.delete(frame);
        this.setStatus(frame, STATUS.DOWNLOADED);
      }
      toEvict--;
    }
  }

  /* ---- Job Enqueueing with Priority Upgrade ---- */
  enqueue(frame, priority, decodeNeeded) {
    if (frame < 1 || frame > this.cfg.frameCount) return;
    const status = this.getStatus(frame);

    if (status === STATUS.READY) return;
    if (status === STATUS.DOWNLOADING) return;
    if (status === STATUS.DECODING) return;
    if (this.activeJobs.has(frame)) return;

    // If it's just a background download but it's already downloaded
    if (status === STATUS.DOWNLOADED && !decodeNeeded) return;

    const existingJob = this.jobQueue.get(frame);

    if (existingJob) {
      // Upgrade priority if new priority is higher (lower number)
      if (priority < existingJob.priority) {
        existingJob.priority = priority;
      }
      if (decodeNeeded) {
        existingJob.decodeNeeded = true;
      }
    } else {
      this.jobQueue.set(frame, { priority, decodeNeeded });
      if (status === STATUS.IDLE || status === STATUS.DOWNLOADED) {
        this.setStatus(
          frame,
          decodeNeeded && status === STATUS.DOWNLOADED
            ? STATUS.QUEUED_DECODE
            : STATUS.QUEUED_DOWNLOAD,
        );
      }
    }
    this.processQueue();
  }

  /* ---- Process Queue ---- */
  async processQueue() {
    if (this.destroyed || this.processing || !this.isTabVisible) return;
    this.processing = true;

    try {
      while (!this.destroyed) {
        // Global active job limit
        if (this.activeJobs.size >= this.cfg.activeJobLimit) {
          break;
        }

        const activeFetches = this.inFlightFetches.size;
        const maxConcurrency = this.cfg.concurrency;

        // Select best job
        let bestFrame = null;
        let bestJob = null;

        for (const [frame, job] of this.jobQueue.entries()) {
          const status = this.getStatus(frame);
          const needsFetch = (
            status === STATUS.IDLE ||
            status === STATUS.QUEUED_DOWNLOAD ||
            status === STATUS.ERROR
          );

          if (needsFetch && activeFetches >= maxConcurrency) continue;

          // Background tasks throttle
          if (job.priority === PRIORITY.BACKGROUND) {
            if (activeFetches >= this.cfg.backgroundConcurrency) continue;
            let hasHigher = false;
            for (const otherJob of this.jobQueue.values()) {
              if (otherJob.priority < PRIORITY.BACKGROUND) hasHigher = true;
            }
            if (hasHigher) continue;
          }

          if (!bestJob || job.priority < bestJob.priority) {
            bestJob = job;
            bestFrame = frame;
          } else if (job.priority === bestJob.priority) {
            if (Math.abs(frame - this.currentFrame) < Math.abs(bestFrame - this.currentFrame)) {
              bestJob = job;
              bestFrame = frame;
            }
          }
        }

        if (bestFrame === null) break; // No runnable jobs right now

        // Remove from queue, track as active, and run
        this.jobQueue.delete(bestFrame);
        this.activeJobs.add(bestFrame);

        this._runJob(bestFrame, bestJob).finally(() => {
          this.activeJobs.delete(bestFrame);

          if (!this.destroyed) {
            this.processQueue();
          }
        });
      }
    } finally {
      this.processing = false;
    }
  }

  async _runJob(frame, job) {
    if (this.destroyed) return;
    const status = this.getStatus(frame);

    try {
      const url = this.cfg.getFramePath(frame);
      let blob = null;

      // 1. Download Phase
      if (status !== STATUS.DOWNLOADED && status !== STATUS.READY) {
        this.setStatus(frame, STATUS.DOWNLOADING);
        const controller = new AbortController();
        this.inFlightFetches.set(frame, controller);

        if (this.debug) console.log('[Sequence] Fetch start', frame, url);

        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`Frame ${frame} request failed: ${response.status} ${url}`);
        }

        blob = await response.blob();

        this.inFlightFetches.delete(frame);
        if (this.destroyed) return;

        if (this.debug) console.log('[Sequence] Fetch success', frame, blob.size);

        this.setStatus(frame, STATUS.DOWNLOADED);
      }

      // 2. Decode Phase (if needed)
      if (job.decodeNeeded && this.getStatus(frame) !== STATUS.READY) {
        this.setStatus(frame, STATUS.DECODING);
        this.inFlightDecodes.add(frame);

        // If we didn't fetch it just now, re-fetch from browser cache
        if (!blob) {
          const controller = new AbortController();
          this.inFlightFetches.set(frame, controller);

          const response = await fetch(url, { signal: controller.signal });

          if (!response.ok) {
            throw new Error(`Frame ${frame} request failed: ${response.status} ${url}`);
          }

          blob = await response.blob();
          this.inFlightFetches.delete(frame);
          if (this.destroyed) return;
        }

        const decoded = await this.decodeBlob(blob, frame);

        if (this.destroyed) {
          if (decoded.type === 'bitmap') decoded.source.close();
          return;
        }

        this.inFlightDecodes.delete(frame);
        this.frameCache.set(frame, { source: decoded.source, type: decoded.type });
        this.setStatus(frame, STATUS.READY);
        this.retryCount.delete(frame);
        this.everLoaded++;

        if (this.debug) console.log('[Sequence] Decode success', frame, decoded.type);

        this.evictIfNeeded();
        this._checkInitialProgress();

        if (this.onFrameReadyCb) {
          this.onFrameReadyCb(frame);
        }
      } else if (!job.decodeNeeded && blob) {
        // Background prefetch: throw away blob so GC cleans it.
        blob = null;
      }

    } catch (error) {
      this.inFlightFetches.delete(frame);
      this.inFlightDecodes.delete(frame);

      if (this.destroyed || error.name === 'AbortError') {
        return;
      }

      console.error(`[Sequence] Frame ${frame} failed`, {
        url: this.cfg.getFramePath(frame),
        status: this.getStatus(frame),
        error,
      });

      // CRITICAL: set ERROR before retry so enqueue() doesn't bail on DECODING
      this.setStatus(frame, STATUS.ERROR);

      const retries = this.retryCount.get(frame) || 0;

      if (retries < this.cfg.maxRetries) {
        this.retryCount.set(frame, retries + 1);

        const timerId = setTimeout(() => {
          this.retryTimers.delete(timerId);

          if (!this.destroyed) {
            this.enqueue(frame, job.priority, job.decodeNeeded);
          }
        }, this.cfg.retryDelays[retries] || 500);

        this.retryTimers.add(timerId);
      } else {
        this.failedCount += 1;
        this._checkInitialProgress();
      }
    }

    // NOTE: processQueue pump is now in .finally() inside processQueue,
    // NOT here, to keep pump control in one place.
  }

  /* ---- Initial Readiness ---- */
  _checkInitialProgress() {
    if (!this.initialPhase) return;

    let readyOnly = 0;
    for (let i = 1; i <= this.cfg.initialPriorityCount; i++) {
      if (this.getStatus(i) === STATUS.READY || this.frameCache.has(i)) readyOnly++;
    }
    this.initialReadyCount = readyOnly;
    this._onReadyCountChange(readyOnly);

    if (this.debug) {
      console.log('[Sequence] Initial progress', {
        readyCount: readyOnly,
        target: this.cfg.readyThreshold,
        firstFrameReady: this.frameCache.has(1),
      });
    }

    const target = this.cfg.readyThreshold;

    // We can start if we reached threshold AND we have frame 1
    if (readyOnly >= target && this.frameCache.has(1)) {
      this.initialPhase = false;
      this._onBecomeReady();
      return;
    }

    // Fallback: if all initial frames settled and we have at least threshold
    let settled = 0;
    for (let i = 1; i <= this.cfg.initialPriorityCount; i++) {
      const s = this.getStatus(i);
      if (s === STATUS.READY || s === STATUS.ERROR) settled++;
    }
    if (settled === this.cfg.initialPriorityCount && readyOnly >= target) {
      this.initialPhase = false;
      this._onBecomeReady();
    }
  }

  /* ---- Public API ---- */
  requestFrame(frame, direction = 'forward') {
    this.currentFrame = frame;
    this.direction = direction;

    // 1. Requested frame (highest priority, must decode)
    this.enqueue(frame, PRIORITY.REQUESTED, true);

    // 2. Dynamic neighbours (must decode)
    const lookahead = this.cfg.lookahead;
    for (let d = 1; d <= lookahead; d++) {
      if (direction === 'backward') {
        if (frame - d >= 1) this.enqueue(frame - d, PRIORITY.DYNAMIC, true);
        if (frame + d <= this.cfg.frameCount) this.enqueue(frame + d, PRIORITY.DYNAMIC, true);
      } else {
        if (frame + d <= this.cfg.frameCount) this.enqueue(frame + d, PRIORITY.DYNAMIC, true);
        if (frame - d >= 1) this.enqueue(frame - d, PRIORITY.DYNAMIC, true);
      }
    }
  }

  setRenderedFrame(frame) {
    this.renderedFrame = frame;
  }

  setPendingRenderFrame(frame) {
    this.pendingRenderFrame = frame;
  }

  getFrameSource(frame) {
    const entry = this.frameCache.get(frame);
    return entry ? entry.source : null;
  }

  findNearestCached(frame) {
    if (this.frameCache.has(frame)) return frame;
    const max = this.cfg.frameCount;
    for (let d = 1; d <= max; d++) {
      if (frame - d >= 1 && this.frameCache.has(frame - d)) return frame - d;
      if (frame + d <= max && this.frameCache.has(frame + d)) return frame + d;
    }
    return null;
  }

  getStats() {
    return {
      cachedCount: this.frameCache.size,
      everLoaded: this.everLoaded,
      failedCount: this.failedCount,
      queueLength: this.jobQueue.size,
      activeRequests: this.inFlightFetches.size,
      activeJobs: this.activeJobs.size,
      concurrencyLimit: this.cfg.concurrency,
      cacheLimit: this.cfg.cacheLimit,
      initialReady: this.initialReadyCount,
      initialTarget: this.cfg.readyThreshold,
      direction: this.direction,
    };
  }

  setOnFrameReady(cb) {
    this.onFrameReadyCb = cb;
  }

  /* ---- Lifecycle ---- */
  start() {
    this.destroyed = false;

    // 1. Initial frames (must decode)
    for (let i = 1; i <= this.cfg.initialPriorityCount; i++) {
      this.enqueue(i, PRIORITY.INITIAL, true);
    }

    this._keyframeTimer = setTimeout(() => {
      if (this.destroyed) return;
      for (
        let f = this.cfg.initialPriorityCount + this.cfg.keyframeStep;
        f <= this.cfg.frameCount;
        f += this.cfg.keyframeStep
      ) {
        this.enqueue(f, PRIORITY.KEYFRAME, true);
      }
    }, 350);

    // 2. Keyframes — TEMPORARILY DISABLED for crisis patch
    // this._keyframeTimer = setTimeout(() => {
    //   if (this.destroyed) return;
    //   for (let f = this.cfg.initialPriorityCount + this.cfg.keyframeStep; f <= this.cfg.frameCount; f += this.cfg.keyframeStep) {
    //     this.enqueue(f, PRIORITY.KEYFRAME, false);
    //   }
    // }, 500);

    // 3. Background idle — TEMPORARILY DISABLED for crisis patch
    // if (!this.isSlow) {
    //   this._idleTimer = setTimeout(() => {
    //     if (this.destroyed) return;
    //     for (let f = 1; f <= this.cfg.frameCount; f++) {
    //       this.enqueue(f, PRIORITY.BACKGROUND, false);
    //     }
    //   }, 2000);
    // }
  }

  destroy() {
    this.destroyed = true;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._handleVisibilityChange);
    }

    clearTimeout(this._keyframeTimer);
    clearTimeout(this._idleTimer);

    // Clear retry timers
    this.retryTimers.forEach(clearTimeout);
    this.retryTimers.clear();

    this.inFlightFetches.forEach((controller) => {
      controller.abort();
    });
    this.inFlightFetches.clear();
    this.inFlightDecodes.clear();
    this.activeJobs.clear();

    this.frameCache.forEach(({ source, type }) => {
      if (type === 'bitmap' && source && typeof source.close === 'function') {
        source.close();
      } else if (type === 'image' && source) {
        source.src = '';
      }
    });
    this.frameCache.clear();
    this.frameStatus.clear();
    this.jobQueue.clear();
    this.retryCount.clear();
    this.initialReadyCount = 0;
    this.onFrameReadyCb = null;
  }
}

/* ------------------------------------------------------------------ */
/*  React hook                                                         */
/* ------------------------------------------------------------------ */
export function useImageSequence() {
  const engineRef = useRef(null);
  const [readyCount, setReadyCount] = useState(0);
  const [isReady, setIsReady]       = useState(false);

  useEffect(() => {
    const engine = new SequenceEngine(
      SEQUENCE_CONFIG,
      (count) => setReadyCount(count),
      ()      => setIsReady(true),
    );
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const requestFrame = useCallback((frame, direction) => {
    engineRef.current?.requestFrame(frame, direction);
  }, []);

  const setRenderedFrame = useCallback((frame) => {
    engineRef.current?.setRenderedFrame(frame);
  }, []);

  const setPendingRenderFrame = useCallback((frame) => {
    engineRef.current?.setPendingRenderFrame(frame);
  }, []);

  const getFrameSource = useCallback((frame) => {
    return engineRef.current?.getFrameSource(frame) ?? null;
  }, []);

  const findNearestCached = useCallback((frame) => {
    return engineRef.current?.findNearestCached(frame) ?? null;
  }, []);

  const setOnFrameReady = useCallback((cb) => {
    if (engineRef.current) {
      engineRef.current.setOnFrameReady(cb);
    }
  }, []);

  const getStats = useCallback(() => {
    if (!engineRef.current) {
      return {
        cachedCount: 0, everLoaded: 0, failedCount: 0,
        queueLength: 0, activeRequests: 0, activeJobs: 0,
        concurrencyLimit: 0,
        cacheLimit: 0, initialReady: readyCount,
        initialTarget: SEQUENCE_CONFIG.readyThreshold, direction: 'idle',
      };
    }
    const stats = engineRef.current.getStats();
    return stats;
  }, []);

  return {
    requestFrame,
    setRenderedFrame,
    setPendingRenderFrame,
    getFrameSource,
    findNearestCached,
    setOnFrameReady,
    getStats,
    readyCount,
    isReady,
    readyThreshold: SEQUENCE_CONFIG.readyThreshold,
  };
}
