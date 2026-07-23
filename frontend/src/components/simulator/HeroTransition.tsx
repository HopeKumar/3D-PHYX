import React from 'react';
import { Play, Wind } from 'lucide-react';

interface HeroTransitionProps {
  onLaunch: () => void;
  countdown: number | null;
}

export const HeroTransition: React.FC<HeroTransitionProps> = ({ onLaunch, countdown }) => {
  if (countdown !== null) {
    return (
      <div className="absolute inset-0 z-40 bg-[#041a36]/65 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-none select-none">
        <div className="flex flex-col items-center space-y-3 animate-pulse">
          <span className="text-8xl font-black font-mono text-[#00e5ff] drop-shadow-[0_0_35px_rgba(0,229,255,0.95)]">
            {countdown === 0 ? 'FLY!' : countdown}
          </span>
          <span className="text-xs font-mono tracking-[0.25em] text-sky-200 uppercase">
            AERODYNAMIC CORRIDOR READY
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-40 bg-[#041a36]/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-6 select-none">
      
      <div className="w-16 h-16 rounded-2xl bg-sky-400/20 border-2 border-[#00e5ff] flex items-center justify-center text-[#00e5ff] shadow-[0_0_30px_rgba(0,229,255,0.45)] animate-bounce">
        <Wind className="w-8 h-8" />
      </div>

      <div className="max-w-md space-y-2">
        <span className="text-xs font-mono text-sky-300 uppercase tracking-widest">EXPERIMENTAL FLIGHT SYSTEM</span>
        <h3 className="text-3xl font-black font-display tracking-tight text-white">Flight Simulator</h3>
        <p className="text-sm font-sans text-sky-100/90 leading-relaxed">
          Experimental Aerodynamics Challenge: Can you keep the paper airplane airborne and navigate the blueprint pillars?
        </p>
      </div>

      <div className="pt-2">
        <button
          onClick={onLaunch}
          className="px-9 py-4 rounded-2xl bg-gradient-to-r from-[#00e5ff] via-sky-400 to-sky-500 text-[#041a36] font-display font-bold text-base tracking-wider uppercase flex items-center space-x-3.5 shadow-[0_0_25px_rgba(0,229,255,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer border border-sky-300"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>LAUNCH MISSION</span>
        </button>
      </div>

      <span className="text-[11px] font-mono text-sky-400/70 pt-2">
        CONTROLS: TAP SCREEN, CLICK OR SPACEBAR TO GENERATE LIFT
      </span>

    </div>
  );
};
