import * as THREE from 'three';

export const BOILER_PREVIEW_MODEL_URL = '/3d/white%20black%20model%203l%20boiler.glb';

// The current asset is a preview GLB. It does not need final named nodes yet.
export const ENABLE_BOILER_GLB = true;

export const boilerPreviewTransform = {
  desktop: {
    position: [2.75, -0.42, 0],
    rotation: [0.1, Math.PI + 0.46, 0],
    scale: 1.18,
    lookAtBase: [1.98, -0.1, 0.05],
  },
  mobile: {
    position: [0.72, -0.38, 0],
    rotation: [0.08, Math.PI + 0.42, 0],
    scale: 0.9,
    lookAtBase: [0.52, -0.42, 0],
  },
};

export const requiredBoilerNodes = [
  'FrontCover',
  'LeftPanel',
  'RightPanel',
  'TopPanel',
  'OuterShell',
  'HeatExchanger',
  'Pump',
  'Collector',
  'ControlModule',
  'InternalPipes',
  'ColdPipe',
  'HotPipe',
];

export const boilerFlowLocators = [
  'FlowCold_In',
  'FlowCold_Mid',
  'FlowCold_HeatExchanger',
  'FlowHot_Start',
  'FlowHot_Collector',
  'FlowHot_Floor',
  'FlowHot_Radiators',
  'FlowHot_Water',
];

export const boilerModelMaterialPalette = {
  shell: '#17191B',
  graphite: '#111315',
  copper: '#63351F',
  heatCopper: '#A85A2B',
  cold: '#1E5DA8',
  hot: '#E5944D',
};

export const boilerChapters = [
  {
    id: 'shell',
    range: [0, 0.18],
    eyebrow: 'Корпус',
    title: 'Общий ракурс показывает котёл, обвязку и основные контуры системы до детального разбора.',
  },
  {
    id: 'inside',
    range: [0.18, 0.38],
    eyebrow: 'Котельный узел',
    title: 'Камера приближается к котлу и показывает, где начинается управление теплом в системе.',
  },
  {
    id: 'cold',
    range: [0.38, 0.58],
    eyebrow: 'Обвязка',
    title: 'Насосы, клапаны и трубы связывают котёл с рабочими ветками отопления.',
  },
  {
    id: 'heat',
    range: [0.58, 0.8],
    eyebrow: 'Распределение',
    title: 'Коллектор направляет тепло по нескольким линиям, чтобы система работала равномерно.',
  },
  {
    id: 'distribution',
    range: [0.8, 1],
    eyebrow: 'Тёплый пол',
    title: 'Нижние петли показывают, как тепло уходит в помещение через широкую рабочую площадь.',
  },
];

export const coldCurvePoints = [
  new THREE.Vector3(-2.0, -1.1, 0.16),
  new THREE.Vector3(-1.35, -0.75, 0.12),
  new THREE.Vector3(-0.74, -0.1, 0.08),
  new THREE.Vector3(-0.18, 0.62, 0.02),
];

export const hotCurvePoints = [
  new THREE.Vector3(-0.18, 0.62, 0.02),
  new THREE.Vector3(0.45, 0.28, 0.08),
  new THREE.Vector3(1.1, -0.35, 0.12),
  new THREE.Vector3(1.82, -0.96, 0.16),
];

export const branchCurvePoints = [
  [
    new THREE.Vector3(1.2, -0.38, 0.1),
    new THREE.Vector3(1.65, 0.08, 0.2),
    new THREE.Vector3(2.05, 0.42, 0.1),
  ],
  [
    new THREE.Vector3(1.35, -0.5, 0.1),
    new THREE.Vector3(1.82, -0.5, -0.08),
    new THREE.Vector3(2.18, -0.44, -0.18),
  ],
  [
    new THREE.Vector3(1.45, -0.66, 0.1),
    new THREE.Vector3(1.74, -1.0, 0.08),
    new THREE.Vector3(2.05, -1.26, 0.02),
  ],
];

export const createDefaultFlowCurves = () => ({
  cold: coldCurvePoints,
  hot: hotCurvePoints,
  branches: branchCurvePoints,
});

export const clamp01 = (value) => Math.min(1, Math.max(0, value));

export const mapRange = (value, start, end) => {
  if (end === start) return 0;
  return clamp01((value - start) / (end - start));
};

export const getActiveBoilerChapter = (progress) => {
  const current = boilerChapters.find(
    (chapter) => progress >= chapter.range[0] && progress <= chapter.range[1],
  );

  return current ?? boilerChapters[boilerChapters.length - 1];
};

const assignBoilerSceneState = (target, progress, reducedMotion = false) => {
  const p = reducedMotion ? 1 : clamp01(progress);
  const open = mapRange(p, 0.18, 0.42);
  const cold = mapRange(p, 0.38, 0.58);
  const heating = mapRange(p, 0.58, 0.8);
  const hot = mapRange(p, 0.8, 1);

  target.progress = p;
  target.open = open;
  target.shellOpacity = 1 - open * 0.28;
  target.innerEmphasis = mapRange(p, 0.18, 0.46);
  target.cold = cold;
  target.heating = heating;
  target.hot = hot;
  target.cameraZ = 5.95 - mapRange(p, 0, 0.36) * 0.9 + mapRange(p, 0.78, 1) * 0.68;
  target.cameraY = 0.18 + mapRange(p, 0.12, 0.36) * 0.34 - mapRange(p, 0.58, 0.88) * 0.58;
  target.cameraX = -0.12 + mapRange(p, 0, 0.28) * 0.94 - mapRange(p, 0.3, 0.62) * 1.44 + mapRange(p, 0.68, 1) * 1.84;
  target.lookAtX = -0.1 + mapRange(p, 0.2, 0.48) * 0.26 - mapRange(p, 0.58, 0.86) * 0.28;
  target.lookAtY = mapRange(p, 0.16, 0.42) * 0.22 - mapRange(p, 0.56, 0.9) * 0.56;
  target.modelOrbit = mapRange(p, 0, 0.28) * 0.24 - mapRange(p, 0.38, 0.7) * 0.52 + mapRange(p, 0.74, 1) * 0.7;
  target.rotationY = -0.24 + p * 0.42;

  return target;
};

export const getBoilerSceneState = (progress, reducedMotion = false) => (
  assignBoilerSceneState({}, progress, reducedMotion)
);

export const createBoilerSceneState = () => ({
  progress: 0,
  open: 0,
  shellOpacity: 1,
  innerEmphasis: 0,
  cold: 0,
  heating: 0,
  hot: 0,
  cameraZ: 5.65,
  cameraY: 0.28,
  cameraX: 0.16,
  lookAtX: -0.08,
  lookAtY: 0,
  modelOrbit: 0,
  rotationY: -0.24,
});

export const updateBoilerSceneState = (target, progress, reducedMotion = false) => (
  assignBoilerSceneState(target, progress, reducedMotion)
);
