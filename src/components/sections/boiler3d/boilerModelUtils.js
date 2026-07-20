import * as THREE from 'three';
import {
  boilerFlowLocators,
  boilerModelMaterialPalette,
  boilerPreviewTransform,
  createDefaultFlowCurves,
  requiredBoilerNodes,
} from './boilerSceneConfig';

const clayMaterial = new THREE.MeshStandardMaterial({
  color: '#B8B0A6',
  roughness: 0.76,
  metalness: 0.16,
});

const previewMaterial = new THREE.MeshStandardMaterial({
  color: '#3A3732',
  roughness: 0.5,
  metalness: 0.48,
  emissive: '#18120E',
  emissiveIntensity: 0.18,
});

const materialByRole = {
  shell: new THREE.MeshStandardMaterial({
    color: boilerModelMaterialPalette.shell,
    roughness: 0.58,
    metalness: 0.46,
  }),
  graphite: new THREE.MeshStandardMaterial({
    color: boilerModelMaterialPalette.graphite,
    roughness: 0.64,
    metalness: 0.34,
  }),
  copper: new THREE.MeshStandardMaterial({
    color: boilerModelMaterialPalette.copper,
    roughness: 0.48,
    metalness: 0.55,
  }),
  heat: new THREE.MeshStandardMaterial({
    color: '#4A2B18',
    roughness: 0.44,
    metalness: 0.42,
    emissive: new THREE.Color(boilerModelMaterialPalette.hot),
    emissiveIntensity: 0,
  }),
  cold: new THREE.MeshStandardMaterial({
    color: boilerModelMaterialPalette.cold,
    roughness: 0.5,
    metalness: 0.36,
    emissive: new THREE.Color('#4A8FE7'),
    emissiveIntensity: 0.12,
  }),
};

const getMaterialRole = (name) => {
  if (/frontcover|leftpanel|rightpanel|toppanel|outershell/i.test(name)) return 'shell';
  if (/heatexchanger|collector|hotpipe/i.test(name)) return 'copper';
  if (/pump|controlmodule/i.test(name)) return 'graphite';
  if (/coldpipe/i.test(name)) return 'cold';
  if (/internalpipes/i.test(name)) return 'copper';
  return 'clay';
};

const countTriangles = (geometry) => {
  if (!geometry) return 0;
  if (geometry.index) return geometry.index.count / 3;
  const position = geometry.attributes?.position;
  return position ? position.count / 3 : 0;
};

export const auditBoilerModel = ({ scene, fileSize = 0 }) => {
  const nodes = {};
  const materials = new Set();
  const textures = new Set();
  let vertices = 0;
  let triangles = 0;
  let drawCalls = 0;

  scene.traverse((object) => {
    if (object.name) nodes[object.name] = object;

    if (!object.isMesh) return;

    drawCalls += 1;
    vertices += object.geometry?.attributes?.position?.count ?? 0;
    triangles += countTriangles(object.geometry);

    const objectMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    objectMaterials.forEach((material) => {
      if (!material) return;
      materials.add(material.name || material.uuid);

      Object.values(material).forEach((value) => {
        if (value?.isTexture) {
          textures.add(value.name || value.uuid);
        }
      });
    });
  });

  const missingNodes = requiredBoilerNodes.filter((name) => !nodes[name]);
  const missingLocators = boilerFlowLocators.filter((name) => !nodes[name]);

  return {
    fileSize,
    triangles: Math.round(triangles),
    vertices,
    materials: materials.size,
    textures: textures.size,
    drawCalls,
    nodeNames: Object.keys(nodes).sort(),
    missingNodes,
    missingLocators,
  };
};

export const prepareBoilerModelScene = (scene, { clay = false } = {}) => {
  scene.traverse((object) => {
    object.castShadow = false;
    object.receiveShadow = false;
    object.frustumCulled = true;

    if (!object.isMesh) return;

    const role = getMaterialRole(object.name);
    object.material = clay
      ? clayMaterial
      : materialByRole[role] ?? previewMaterial;
  });
};

export const createBoilerModelFit = (scene, { isMobile = false } = {}) => {
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();

  box.getSize(size);
  box.getCenter(center);

  scene.position.sub(center);

  const maxDimension = Math.max(size.x, size.y, size.z, 0.001);
  const targetSize = isMobile ? 1.38 : 2.08;
  const previewTransform = isMobile
    ? boilerPreviewTransform.mobile
    : boilerPreviewTransform.desktop;

  return {
    scale: targetSize / maxDimension,
    position: isMobile ? [0, -0.54, 0] : [0, 0.02, 0],
    presentation: {
      position: previewTransform.position,
      rotation: previewTransform.rotation,
      scale: previewTransform.scale,
    },
    box: {
      width: size.x,
      height: size.y,
      depth: size.z,
      maxDimension,
    },
  };
};

export const collectBoilerNodes = (scene) => {
  const nodes = {};
  scene.traverse((object) => {
    if (object.name) nodes[object.name] = object;
  });
  return nodes;
};

export const createInitialTransforms = (nodes) => {
  const transformFor = (node) => {
    if (!node) return null;

    return {
      position: node.position.clone(),
      rotation: node.rotation.clone(),
      scale: node.scale.clone(),
    };
  };

  return {
    frontCover: transformFor(nodes.FrontCover),
    leftPanel: transformFor(nodes.LeftPanel),
    rightPanel: transformFor(nodes.RightPanel),
    topPanel: transformFor(nodes.TopPanel),
  };
};

export const applyExplodedTransforms = ({ nodes, initialTransforms, state }) => {
  const open = state.open;
  const panelOpen = state.innerEmphasis;

  if (nodes.FrontCover && initialTransforms.frontCover) {
    nodes.FrontCover.position.copy(initialTransforms.frontCover.position);
    nodes.FrontCover.rotation.copy(initialTransforms.frontCover.rotation);
    nodes.FrontCover.position.z += open * 0.42;
    nodes.FrontCover.position.x -= open * 0.92;
    nodes.FrontCover.position.y += open * 0.08;
    nodes.FrontCover.rotation.y -= open * 0.5;
  }

  if (nodes.LeftPanel && initialTransforms.leftPanel) {
    nodes.LeftPanel.position.copy(initialTransforms.leftPanel.position);
    nodes.LeftPanel.position.x -= panelOpen * 0.55;
  }

  if (nodes.RightPanel && initialTransforms.rightPanel) {
    nodes.RightPanel.position.copy(initialTransforms.rightPanel.position);
    nodes.RightPanel.position.x += panelOpen * 0.55;
  }

  if (nodes.TopPanel && initialTransforms.topPanel) {
    nodes.TopPanel.position.copy(initialTransforms.topPanel.position);
    nodes.TopPanel.position.y += state.innerEmphasis * 0.35;
  }
};

const readWorldPoint = (node, target) => {
  if (!node) return null;
  node.getWorldPosition(target);
  return target.clone();
};

export const createFlowPointsFromLocators = (nodes) => {
  const scratch = new THREE.Vector3();

  const cold = [
    readWorldPoint(nodes.FlowCold_In, scratch),
    readWorldPoint(nodes.FlowCold_Mid, scratch),
    readWorldPoint(nodes.FlowCold_HeatExchanger, scratch),
  ].filter(Boolean);

  const hotShared = [
    readWorldPoint(nodes.FlowHot_Start, scratch),
    readWorldPoint(nodes.FlowHot_Collector, scratch),
  ].filter(Boolean);

  const hotFloor = readWorldPoint(nodes.FlowHot_Floor, scratch);
  const hotRadiators = readWorldPoint(nodes.FlowHot_Radiators, scratch);
  const hotWater = readWorldPoint(nodes.FlowHot_Water, scratch);

  const defaults = createDefaultFlowCurves();

  if (cold.length < 2 || hotShared.length < 2) {
    return defaults;
  }

  const branches = [
    hotFloor ? [...hotShared, hotFloor] : null,
    hotRadiators ? [...hotShared, hotRadiators] : null,
    hotWater ? [...hotShared, hotWater] : null,
  ].filter(Boolean);

  return {
    cold,
    hot: hotFloor ? [...hotShared, hotFloor] : [...hotShared],
    branches: branches.length ? branches : defaults.branches,
  };
};

export const disposeBoilerModel = (scene) => {
  scene.traverse((object) => {
    if (!object.isMesh) return;
    object.geometry?.dispose?.();
  });
};
