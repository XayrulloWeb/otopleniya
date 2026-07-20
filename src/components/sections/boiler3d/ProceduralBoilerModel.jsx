import { forwardRef } from 'react';

const shellMaterial = {
  color: '#17191B',
  roughness: 0.68,
  metalness: 0.42,
};

const graphiteMaterial = {
  color: '#111315',
  roughness: 0.64,
  metalness: 0.34,
};

const copperMaterial = {
  color: '#63351F',
  roughness: 0.55,
  metalness: 0.65,
};

const activeCopperMaterial = {
  color: '#A85A2B',
  roughness: 0.48,
  metalness: 0.65,
  emissive: '#6D2B0D',
  emissiveIntensity: 0.28,
};

const coldMaterial = {
  color: '#17365D',
  roughness: 0.5,
  metalness: 0.36,
  emissive: '#4A8FE7',
  emissiveIntensity: 0.12,
};

export const ProceduralBoilerModel = forwardRef(({
  isMobile = false,
  setNodeRef,
}, ref) => {
  const scale = isMobile ? 0.72 : 1.08;
  const position = isMobile ? [0.35, -0.98, 0] : [1.55, -0.08, 0];

  return (
    <group ref={ref} scale={scale} position={position}>
      <mesh
        name="OuterShell"
        ref={setNodeRef('OuterShell')}
        position={[0, 0, -0.04]}
      >
        <boxGeometry args={[1.64, 2.34, 0.38]} />
        <meshStandardMaterial {...shellMaterial} />
      </mesh>

      <mesh
        name="FrontCover"
        ref={setNodeRef('FrontCover')}
        position={[0, 0, 0.22]}
      >
        <boxGeometry args={[1.46, 2.1, 0.08]} />
        <meshStandardMaterial {...shellMaterial} color="#202326" />
      </mesh>

      <group name="FrontPanelFrame" position={[0, 0, 0.285]}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[1.22, 0.025, 0.018]} />
          <meshStandardMaterial color="#3A3E42" roughness={0.58} metalness={0.48} />
        </mesh>
        <mesh position={[0, -1.0, 0]}>
          <boxGeometry args={[1.22, 0.025, 0.018]} />
          <meshStandardMaterial color="#3A3E42" roughness={0.58} metalness={0.48} />
        </mesh>
        <mesh position={[-0.62, 0, 0]}>
          <boxGeometry args={[0.025, 1.9, 0.018]} />
          <meshStandardMaterial color="#3A3E42" roughness={0.58} metalness={0.48} />
        </mesh>
        <mesh position={[0.62, 0, 0]}>
          <boxGeometry args={[0.025, 1.9, 0.018]} />
          <meshStandardMaterial color="#3A3E42" roughness={0.58} metalness={0.48} />
        </mesh>
      </group>

      <group name="VentSlots" position={[0.32, -0.72, 0.295]}>
        {[-0.18, -0.09, 0, 0.09, 0.18].map((offset) => (
          <mesh key={offset} position={[offset, 0, 0]}>
            <boxGeometry args={[0.045, 0.28, 0.014]} />
            <meshStandardMaterial color="#070809" roughness={0.7} metalness={0.2} />
          </mesh>
        ))}
      </group>

      <group name="FrontCoverMarks" position={[-0.34, 0.52, 0.295]}>
        <mesh>
          <boxGeometry args={[0.28, 0.16, 0.012]} />
          <meshStandardMaterial color="#0B0F12" roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.02, 0.008]}>
          <boxGeometry args={[0.18, 0.018, 0.006]} />
          <meshBasicMaterial color="#4A8FE7" transparent opacity={0.72} />
        </mesh>
      </group>

      <mesh
        name="LeftPanel"
        ref={setNodeRef('LeftPanel')}
        position={[-0.84, 0, 0.02]}
      >
        <boxGeometry args={[0.12, 2.18, 0.32]} />
        <meshStandardMaterial {...shellMaterial} />
      </mesh>

      <mesh
        name="RightPanel"
        ref={setNodeRef('RightPanel')}
        position={[0.84, 0, 0.02]}
      >
        <boxGeometry args={[0.12, 2.18, 0.32]} />
        <meshStandardMaterial {...shellMaterial} />
      </mesh>

      <mesh
        name="TopPanel"
        ref={setNodeRef('TopPanel')}
        position={[0, 1.18, 0.02]}
      >
        <boxGeometry args={[1.6, 0.12, 0.32]} />
        <meshStandardMaterial {...shellMaterial} />
      </mesh>

      <mesh
        name="HeatExchanger"
        ref={setNodeRef('HeatExchanger')}
        position={[-0.2, 0.48, 0.28]}
      >
        <boxGeometry args={[0.78, 0.3, 0.12]} />
        <meshStandardMaterial
          {...activeCopperMaterial}
          emissive="#D68A43"
          emissiveIntensity={0.08}
        />
      </mesh>

      <group name="HeatExchangerCoils" position={[-0.2, 0.49, 0.39]}>
        {[-0.3, -0.15, 0, 0.15, 0.3].map((offset) => (
          <mesh key={offset} position={[offset, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.42, 14]} />
            <meshStandardMaterial {...activeCopperMaterial} />
          </mesh>
        ))}
      </group>

      <mesh
        name="Pump"
        ref={setNodeRef('Pump')}
        position={[-0.26, -0.42, 0.28]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.22, 0.22, 0.18, 24]} />
        <meshStandardMaterial {...graphiteMaterial} />
      </mesh>
      <mesh position={[-0.26, -0.42, 0.39]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.018, 8, 28]} />
        <meshStandardMaterial color="#3F454A" roughness={0.5} metalness={0.45} />
      </mesh>

      <mesh
        name="Collector"
        ref={setNodeRef('Collector')}
        position={[0.58, -0.72, 0.28]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.08, 0.08, 0.72, 18]} />
        <meshStandardMaterial {...copperMaterial} />
      </mesh>

      <group name="CollectorValves" position={[0.58, -0.72, 0.38]}>
        {[-0.26, 0, 0.26].map((offset) => (
          <mesh key={offset} position={[0, offset, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.08, 12]} />
            <meshStandardMaterial {...activeCopperMaterial} />
          </mesh>
        ))}
      </group>

      <mesh
        name="ControlModule"
        ref={setNodeRef('ControlModule')}
        position={[0.45, 0.5, 0.3]}
      >
        <boxGeometry args={[0.36, 0.28, 0.12]} />
        <meshStandardMaterial
          {...graphiteMaterial}
          emissive="#D68A43"
          emissiveIntensity={0.08}
        />
      </mesh>

      <group name="InternalPipes" ref={setNodeRef('InternalPipes')}>
        <mesh position={[-0.68, -0.95, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.52, 14]} />
          <meshStandardMaterial {...copperMaterial} />
        </mesh>
        <mesh position={[0.26, -0.14, 0.28]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.8, 14]} />
          <meshStandardMaterial {...copperMaterial} />
        </mesh>
        <mesh position={[0.1, 0.28, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.58, 14]} />
          <meshStandardMaterial {...copperMaterial} />
        </mesh>
        <mesh position={[-0.47, 0.15, 0.32]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[0.035, 0.035, 0.66, 14]} />
          <meshStandardMaterial {...copperMaterial} />
        </mesh>
        <mesh position={[0.42, -0.38, 0.32]} rotation={[0, 0, 0.56]}>
          <cylinderGeometry args={[0.034, 0.034, 0.58, 14]} />
          <meshStandardMaterial {...copperMaterial} />
        </mesh>
      </group>

      <mesh
        name="ColdPipe"
        ref={setNodeRef('ColdPipe')}
        position={[-1.15, -1.08, 0.22]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.065, 0.065, 0.78, 18]} />
        <meshStandardMaterial {...coldMaterial} />
      </mesh>
      <mesh position={[-0.78, -1.08, 0.22]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.08, 0.018, 8, 22]} />
        <meshStandardMaterial color="#2E5F9C" roughness={0.48} metalness={0.45} />
      </mesh>

      <mesh
        name="HotPipe"
        ref={setNodeRef('HotPipe')}
        position={[1.16, -0.88, 0.22]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.068, 0.068, 0.82, 18]} />
        <meshStandardMaterial {...copperMaterial} />
      </mesh>
      <mesh position={[0.78, -0.88, 0.22]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.085, 0.018, 8, 22]} />
        <meshStandardMaterial {...activeCopperMaterial} />
      </mesh>
    </group>
  );
});

ProceduralBoilerModel.displayName = 'ProceduralBoilerModel';

export default ProceduralBoilerModel;
