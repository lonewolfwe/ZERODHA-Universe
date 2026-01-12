import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Stock } from '../types';

interface PlanetProps {
  stock: Stock;
  index: number;
  sectorIndex: number; // Which "lane" this planet belongs to
  totalSectors: number;
  onSelect: (stock: Stock) => void;
  isSelected: boolean;
}

export const Planet: React.FC<PlanetProps> = ({ stock, sectorIndex, totalSectors, onSelect, isSelected }) => {
  const meshRef = useRef<THREE.Group>(null);
  const { camera, controls } = useThree(); // Access camera and orbit controls
  
  // Base distance determined by Sector Index + Volatility offset
  const baseDistance = 15 + (sectorIndex * 12);
  
  const distance = useMemo(() => {
    return baseDistance + (stock.volatility * 2);
  }, [baseDistance, stock.volatility]);

  // Size based on Value
  const radius = useMemo(() => {
    const base = Math.log10(stock.value) * 0.5;
    return Math.max(0.5, Math.min(base, 2.0));
  }, [stock.value]);

  const speed = useMemo(() => {
    return (0.8 / Math.sqrt(distance)) * (Math.random() * 0.4 + 0.8);
  }, [distance]);

  // Random starting angle
  const angleRef = useRef(Math.random() * Math.PI * 2);
  const [hovered, setHovered] = useState(false);

  // Update cursor on hover
  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered]);

  useFrame((state, delta) => {
    if (meshRef.current) {
      if (!isSelected) {
        // Normal Orbit Behavior: Update Angle
        angleRef.current += speed * delta;
        
        const x = Math.cos(angleRef.current) * distance;
        const z = Math.sin(angleRef.current) * distance;
        meshRef.current.position.set(x, 0, z);
        
        // Rotate planet itself
        meshRef.current.rotation.y += delta;
      } else {
        // SELECTED BEHAVIOR:
        // 1. Pause Orbit (do not update angleRef)
        // 2. Rotate planet slightly for visual effect
        meshRef.current.rotation.y += delta * 0.5;

        // 3. Zoom Camera
        // Calculate target camera position (offset from planet)
        // We want to look at the planet from slightly above and in front
        const currentPos = meshRef.current.position;
        const offset = new THREE.Vector3(0, radius * 3, radius * 6); // Adjust offset based on radius
        
        // Transform offset to be relative to the world, but here we just want a fixed offset from the planet for simplicity
        // or relative to the center. Let's keep it simple: Fixed offset relative to planet current pos.
        // To make it look "at" the planet, we need to add offset to planet pos.
        // However, to prevent camera jumping if planet is on the other side, we might want to preserve relative angle.
        // For simplicity, we just zoom to [x, y+offset, z+offset]
        
        const targetCameraPos = currentPos.clone().add(offset);
        
        // Smoothly interpolate camera position
        state.camera.position.lerp(targetCameraPos, 0.05);
        
        // Smoothly interpolate OrbitControls target to the planet
        if (controls) {
            const orbitControls = controls as unknown as { target: THREE.Vector3, update: () => void };
            orbitControls.target.lerp(currentPos, 0.05);
            orbitControls.update();
        }
      }

      // Pulse effect for risk
      if (stock.isConcentrationRisk) {
         const scale = 1 + Math.sin(state.clock.elapsedTime * 5) * 0.1;
         meshRef.current.scale.setScalar(scale);
      } else {
         meshRef.current.scale.setScalar(1);
      }
    }
  });

  const isGainer = stock.change > 0;

  return (
    <group>
      {/* The Planet Group */}
      <group 
        ref={meshRef} 
        onClick={(e) => {
          e.stopPropagation();
          onSelect(stock);
        }}
      >
        {/* Planet Sphere */}
        <mesh 
          onPointerOver={() => setHovered(true)} 
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[radius, 32, 32]} />
          <meshStandardMaterial 
            color={stock.color || '#ffffff'} 
            roughness={0.4}
            metalness={0.5}
            emissive={stock.isConcentrationRisk ? "#ff0000" : "#000000"}
            emissiveIntensity={stock.isConcentrationRisk ? 0.5 : 0}
          />
        </mesh>

        {/* Concentration Risk Ring (Warning Red) */}
        {stock.isConcentrationRisk && (
           <mesh rotation={[Math.PI / 2, 0, 0]}>
             <ringGeometry args={[radius * 1.4, radius * 1.6, 64]} />
             <meshBasicMaterial color="#df514c" side={THREE.DoubleSide} transparent opacity={0.8} />
           </mesh>
        )}

        {/* PnL Indicator Ring (Green/Red based on change) */}
        <mesh rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[radius * 1.2, 0.05, 16, 64]} />
            <meshBasicMaterial color={isGainer ? "#27ae60" : "#df514c"} />
        </mesh>

        {/* Hover Label */}
        <Html position={[0, radius + 0.8, 0]} center distanceFactor={20} zIndexRange={[100, 0]}>
          <div className={`
            pointer-events-none transition-opacity duration-200
            ${(hovered || stock.isConcentrationRisk || isSelected) ? 'opacity-100' : 'opacity-0'}
          `}>
            <div className={`
              px-3 py-2 rounded shadow-xl backdrop-blur-md border 
              ${stock.isConcentrationRisk ? 'bg-red-900/90 border-red-500' : 'bg-slate-900/90 border-slate-700'}
            `}>
               {stock.isConcentrationRisk && (
                 <div className="text-[10px] font-bold text-red-200 uppercase tracking-wider mb-1 flex items-center gap-1">
                   ⚠️ Concentration Risk
                 </div>
               )}
               <div className="text-sm font-bold text-white tracking-widest">{stock.ticker}</div>
               <div className="text-xs text-gray-300">{stock.name}</div>
               <div className="mt-2 text-xs font-mono grid grid-cols-2 gap-x-4 gap-y-1">
                 <span className="text-gray-400">VAL</span>
                 <span className="text-right text-white">${(stock.value / 1000).toFixed(1)}k</span>
                 <span className="text-gray-400">P&L</span>
                 <span className={`text-right ${isGainer ? 'text-green-400' : 'text-red-400'}`}>
                   {stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)}%
                 </span>
               </div>
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
};