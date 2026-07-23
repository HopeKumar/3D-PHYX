import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="absolute top-0 left-0 w-full z-40 px-4 sm:px-12 py-3 sm:py-5 transition-all duration-300 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left Side: Official Kristu Jayanti University Logo */}
        <div className="flex items-center space-x-2 sm:space-x-3 pointer-events-auto group cursor-pointer">
          <img
            src="/assets/kjc_logo.png"
            alt="Kristu Jayanti (Deemed to be University)"
            className="h-11 sm:h-20 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            style={{
              filter: 'brightness(0) invert(1) drop-shadow(0 4px 14px rgba(0, 0, 0, 0.7))',
            }}
          />
        </div>

        {/* Right Side: Official Physical Sciences Club Logo Emblem */}
        <div className="flex items-center space-x-2 sm:space-x-3.5 pointer-events-auto text-right">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[9px] text-sky-300/90 uppercase font-mono tracking-widest">
              ORGANISED BY
            </span>
            <span className="text-xs sm:text-sm font-semibold text-white tracking-wide drop-shadow-md">
              Department of Physical Sciences
            </span>
          </div>

          <div className="relative group cursor-pointer">
            <div className="relative p-0.5 rounded-full bg-gradient-to-r from-white via-sky-300 to-sky-100 shadow-[0_0_20px_rgba(0,229,255,0.6)] group-hover:shadow-[0_0_30px_rgba(0,229,255,0.9)] transition-all duration-300">
              <img
                src="/assets/ps_club_logo.jpg"
                alt="Physical Sciences Club Emblem"
                className="h-10 sm:h-16 w-auto object-contain rounded-full border border-white/60 transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </div>
        </div>

      </div>
    </header>
  );
};
