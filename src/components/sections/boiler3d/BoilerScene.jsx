import { useCallback, useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { BoilerModel } from './BoilerModel';
import {
  boilerPreviewTransform,
  createBoilerSceneState,
  updateBoilerSceneState,
} from './boilerSceneConfig';

const desktopLookAtTarget = new Vector3(...boilerPreviewTransform.desktop.lookAtBase);
const mobileLookAtTarget = new Vector3(...boilerPreviewTransform.mobile.lookAtBase);

export const BoilerScene = ({
  progressRef,
  invalidateRef,
  reducedMotion = false,
  isMobile = false,
  onModelAudit,
}) => {
  const { camera, invalidate } = useThree();
  const presentationRef = useRef(null);
  const normalizedSystemRef = useRef(null);
  const lookAtRef = useRef(new Vector3());
  const dragRef = useRef({
    active: false,
    pointerId: null,
    x: 0,
    orbit: 0,
  });
  const stateRef = useRef(createBoilerSceneState());
  const [modelMeta, setModelMeta] = useState({
    mode: 'loading',
    fit: null,
  });

  const handleModelReady = useCallback(({
    audit,
    fit,
    mode,
  }) => {
    setModelMeta({
      mode: mode ?? audit?.mode ?? 'procedural',
      fit: fit ?? null,
    });
    onModelAudit?.(audit);
    invalidate();
  }, [invalidate, onModelAudit]);

  useEffect(() => {
    invalidateRef.current = invalidate;

    return () => {
      if (invalidateRef.current === invalidate) {
        invalidateRef.current = null;
      }
    };
  }, [invalidate, invalidateRef]);

  useFrame(() => {
    const state = updateBoilerSceneState(
      stateRef.current,
      progressRef.current,
      reducedMotion,
    );
    const isPreviewModel = modelMeta.mode?.startsWith('preview');
    const fit = modelMeta.fit;

    const lookAtTarget = lookAtRef.current;

    if (isMobile) {
      lookAtTarget.set(
        mobileLookAtTarget.x,
        mobileLookAtTarget.y + state.lookAtY * 0.45,
        mobileLookAtTarget.z,
      );
      camera.position.set(
        0.34 + state.cameraX * 0.18,
        state.cameraY + 0.42,
        state.cameraZ + 2.05,
      );
    } else {
      lookAtTarget.set(
        desktopLookAtTarget.x + state.lookAtX,
        desktopLookAtTarget.y + state.lookAtY,
        desktopLookAtTarget.z,
      );
      camera.position.set(state.cameraX, state.cameraY, state.cameraZ);
    }

    camera.lookAt(lookAtTarget);
    camera.updateProjectionMatrix();

    if (isPreviewModel && fit && presentationRef.current && normalizedSystemRef.current) {
      const presentation = fit.presentation;
      presentationRef.current.position.set(...presentation.position);
      presentationRef.current.rotation.set(
        presentation.rotation[0],
        presentation.rotation[1] + state.modelOrbit + dragRef.current.orbit,
        presentation.rotation[2],
      );
      presentationRef.current.scale.setScalar(presentation.scale);
      normalizedSystemRef.current.position.set(...fit.position);
      normalizedSystemRef.current.scale.setScalar(fit.scale);
    } else if (presentationRef.current && normalizedSystemRef.current) {
      presentationRef.current.position.set(0, 0, 0);
      presentationRef.current.rotation.set(0, 0, 0);
      presentationRef.current.scale.setScalar(1);
      normalizedSystemRef.current.position.set(0, 0, 0);
      normalizedSystemRef.current.scale.setScalar(1);
    }
  });

  const isPreviewModel = modelMeta.mode?.startsWith('preview');

  const handlePointerDown = useCallback((event) => {
    event.stopPropagation();
    dragRef.current.active = true;
    dragRef.current.pointerId = event.pointerId;
    dragRef.current.x = event.clientX;
    event.target.setPointerCapture?.(event.pointerId);
  }, []);

  const handlePointerMove = useCallback((event) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== event.pointerId) return;

    event.stopPropagation();
    const deltaX = event.clientX - dragRef.current.x;
    dragRef.current.x = event.clientX;
    dragRef.current.orbit += deltaX * 0.004;
    dragRef.current.orbit = Math.max(-0.85, Math.min(0.85, dragRef.current.orbit));
    invalidate();
  }, [invalidate]);

  const handlePointerUp = useCallback((event) => {
    if (dragRef.current.pointerId !== event.pointerId) return;

    event.stopPropagation();
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    event.target.releasePointerCapture?.(event.pointerId);
  }, []);

  return (
    <>
      <color attach="background" args={['#050505']} />
      <ambientLight color="#DCE6F0" intensity={0.34} />
      <directionalLight position={[-5, 6, 5]} intensity={2.65} color="#E7B181" />
      <directionalLight position={[4, -1, 5]} intensity={1.8} color="#8CB9E8" />
      <pointLight position={[4, 2, 3]} intensity={12} color="#C87535" distance={9} />
      <pointLight position={[-2.6, -1.2, 2.2]} intensity={1.8} color="#4A8FE7" distance={4.8} />

      <group
        ref={presentationRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <group ref={normalizedSystemRef}>
          <BoilerModel
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            useExternalTransform={isPreviewModel}
            onModelReady={handleModelReady}
          />
        </group>
      </group>
    </>
  );
};

export default BoilerScene;
