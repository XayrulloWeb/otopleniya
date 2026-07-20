import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { BoilerFallback } from './BoilerFallback';
import { BoilerScene } from './BoilerScene';

export const BoilerCanvas = ({
  progressRef,
  invalidateRef,
  reducedMotion = false,
  isSceneVisible = true,
}) => {
  const [canvasElement, setCanvasElement] = useState(null);
  const [contextLost, setContextLost] = useState(false);
  const [modelAudit, setModelAudit] = useState(null);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  useEffect(() => {
    if (!canvasElement) return undefined;

    const handleContextLost = (event) => {
      event.preventDefault();
      setContextLost(true);
    };

    const handleContextRestored = () => {
      setContextLost(false);
      if (isSceneVisible) {
        requestAnimationFrame(() => invalidateRef.current?.());
      }
    };

    canvasElement.addEventListener('webglcontextlost', handleContextLost);
    canvasElement.addEventListener('webglcontextrestored', handleContextRestored);

    return () => {
      canvasElement.removeEventListener('webglcontextlost', handleContextLost);
      canvasElement.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, [canvasElement, invalidateRef, isSceneVisible]);

  if (contextLost) {
    return (
      <BoilerFallback
        contextLost={contextLost}
        modelAudit={modelAudit}
      />
    );
  }

  return (
    <Canvas
      className="cursor-grab active:cursor-grabbing"
      dpr={isMobile ? 1 : [1, 1.5]}
      frameloop="demand"
      camera={{
        position: [0, 0.2, 5.5],
        fov: 35,
      }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      }}
      fallback={<BoilerFallback webglUnavailable />}
      onCreated={({ gl, invalidate }) => {
        gl.shadowMap.enabled = false;
        setCanvasElement(gl.domElement);
        invalidateRef.current = invalidate;
        if (isSceneVisible) invalidate();
      }}
    >
      <BoilerScene
        progressRef={progressRef}
        invalidateRef={invalidateRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        isSceneVisible={isSceneVisible}
        onModelAudit={setModelAudit}
      />
    </Canvas>
  );
};

export default BoilerCanvas;
