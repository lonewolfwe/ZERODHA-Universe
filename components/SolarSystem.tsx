import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Text } from '@react-three/drei';
import { Sun } from './Sun';
import { Planet } from './Planet';
import { Stock } from '../types';
import * as THREE from 'three';

interface SolarSystemProps {
  stocks: Stock[];
  onStockSelect: (stock: Stock) => void;
  selectedTicker: string | null;
}

export const SolarSystem: React.FC<SolarSystemProps> = ({ stocks, onStockSelect, selectedTicker }) => {
  // Group stocks by sector to determine lanes
  const sectorMap = useMemo(() => {
    const sectors = Array.from(new Set(stocks.map(s => s.sector))).sort();
    return sectors;
  }, [stocks]);

  return (
    <div className="w-full h-screen bg-[#0a0a0a]">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 40, 60]} fov={45} />
        
        <ambientLight intensity={0.4} color="#ffffff" />
        <Sun />

        <Suspense fallback={null}>
          {stocks.map((stock, idx) => {
            const sectorIndex = sectorMap.indexOf(stock.sector);
            return (
              <Planet 
                key={stock.ticker} 
                stock={stock} 
                index={idx} 
                sectorIndex={sectorIndex}
                totalSectors={sectorMap.length}
                onSelect={onStockSelect}
                isSelected={stock.ticker === selectedTicker}
              />
            );
          })}
        </Suspense>

        {/* Render Sector Lanes (Visual Guides) */}
        {sectorMap.map((sector, idx) => {
            const distance = 15 + (idx * 12);
            return (
              <group key={sector} rotation={[-Math.PI / 2, 0, 0]}>
                {/* Lane Ring */}
                <mesh>
                  <ringGeometry args={[distance, distance + 0.2, 128]} />
                  <meshBasicMaterial color="#ffffff" transparent opacity={0.08} side={THREE.DoubleSide} />
                </mesh>
                
                {/* Sector Label on the "floor" */}
                <group rotation={[0, 0, 0]} position={[distance + 2, 0, 0]}>
                   <Text
                    position={[0, 0, 0]}
                    rotation={[0, 0, -Math.PI / 2]} // Rotate to face up mostly
                    fontSize={1.5}
                    color="white"
                    anchorX="left"
                    anchorY="middle"
                    fillOpacity={0.3}
                   >
                     {sector.toUpperCase()}
                   </Text>
                </group>
              </group>
            );
        })}

        <Stars radius={300} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
        
        <OrbitControls 
          makeDefault // Essential for other components to access controls via useThree
          enablePan={true} 
          enableZoom={true} 
          minDistance={5} 
          maxDistance={200}
          autoRotate={!selectedTicker} // Disable auto-rotate when a stock is selected
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};