const isMobile = () =>
  typeof window !== 'undefined' &&
  (window.innerWidth < 768 ||
    ('maxTouchPoints' in navigator && navigator.maxTouchPoints > 1));

export const isSlowConnection = () => {
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return ['slow-2g', '2g', '3g'].includes(conn.effectiveType);
};

export const SEQUENCE_CONFIG = {
  frameCount: 240,
  frameBasePath: '/sequence-runtime',

  initialPriorityCount: 240,
  keyframeStep: 10,

  desktopConcurrency: 6,
  mobileConcurrency: 3,
  backgroundConcurrency: 2,

  desktopActiveJobLimit: 6,
  mobileActiveJobLimit: 2,

  desktopCacheLimit: 260,
  mobileCacheLimit: 18,

  desktopReadyThreshold: 240,
  mobileReadyThreshold: 6,

  desktopLookahead: 24,
  mobileLookahead: 5,

  maxRetries: 2,
  retryDelays: [300, 800],

  chapters: [
    { start: 1, end: 60, name: 'Холод' },
    { start: 61, end: 120, name: 'Нагрев' },
    { start: 121, end: 180, name: 'Распределение' },
    { start: 181, end: 240, name: 'Комфорт' },
  ],

  getFramePath(frame) {
    return `${this.frameBasePath}/frame-${String(frame).padStart(4, '0')}.webp`;
  },

  get concurrency() {
    return isMobile() ? this.mobileConcurrency : this.desktopConcurrency;
  },

  get cacheLimit() {
    return isMobile() ? this.mobileCacheLimit : this.desktopCacheLimit;
  },

  get readyThreshold() {
    return isMobile() ? this.mobileReadyThreshold : this.desktopReadyThreshold;
  },

  get lookahead() {
    return isMobile() ? this.mobileLookahead : this.desktopLookahead;
  },

  get activeJobLimit() {
    return isMobile() ? this.mobileActiveJobLimit : this.desktopActiveJobLimit;
  },
};

export const cinematicEase = (t) =>
  t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const GUIDED_SCROLL_CONFIG = {
  frames: [28, 88, 148, 205, 232],
  duration: 1.35,
  wheelThreshold: 20,
  cooldown: 120,
  easing: cinematicEase,
};

export const getChapter = (frame) => {
  for (const ch of SEQUENCE_CONFIG.chapters) {
    if (frame >= ch.start && frame <= ch.end) return ch.name;
  }
  return 'Неизвестно';
};
