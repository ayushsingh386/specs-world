import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Environment } from "@react-three/drei";
import * as THREE from "three";

const GlassesMesh = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.05;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={1.5}>
      <group ref={groupRef}>
        {/* Left lens frame */}
        <mesh position={[-0.55, 0, 0]}>
          <torusGeometry args={[0.4, 0.05, 16, 48]} />
          <meshStandardMaterial
            color="#4466ff"
            metalness={0.8}
            roughness={0.15}
            envMapIntensity={2}
          />
        </mesh>

        {/* Left lens */}
        <mesh position={[-0.55, 0, 0]}>
          <circleGeometry args={[0.38, 48]} />
          <meshPhysicalMaterial
            color="#88aaff"
            transparent
            opacity={0.15}
            roughness={0}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0}
          />
        </mesh>

        {/* Right lens frame */}
        <mesh position={[0.55, 0, 0]}>
          <torusGeometry args={[0.4, 0.05, 16, 48]} />
          <meshStandardMaterial
            color="#4466ff"
            metalness={0.8}
            roughness={0.15}
            envMapIntensity={2}
          />
        </mesh>

        {/* Right lens */}
        <mesh position={[0.55, 0, 0]}>
          <circleGeometry args={[0.38, 48]} />
          <meshPhysicalMaterial
            color="#88aaff"
            transparent
            opacity={0.15}
            roughness={0}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0}
          />
        </mesh>

        {/* Bridge */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
          <meshStandardMaterial color="#4466ff" metalness={0.8} roughness={0.15} />
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
            <meshStandardMaterial color="#4466ff" metalness={0.8} roughness={0.15} />
          </mesh>
        </mesh>

        {/* Left temple */}
        <mesh position={[-1.05, 0, -0.15]} rotation={[0, -0.3, 0]}>
          <boxGeometry args={[0.15, 0.05, 0.5]} />
          <meshStandardMaterial color="#4466ff" metalness={0.8} roughness={0.15} />
        </mesh>

        {/* Right temple */}
        <mesh position={[1.05, 0, -0.15]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.15, 0.05, 0.5]} />
          <meshStandardMaterial color="#4466ff" metalness={0.8} roughness={0.15} />
        </mesh>
      </group>
    </Float>
  );
};

const FloatingOrbs = () => {
  const orbs = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        position: [
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 3 - 2,
        ] as [number, number, number],
        scale: 0.15 + Math.random() * 0.3,
        speed: 0.5 + Math.random() * 1.5,
        color: ["#4466ff", "#8855ff", "#44ccbb"][i % 3],
      })),
    []
  );

  return (
    <>
      {orbs.map((orb, i) => (
        <Float key={i} speed={orb.speed} rotationIntensity={0.4} floatIntensity={2}>
          <mesh position={orb.position} scale={orb.scale}>
            <sphereGeometry args={[1, 32, 32]} />
            <MeshDistortMaterial
              color={orb.color}
              transparent
              opacity={0.4}
              distort={0.4}
              speed={2}
              roughness={0}
              metalness={0.8}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
};

const Scene3D = () => {
  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
      <Canvas
        camera={{ position: [0, 0, 4], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-3, 2, 2]} intensity={0.8} color="#4466ff" />
        <pointLight position={[3, -2, 2]} intensity={0.6} color="#8855ff" />

        <GlassesMesh />
        <FloatingOrbs />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
};

export default Scene3D;
