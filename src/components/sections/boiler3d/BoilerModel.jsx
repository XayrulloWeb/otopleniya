import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  BOILER_PREVIEW_MODEL_URL,
  ENABLE_BOILER_GLB,
  createBoilerSceneState,
  requiredBoilerNodes,
  updateBoilerSceneState,
} from './boilerSceneConfig';
import {
  applyExplodedTransforms,
  auditBoilerModel,
  collectBoilerNodes,
  createBoilerModelFit,
  createFlowPointsFromLocators,
  createInitialTransforms,
  disposeBoilerModel,
  prepareBoilerModelScene,
} from './boilerModelUtils';
import { ProceduralBoilerModel } from './ProceduralBoilerModel';

const canLoadModelUrl = async (url) => {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    if (!response.ok) return { available: false, fileSize: 0 };

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('text/html')) {
      return { available: false, fileSize: 0 };
    }

    return {
      available: true,
      fileSize: Number(response.headers.get('content-length') ?? 0),
    };
  } catch {
    return { available: false, fileSize: 0 };
  }
};

const loadGltf = (loader, url) => new Promise((resolve, reject) => {
  loader.load(url, resolve, undefined, reject);
});

const hasRequiredNodes = (audit) => audit.missingNodes.length === 0;

export const BoilerModel = ({
  progressRef,
  reducedMotion = false,
  isMobile = false,
  useExternalTransform = false,
  onModelReady,
}) => {
  const groupRef = useRef(null);
  const stateRef = useRef(createBoilerSceneState());
  const nodesRef = useRef(null);
  const initialTransformsRef = useRef(null);
  const proceduralNodesRef = useRef({});
  const [scene, setScene] = useState(null);
  const [modelFit, setModelFit] = useState(null);
  const [modelMode, setModelMode] = useState(
    ENABLE_BOILER_GLB ? 'loading' : 'procedural',
  );

  const loader = useMemo(() => new GLTFLoader(), []);

  const setProceduralNode = useCallback((name) => (node) => {
    if (node) {
      proceduralNodesRef.current[name] = node;
    } else {
      delete proceduralNodesRef.current[name];
    }
  }, []);

  useEffect(() => {
    if (!ENABLE_BOILER_GLB) {
      return undefined;
    }

    let cancelled = false;
    let loadedScene = null;

    const loadModel = async () => {
      const candidates = [
        { url: BOILER_PREVIEW_MODEL_URL, mode: 'preview' },
      ];

      for (const candidate of candidates) {
        const { available, fileSize } = await canLoadModelUrl(candidate.url);

        if (!available) {
          if (import.meta.env.DEV) {
            console.info(`[Boiler GLB] ${candidate.url} is not available, skipping.`);
          }
          continue;
        }

        try {
          const gltf = await loadGltf(loader, candidate.url);

          if (cancelled) return;

          loadedScene = gltf.scene;
          const nodes = collectBoilerNodes(loadedScene);
          const fit = createBoilerModelFit(loadedScene, { isMobile });
          const audit = auditBoilerModel({
            scene: loadedScene,
            fileSize,
          });
          prepareBoilerModelScene(loadedScene);

          const isFinalContract = hasRequiredNodes(audit);
          audit.mode = isFinalContract ? candidate.mode : 'preview-without-contract';
          audit.modelUrl = candidate.url;
          audit.boundingBox = fit.box;

          nodesRef.current = nodes;
          initialTransformsRef.current = isFinalContract
            ? createInitialTransforms(nodes)
            : null;

          if (import.meta.env.DEV) {
            console.groupCollapsed('[Boiler GLB audit]');
            console.info('url', candidate.url);
            console.info('mode', audit.mode);
            console.table(audit);
            console.table(audit.nodeNames);
            if (!isFinalContract) {
              console.warn('[Boiler GLB] Preview mode: missing nodes', audit.missingNodes);
            }
            console.groupEnd();
            window.__boilerModelAudit = audit;
          }

          onModelReady?.({
            audit,
            fit,
            mode: audit.mode,
            flowPoints: createFlowPointsFromLocators(nodes),
          });

          setScene(loadedScene);
          setModelFit(fit);
          setModelMode(isFinalContract ? candidate.mode : 'preview');
          return;
        } catch (error) {
          if (import.meta.env.DEV) {
            console.error(
              `[Boiler GLB] Failed to load ${candidate.url}`,
              error,
            );
          }
        }
      }

      if (!cancelled) {
        setModelMode('procedural');
      }
    };

    loadModel();

    return () => {
      cancelled = true;
      if (loadedScene) disposeBoilerModel(loadedScene);
    };
  }, [isMobile, loader, onModelReady]);

  useLayoutEffect(() => {
    if (modelMode !== 'procedural') return;

    const nodes = proceduralNodesRef.current;
    nodesRef.current = nodes;
    initialTransformsRef.current = createInitialTransforms(nodes);

    onModelReady?.({
      audit: {
        fileSize: 0,
        triangles: 0,
        vertices: 0,
        materials: 0,
        textures: 0,
        drawCalls: 0,
        nodeNames: Object.keys(nodes).sort(),
        missingNodes: [],
        missingLocators: [],
        mode: 'procedural',
      },
      fit: null,
      mode: 'procedural',
      flowPoints: null,
    });
  }, [modelMode, onModelReady]);

  useFrame(() => {
    const model = groupRef.current;
    const nodes = nodesRef.current;
    const initialTransforms = initialTransformsRef.current;
    if (!model || !nodes) return;

    const state = updateBoilerSceneState(
      stateRef.current,
      progressRef.current,
      reducedMotion,
    );

    if (!useExternalTransform) {
      model.rotation.y = state.rotationY;
      model.rotation.x = -0.05 + state.open * 0.04;
    }

    if (initialTransforms) {
      applyExplodedTransforms({
        nodes,
        initialTransforms,
        state,
      });
    }

    const heatExchanger = nodes.HeatExchanger;
    const controlModule = nodes.ControlModule;

    if (heatExchanger?.material?.emissive) {
      heatExchanger.material.emissiveIntensity = 0.08 + state.heating * 0.72;
    }

    if (controlModule?.material?.emissive) {
      controlModule.material.emissiveIntensity = 0.08 + state.hot * 0.18;
    }
  });

  if (modelMode === 'procedural') {
    return (
      <ProceduralBoilerModel
        ref={groupRef}
        isMobile={isMobile}
        setNodeRef={setProceduralNode}
      />
    );
  }

  if (!scene) return null;

  return (
    <primitive
      ref={groupRef}
      object={scene}
      scale={useExternalTransform ? 1 : modelFit?.scale ?? (isMobile ? 0.58 : 0.82)}
      position={useExternalTransform ? [0, 0, 0] : modelFit?.position ?? (isMobile ? [0.48, -0.96, 0] : [1.35, -0.04, 0])}
    />
  );
};

export { requiredBoilerNodes };

export default BoilerModel;
