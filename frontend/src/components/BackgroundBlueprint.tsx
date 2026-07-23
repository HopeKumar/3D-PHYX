import React, { useMemo } from 'react';
import { HERO_FORMULAS } from '../utils/constants';

interface BackgroundBlueprintProps {
  normMouseX: number;
  normMouseY: number;
  scrollProgress?: number;
}

export const BackgroundBlueprint: React.FC<BackgroundBlueprintProps> = ({
  normMouseX,
  normMouseY,
  scrollProgress = 0,
}) => {
  // Parallax offsets calculated smoothly
  const bgTransform = `translate3d(${normMouseX * -15}px, ${normMouseY * -15}px, 0)`;
  const formulaTransform = `translate3d(${normMouseX * -25}px, ${normMouseY * -25}px, 0)`;
  const lightTransform = `translate3d(${normMouseX * 10}px, ${normMouseY * 10}px, 0)`;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#072a54] select-none">
      
      {/* 1. Deep Blueprint Radial Gradient */}
      <div 
        className="absolute inset-0 transition-transform duration-700 ease-out"
        style={{
          background: 'radial-gradient(ellipse at 85% 15%, #155bb5 0%, #083369 45%, #041938 90%)',
          transform: bgTransform,
        }}
      />

      {/* 2. Top-Right Volumetric Sunlight & God Rays */}
      <div 
        className="absolute -top-32 -right-32 w-[700px] h-[700px] rounded-full pointer-events-none transition-transform duration-500 ease-out"
        style={{ transform: lightTransform }}
      >
        {/* Core Sun Brightness */}
        <div className="absolute inset-0 bg-radial from-white via-sky-200/80 to-transparent blur-3xl opacity-90 animate-pulse-glow" />
        
        {/* Radial Sun Flairs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full bg-radial from-sky-300/30 via-sky-400/10 to-transparent blur-2xl" />

        {/* Light Beam Streaks (God Rays) */}
        <div className="absolute top-1/3 right-1/4 w-[1200px] h-[120px] -rotate-[35deg] bg-gradient-to-r from-white/40 via-sky-200/20 to-transparent blur-lg ray-beam" />
        <div className="absolute top-1/4 right-1/3 w-[1000px] h-[80px] -rotate-[42deg] bg-gradient-to-r from-white/30 via-sky-300/15 to-transparent blur-md ray-beam" />
        <div className="absolute top-1/2 right-1/4 w-[1400px] h-[150px] -rotate-[28deg] bg-gradient-to-r from-white/25 via-sky-400/10 to-transparent blur-xl ray-beam" />
      </div>

      {/* 3. Blueprint Grid Lines (Major & Minor) */}
      <div 
        className="absolute inset-0 opacity-20 bg-blueprint-lines transition-transform duration-500 ease-out"
        style={{ transform: bgTransform }}
      />
      <div 
        className="absolute inset-0 opacity-10 bg-blueprint-lines-dense transition-transform duration-500 ease-out"
        style={{ transform: bgTransform }}
      />

      {/* 4. Soft Moving Cloud Layers */}
      <div className="absolute bottom-0 left-0 right-0 h-[45vh] pointer-events-none overflow-hidden opacity-45">
        {/* Lower Cloud Mass */}
        <div 
          className="absolute -bottom-10 -left-20 right-0 h-full bg-gradient-to-t from-[#09356b] via-sky-900/40 to-transparent blur-3xl"
          style={{ transform: `translate3d(${normMouseX * -8}px, ${scrollProgress * -30}px, 0)` }}
        />
        {/* Puffy Cloud Highlights */}
        <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-full text-sky-300/10 fill-current blur-md">
          <path d="M0,192L48,186.7C96,181,192,171,288,181.3C384,192,480,224,576,218.7C672,213,768,171,864,160C960,149,1056,171,1152,186.7C1248,203,1344,213,1392,218.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
        </svg>
        <svg viewBox="0 0 1440 320" className="absolute -bottom-8 w-full h-full text-white/5 fill-current blur-lg">
          <path d="M0,256L60,240C120,224,240,192,360,197.3C480,203,600,245,720,250.7C840,256,960,224,1080,208C1200,192,1320,192,1380,192L1440,192L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"></path>
        </svg>
      </div>

      {/* 5. Engineering Blueprint Overlay SVG (Compass, Arcs, Target Crosshairs) */}
      <svg className="absolute inset-0 w-full h-full opacity-25" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Large Blueprint Compass Circle behind plane */}
        <g transform="translate(1050, 320)" className="transition-transform duration-500" style={{ transform: `translate(${1050 + normMouseX * 12}px, ${320 + normMouseY * 12}px)` }}>
          <circle r="220" fill="none" stroke="url(#lineGrad)" strokeWidth="1" strokeDasharray="6 4" />
          <circle r="180" fill="none" stroke="#38bdf8" strokeWidth="0.75" strokeOpacity="0.4" />
          <circle r="140" fill="none" stroke="#38bdf8" strokeWidth="0.5" strokeDasharray="3 3" />
          <circle r="8" fill="none" stroke="#00e5ff" strokeWidth="1.5" />
          <line x1="-240" y1="0" x2="240" y2="0" stroke="#38bdf8" strokeWidth="0.5" strokeOpacity="0.5" />
          <line x1="0" y1="-240" x2="0" y2="240" stroke="#38bdf8" strokeWidth="0.5" strokeOpacity="0.5" />
          
          {/* Angle Ticks */}
          <line x1="0" y1="-180" x2="0" y2="-170" stroke="#00e5ff" strokeWidth="1.5" />
          <line x1="180" y1="0" x2="170" y2="0" stroke="#00e5ff" strokeWidth="1.5" />
          <line x1="0" y1="180" x2="0" y2="170" stroke="#00e5ff" strokeWidth="1.5" />
          <line x1="-180" y1="0" x2="-170" y2="0" stroke="#00e5ff" strokeWidth="1.5" />
        </g>

        {/* Dynamic Aerodynamic Airflow Curves */}
        <g stroke="#00e5ff" strokeWidth="1" fill="none" opacity="0.45">
          <path d="M 400 650 Q 750 400 1200 250 T 1600 150" strokeDasharray="8 6" />
          <path d="M 450 700 Q 800 450 1250 300 T 1650 200" strokeWidth="0.75" />
          <path d="M 500 750 Q 850 500 1300 350 T 1700 250" strokeDasharray="4 4" opacity="0.3" />
        </g>

        {/* Coordinate System Axes */}
        <g transform="translate(1220, 520)" stroke="#38bdf8" strokeWidth="1.2" opacity="0.6">
          <line x1="0" y1="0" x2="60" y2="0" markerEnd="url(#arrow)" />
          <line x1="0" y1="0" x2="0" y2="-60" />
          <line x1="0" y1="0" x2="-35" y2="35" />
          <text x="70" y="5" fill="#38bdf8" fontSize="12" fontFamily="monospace">x</text>
          <text x="-5" y="-70" fill="#38bdf8" fontSize="12" fontFamily="monospace">y</text>
          <text x="-50" y="45" fill="#38bdf8" fontSize="12" fontFamily="monospace">z</text>
        </g>
      </svg>

      {/* 6. Floating Physics Formulas Overlay */}
      <div 
        className="absolute inset-0 transition-transform duration-700 ease-out"
        style={{ transform: formulaTransform }}
      >
        {HERO_FORMULAS.map((item) => (
          <div
            key={item.id}
            className="absolute font-mono text-sky-200/80 transition-all duration-300"
            style={{
              top: item.top,
              left: item.left,
              transform: `scale(${item.scale || 1})`,
            }}
          >
            <div className="flex flex-col items-start bg-[#052345]/50 border border-sky-400/20 px-3 py-1.5 rounded-md backdrop-blur-xs shadow-md">
              <span className="text-xs sm:text-sm font-bold tracking-wider text-sky-100 font-mono">
                {item.formula}
              </span>
              <span className="text-[9px] text-sky-400/90 tracking-widest uppercase font-sans mt-0.5 font-semibold">
                {item.label}
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
