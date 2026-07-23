import React from 'react';
import { RefreshCw, ArrowRight, Activity, Zap } from 'lucide-react';

interface HUDProps {
  score: number;
  liftEfficiency: number;
  highScore: number;
  gameState: 'intro' | 'countdown' | 'playing' | 'gameover';
  flightTime?: number;
  onTryAgain: () => void;
  onReturn: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  score,
  liftEfficiency,
  highScore,
  gameState,
  flightTime = 0,
  onTryAgain,
  onReturn,
}) => {
  if (gameState === 'playing') {
    return (
      <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none font-mono text-[10px] sm:text-xs select-none">
        
        {/* Distance Score */}
        <div className="flex items-center space-x-2 sm:space-x-3 bg-[#041a36]/85 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl border border-sky-400/35 backdrop-blur-md shadow-lg">
          <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00e5ff] animate-pulse" />
          <span className="text-sky-300 hidden sm:inline">FLIGHT DISTANCE:</span>
          <span className="text-sky-300 sm:hidden">DIST:</span>
          <span className="text-xs sm:text-base font-black text-white">{score} m</span>
        </div>

        {/* Lift Efficiency */}
        <div className="flex items-center space-x-2 sm:space-x-3 bg-[#041a36]/85 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl border border-sky-400/35 backdrop-blur-md shadow-lg">
          <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00e5ff]" />
          <span className="text-sky-300 hidden sm:inline">LIFT EFFICIENCY:</span>
          <span className="text-sky-300 sm:hidden">LIFT:</span>
          <span className="text-xs sm:text-base font-black text-sky-200">{liftEfficiency}%</span>
        </div>

      </div>
    );
  }

  if (gameState === 'gameover') {
    return (
      <div className="absolute inset-0 z-40 bg-[#031024]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6 text-center space-y-4 sm:space-y-6 animate-fadeIn select-none">
        
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.25)]">
          <ShieldAlert className="w-6 h-6 sm:w-7 sm:h-7 text-sky-300" />
        </div>

        <div className="space-y-1">
          <span className="text-[10px] sm:text-xs font-mono text-sky-300 uppercase tracking-widest">FLIGHT TERMINATED</span>
          <h3 className="text-2xl sm:text-3xl font-black font-display text-white">Mission Summary</h3>
        </div>

        {/* Blueprint Style Statistics Summary */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 w-full max-w-lg bg-[#072d5b]/70 p-3 sm:p-4 rounded-2xl border border-sky-400/35 font-mono text-[10px] sm:text-xs shadow-inner">
          <div className="flex flex-col items-center p-2 sm:p-2.5 bg-[#041a36] rounded-xl border border-sky-400/25">
            <span className="text-sky-300/80 text-[9px] sm:text-[10px]">DISTANCE</span>
            <span className="text-sm sm:text-base font-black text-[#00e5ff] mt-0.5">{score} m</span>
          </div>

          <div className="flex flex-col items-center p-2 sm:p-2.5 bg-[#041a36] rounded-xl border border-sky-400/25">
            <span className="text-sky-300/80 text-[9px] sm:text-[10px]">TIME</span>
            <span className="text-sm sm:text-base font-black text-sky-200 mt-0.5">{flightTime} s</span>
          </div>

          <div className="flex flex-col items-center p-2 sm:p-2.5 bg-[#041a36] rounded-xl border border-sky-400/25">
            <span className="text-sky-300/80 text-[9px] sm:text-[10px]">LIFT EFF.</span>
            <span className="text-sm sm:text-base font-black text-emerald-400 mt-0.5">{liftEfficiency}%</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xs sm:max-w-none pt-2">
          
          <button
            onClick={onTryAgain}
            className="w-full sm:w-auto px-6 py-3 sm:py-3.5 rounded-xl bg-[#00e5ff] text-[#041a36] font-display font-bold text-xs tracking-wider flex items-center justify-center space-x-2.5 shadow-lg hover:bg-white active:scale-95 transition-all cursor-pointer border border-[#00e5ff]"
          >
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
            <span>TRY AGAIN</span>
          </button>

          <button
            onClick={onReturn}
            className="w-full sm:w-auto px-6 py-3 sm:py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-display font-bold text-xs tracking-wider flex items-center justify-center space-x-2.5 transition-all active:scale-95 cursor-pointer"
          >
            <span>RETURN TO EVENT</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </div>

      </div>
    );
  }

  return null;
};

const ShieldAlert = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
