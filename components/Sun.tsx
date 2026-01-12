import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import '../types'; // Import types for global JSX augmentation

export const Sun: React.FC = () => {
  const meshRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <group>
      {/* Main Sun Sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshStandardMaterial 
          emissive="#fbbf24" 
          emissiveIntensity={2} 
          color="#f59e0b" 
          toneMapped={false}
        />
      </mesh>
      
      {/* Light Source */}
      <pointLight intensity={150} decay={2} distance={100} color="#fff7ed" />
      
      {/* Glow Effect (Simplified with larger transparent sphere) */}
      <mesh scale={[1.2, 1.2, 1.2]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial 
          color="#fbbf24" 
          transparent 
          opacity={0.15} 
          side={2} // DoubleSide 
        />
      </mesh>
    </group>
  );
};