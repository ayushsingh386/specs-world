import { useRef, useState, forwardRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, ContactShadows, Html } from "@react-three/drei";
import * as THREE from "three";
import { RotateCcw, Move3D } from "lucide-react";

interface GlassesModelProps {
  color: string;
  autoRotate: boolean;
}

const GlassesModel = ({ color, autoRotate }: GlassesModelProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const isDragging = useRef(false);
  const prevPointer = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!groupRef.current) return;
    if (autoRotate && !isDragging.current) {
      groupRef.current.rotation.y += 0.008;
    }
    // Apply damping
    if (!isDragging.current) {
      velocity.current.x *= 0.95;
      velocity.current.y *= 0.95;
      groupRef.current.rotation.y += velocity.current.x;
      groupRef.current.rotation.x += velocity.current.y;
    }
    // Clamp x rotation
    groupRef.current.rotation.x = THREE.MathUtils.clamp(
      groupRef.current.rotation.x,
      -0.5,
      0.5
    );
  });

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    isDragging.current = true;
    prevPointer.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: any) => {
    if (!isDragging.current || !groupRef.current) return;
    const dx = (e.clientX - prevPointer.current.x) * 0.01;
    const dy = (e.clientY - prevPointer.current.y) * 0.005;
    groupRef.current.rotation.y += dx;
    groupRef.current.rotation.x += dy;
    velocity.current = { x: dx, y: dy };
    prevPointer.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  const threeColor = new THREE.Color(color || "#1a1a2e");

  return (
    <group
      ref={groupRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Left lens frame */}
      <mesh position={[-0.55, 0, 0]}>
        <torusGeometry args={[0.4, 0.06, 24, 64]} />
        <meshStandardMaterial
          color={threeColor}
          metalness={0.9}
          roughness={0.1}
          envMapIntensity={2.5}
        />
      </mesh>
      {/* Left lens */}
      <mesh position={[-0.55, 0, 0]}>
        <circleGeometry args={[0.38, 64]} />
        <meshPhysicalMaterial
          color="#aaccff"
          transparent
          opacity={0.12}
          roughness={0}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Right lens frame */}
      <mesh position={[0.55, 0, 0]}>
        <torusGeometry args={[0.4, 0.06, 24, 64]} />
        <meshStandardMaterial
          color={threeColor}
          metalness={0.9}
          roughness={0.1}
          envMapIntensity={2.5}
        />
      </mesh>
      {/* Right lens */}
      <mesh position={[0.55, 0, 0]}>
        <circleGeometry args={[0.38, 64]} />
        <meshPhysicalMaterial
          color="#aaccff"
          transparent
          opacity={0.12}
          roughness={0}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Bridge */}
      <mesh position={[0, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.035, 0.2, 8, 16]} />
        <meshStandardMaterial color={threeColor} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Nose pads */}
      <mesh position={[-0.12, -0.18, 0.08]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color={threeColor} metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[0.12, -0.18, 0.08]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color={threeColor} metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Left temple */}
      <mesh position={[-0.97, 0, -0.35]} rotation={[0, -0.15, 0]}>
        <boxGeometry args={[0.08, 0.05, 0.75]} />
        <meshStandardMaterial color={threeColor} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Left temple tip */}
      <mesh position={[-1.0, -0.12, -0.72]} rotation={[0.6, -0.1, 0]}>
        <capsuleGeometry args={[0.035, 0.2, 8, 16]} />
        <meshStandardMaterial color={threeColor} metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Right temple */}
      <mesh position={[0.97, 0, -0.35]} rotation={[0, 0.15, 0]}>
        <boxGeometry args={[0.08, 0.05, 0.75]} />
        <meshStandardMaterial color={threeColor} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Right temple tip */}
      <mesh position={[1.0, -0.12, -0.72]} rotation={[0.6, 0.1, 0]}>
        <capsuleGeometry args={[0.035, 0.2, 8, 16]} />
        <meshStandardMaterial color={threeColor} metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
};

interface GlassesViewer3DProps {
  color?: string;
}

const GlassesViewer3D = forwardRef<HTMLDivElement, GlassesViewer3DProps>(
  ({ color = "#1a1a2e" }, ref) => {
    const [autoRotate, setAutoRotate] = useState(true);

    return (
      <div ref={ref} className="relative w-full aspect-square rounded-3xl overflow-hidden glass-card">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-48 h-48 rounded-full bg-primary/30 blur-[80px]" />
          <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-accent/30 blur-[80px]" />
        </div>

        <Canvas
          camera={{ position: [0, 0, 3], fov: 40 }}
          gl={{ alpha: true, antialias: true }}
          style={{ background: "transparent" }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1.5} />
          <pointLight position={[-3, 2, 3]} intensity={0.8} color="#6366f1" />
          <pointLight position={[3, -1, 2]} intensity={0.4} color="#8b5cf6" />

          <GlassesModel color={color} autoRotate={autoRotate} />
          <ContactShadows
            position={[0, -0.8, 0]}
            opacity={0.4}
            scale={4}
            blur={2.5}
            far={1.5}
          />
          <Environment preset="studio" />
        </Canvas>

        {/* Controls overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-card text-xs font-medium text-foreground/70 hover:text-foreground transition-colors"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? "animate-spin" : ""}`} style={{ animationDuration: "3s" }} />
            {autoRotate ? "Auto" : "Manual"}
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-card text-xs text-muted-foreground">
            <Move3D className="w-3.5 h-3.5" />
            Drag to rotate
          </div>
        </div>
      </div>
    );
  }
);

GlassesViewer3D.displayName = "GlassesViewer3D";

export default GlassesViewer3D;
