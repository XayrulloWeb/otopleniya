import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBoilerSceneState,
  createDefaultFlowCurves,
  updateBoilerSceneState,
} from './boilerSceneConfig';

const coldColor = new THREE.Color('#3B8FF0');
const hotColor = new THREE.Color('#E58A3A');
const amberColor = new THREE.Color('#D66F24');

const createPreviewFlowCurves = () => ({
  cold: [
    new THREE.Vector3(-0.36, -0.54, 0.18),
    new THREE.Vector3(-0.31, -0.38, 0.17),
    new THREE.Vector3(-0.23, -0.18, 0.15),
    new THREE.Vector3(-0.14, 0.06, 0.12),
    new THREE.Vector3(-0.03, 0.3, 0.08),
  ],
  hot: [
    new THREE.Vector3(0.02, 0.24, 0.08),
    new THREE.Vector3(0.04, 0.04, 0.1),
    new THREE.Vector3(0.06, -0.18, 0.1),
    new THREE.Vector3(0.08, -0.4, 0.08),
  ],
  branches: [
    [
      new THREE.Vector3(0.08, -0.4, 0.08),
      new THREE.Vector3(0.0, -0.5, 0.04),
      new THREE.Vector3(-0.12, -0.55, -0.02),
      new THREE.Vector3(-0.24, -0.55, -0.08),
    ],
    [
      new THREE.Vector3(0.08, -0.4, 0.08),
      new THREE.Vector3(0.0, -0.52, 0.0),
      new THREE.Vector3(-0.04, -0.62, -0.1),
      new THREE.Vector3(-0.14, -0.65, -0.18),
    ],
    [
      new THREE.Vector3(0.08, -0.4, 0.08),
      new THREE.Vector3(0.06, -0.54, -0.02),
      new THREE.Vector3(0.02, -0.65, -0.14),
      new THREE.Vector3(-0.06, -0.69, -0.26),
    ],
  ],
});

const updateInstances = ({
  mesh,
  curve,
  progress,
  count,
  dummy,
  tempPoint,
  phaseOffset = 0,
  baseScale = 1,
}) => {
  if (!mesh) return;

  mesh.visible = progress > 0.03;
  const activeCount = Math.max(0, Math.floor(count * progress));

  for (let index = 0; index < count; index += 1) {
    const offset = index / count;
    const particleProgress = (progress + offset + phaseOffset) % 1;
    const variation = 0.78 + (index % 3) * 0.1;
    const scale = index < activeCount ? baseScale * variation : 0.001;

    curve.getPointAt(particleProgress, tempPoint);
    dummy.position.copy(tempPoint);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();

    mesh.setMatrixAt(index, dummy.matrix);
  }

  mesh.instanceMatrix.needsUpdate = true;
};

export const WaterFlow = ({
  progressRef,
  reducedMotion = false,
  isMobile = false,
  flowPoints = null,
  isPreviewModel = false,
}) => {
  const coldRef = useRef(null);
  const hotRef = useRef(null);
  const branchRefs = useRef([]);
  const coldLineMaterialRef = useRef(null);
  const hotLineMaterialRef = useRef(null);
  const branchLineMaterialRefs = useRef([]);
  const hotMaterialRef = useRef(null);
  const branchMaterialRefs = useRef([]);
  const particleCount = isMobile ? 7 : 14;
  const stateRef = useRef(createBoilerSceneState());

  const scratch = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      tempPoint: new THREE.Vector3(),
      warmColor: new THREE.Color('#3B8FF0'),
      transitionColor: new THREE.Color('#7D4E9D'),
    }),
    [],
  );

  const curves = useMemo(() => {
    const points = flowPoints ?? (isPreviewModel ? createPreviewFlowCurves() : createDefaultFlowCurves());

    return {
      cold: new THREE.CatmullRomCurve3(points.cold),
      hot: new THREE.CatmullRomCurve3(points.hot),
      branches: points.branches.map((branchPoints) => new THREE.CatmullRomCurve3(branchPoints)),
    };
  }, [flowPoints, isPreviewModel]);

  useFrame(() => {
    const state = updateBoilerSceneState(
      stateRef.current,
      progressRef.current,
      reducedMotion,
    );
    const coldProgress = reducedMotion ? 0 : state.cold * (1 - Math.max(state.heating, state.hot));
    const heatingProgress = reducedMotion ? 1 : Math.max(state.heating, state.hot);
    const hotProgress = reducedMotion ? 1 : Math.max(state.heating * 0.78, state.hot);

    scratch.warmColor
      .copy(coldColor)
      .lerp(scratch.transitionColor, Math.min(1, heatingProgress * 0.9))
      .lerp(amberColor, Math.min(1, heatingProgress * 1.2))
      .lerp(hotColor, Math.max(0, (heatingProgress - 0.68) / 0.32));

    if (coldLineMaterialRef.current) {
      coldLineMaterialRef.current.opacity = Math.min(0.62, coldProgress * 0.62);
    }

    if (hotLineMaterialRef.current) {
      hotLineMaterialRef.current.color.copy(scratch.warmColor);
      hotLineMaterialRef.current.opacity = Math.min(0.72, hotProgress * 0.72);
    }

    branchLineMaterialRefs.current.forEach((material, index) => {
      if (!material) return;
      const branchProgress = Math.max(0, Math.min(1, (hotProgress - index * 0.18) / 0.6));
      material.opacity = Math.min(0.46, branchProgress * 0.46);
    });

    if (hotMaterialRef.current) {
      hotMaterialRef.current.color.copy(scratch.warmColor);
      hotMaterialRef.current.opacity = 0.5 + heatingProgress * 0.42;
    }

    branchMaterialRefs.current.forEach((material) => {
      if (!material) return;
      material.color.copy(hotColor);
      material.opacity = 0.58 + hotProgress * 0.22;
    });

    updateInstances({
      mesh: coldRef.current,
      curve: curves.cold,
      progress: coldProgress,
      count: particleCount,
      dummy: scratch.dummy,
      tempPoint: scratch.tempPoint,
      baseScale: isPreviewModel ? 0.9 : 1,
    });

    updateInstances({
      mesh: hotRef.current,
      curve: curves.hot,
      progress: hotProgress,
      count: particleCount,
      dummy: scratch.dummy,
      tempPoint: scratch.tempPoint,
      phaseOffset: 0.18,
      baseScale: isPreviewModel ? 0.9 : 1,
    });

    branchRefs.current.forEach((mesh, index) => {
      const branchProgress = Math.max(0, Math.min(1, (hotProgress - index * 0.18) / 0.6));

      updateInstances({
        mesh,
        curve: curves.branches[index],
        progress: reducedMotion ? 1 : branchProgress,
        count: Math.max(4, Math.floor(particleCount / 2)),
        dummy: scratch.dummy,
        tempPoint: scratch.tempPoint,
        phaseOffset: index * 0.14,
        baseScale: isPreviewModel ? 0.82 : 0.92,
      });
    });
  });

  const groupProps = isPreviewModel
    ? {}
    : {
      scale: isMobile ? 0.72 : 1.08,
      position: isMobile ? [0.35, -0.98, 0] : [1.55, -0.08, 0],
    };

  return (
    <group {...groupProps}>
      <mesh renderOrder={10}>
        <tubeGeometry args={[curves.cold, 56, isPreviewModel ? 0.0045 : 0.009, 8, false]} />
        <meshBasicMaterial
          ref={coldLineMaterialRef}
          color={coldColor}
          toneMapped={false}
          depthWrite={false}
          depthTest={false}
          transparent
          opacity={0}
        />
      </mesh>

      <mesh renderOrder={10}>
        <tubeGeometry args={[curves.hot, 56, isPreviewModel ? 0.0042 : 0.01, 8, false]} />
        <meshBasicMaterial
          ref={hotLineMaterialRef}
          color={hotColor}
          toneMapped={false}
          depthWrite={false}
          depthTest={false}
          transparent
          opacity={0}
        />
      </mesh>

      {curves.branches.map((curve, index) => (
        <mesh key={`branch-line-${index}`} renderOrder={10}>
          <tubeGeometry args={[curve, 44, isPreviewModel ? 0.0036 : 0.008, 8, false]} />
          <meshBasicMaterial
            ref={(node) => {
              branchLineMaterialRefs.current[index] = node;
            }}
            color={hotColor}
            toneMapped={false}
            depthWrite={false}
            depthTest={false}
            transparent
            opacity={0}
          />
        </mesh>
      ))}

      <instancedMesh ref={coldRef} args={[null, null, particleCount]}>
        <sphereGeometry args={[isPreviewModel ? 0.007 : 0.015, 8, 8]} />
        <meshBasicMaterial
          color={coldColor}
          toneMapped={false}
          depthWrite={false}
          transparent
          opacity={0.9}
        />
      </instancedMesh>

      <instancedMesh ref={hotRef} args={[null, null, particleCount]}>
        <sphereGeometry args={[isPreviewModel ? 0.0065 : 0.016, 8, 8]} />
        <meshBasicMaterial
          ref={hotMaterialRef}
          color={hotColor}
          toneMapped={false}
          depthWrite={false}
          transparent
          opacity={0.92}
        />
      </instancedMesh>

      {curves.branches.map((curve, index) => (
        <instancedMesh
          key={`branch-${index}`}
          ref={(node) => {
            branchRefs.current[index] = node;
          }}
          args={[null, null, Math.max(4, Math.floor(particleCount / 2))]}
        >
          <sphereGeometry args={[isPreviewModel ? 0.0058 : 0.014, 8, 8]} />
          <meshBasicMaterial
            ref={(node) => {
              branchMaterialRefs.current[index] = node;
            }}
            color={hotColor}
            toneMapped={false}
            depthWrite={false}
            transparent
            opacity={0.86}
          />
        </instancedMesh>
      ))}
    </group>
  );
};

export default WaterFlow;
