import 'react';

export interface Stock {
  ticker: string;
  name: string;
  sector: string; // New field for orbital grouping
  value: number; // Represents portfolio allocation/value
  volatility: number; // Represents risk/beta
  change: number; // Percentage change
  color?: string;
  isConcentrationRisk?: boolean; // Derived property for UI
}

export interface PortfolioData {
  stocks: Stock[];
}

export enum ViewMode {
  ORBIT = 'ORBIT',
  LIST = 'LIST'
}

// Augment JSX namespace to include Three.js intrinsic elements used by @react-three/fiber
// We list specific elements to ensure TypeScript recognizes them, plus an index signature for others.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      sphereGeometry: any;
      ringGeometry: any;
      torusGeometry: any;
      meshStandardMaterial: any;
      meshBasicMaterial: any;
      pointLight: any;
      ambientLight: any;
      primitive: any;
      [elemName: string]: any;
    }
  }

  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        group: any;
        mesh: any;
        sphereGeometry: any;
        ringGeometry: any;
        torusGeometry: any;
        meshStandardMaterial: any;
        meshBasicMaterial: any;
        pointLight: any;
        ambientLight: any;
        primitive: any;
        [elemName: string]: any;
      }
    }
  }
}
