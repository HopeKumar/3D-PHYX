import React, { useEffect, useState } from 'react';
import anime from 'animejs';
import { Atom } from 'lucide-react';

interface CinematicPreloaderProps {
  onComplete: () => void;
}

export const CinematicPreloader: React.FC<CinematicPreloaderProps> = ({ onComplete }) => {
  const [counterValue, setCounterValue] = useState<number>(0);

  useEffect(() => {
    const counterObj = { val: 0 };

    // 1. Main Timeline for Counter & SVGs
    const tl = anime.timeline({
      easing: 'easeInOutExpo',
      complete: () => {
        // 2. Trigger Curtain Reveal Split
        anime({
          targets: '.preloader-curtain',
          translateY: ['0%', '-100%'],
          duration: 850,
          easing: 'easeInOutQuart',
          complete: () => {
            onComplete();
          },
        });
      },
    });

    tl.add({
      targets: counterObj,
      val: 100,
      duration: 2000,
      round: 1,
      easing: 'easeInOutQuad',
      update: () => {
        setCounterValue(Math.floor(counterObj.val));
      },
    })
    .add({
      targets: '.preloader-status-text',
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 400,
      easing: 'easeOutQuad',
    }, '-=1600')
    .add({
      targets: '.preloader-[#00e5ff]-circle',
      strokeDashoffset: [440, 0],
      duration: 1800,
      easing: 'easeInOutCubic',
    }, '-=2000');

    // 3. Continuous Rotating Compass Rings
    anime({
      targets: '.preloader-ring',
      rotate: '360deg',
      duration: 8000,
      easing: 'linear',
      loop: true,
    });

    anime({
      targets: '.preloader-pulse',
      scale: [1, 1.15, 1],
      opacity: [0.4, 0.9, 0.4],
      duration: 2000,
      easing: 'easeInOutSine',
      loop: true,
    });

  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030f20] text-white overflow-hidden select-none">
      
      {/* Split Curtain Pane */}
      <div className="preloader-curtain absolute inset-0 w-full h-full bg-[#030f20] z-20 flex flex-col items-center justify-center">
        
        {/* Background Blueprint Lines & Glow */}
        <div className="absolute inset-0 bg-blueprint-lines opacity-15 pointer-events-none"></div>
        <div className="absolute w-[600px] h-[600px] rounded-full bg-radial from-[#00e5ff]/20 via-[#0a3366]/10 to-transparent blur-3xl preloader-pulse"></div>

        {/* Center Anime.js HUD Loading Gauge */}
        <div className="relative z-30 flex flex-col items-center justify-center space-y-6">
          
          {/* Circular SVG HUD Progress Dial */}
          <div className="relative w-44 h-44 flex items-center justify-center">
            
            {/* Outer Rotating Compass Ring */}
            <svg className="absolute inset-0 w-full h-full preloader-ring" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="74" fill="none" stroke="#38bdf8" strokeWidth="1" strokeDasharray="6 8" strokeOpacity="0.4" />
              <line x1="80" y1="0" x2="80" y2="12" stroke="#00e5ff" strokeWidth="2" />
              <line x1="160" y1="80" x2="148" y2="80" stroke="#00e5ff" strokeWidth="2" />
              <line x1="80" y1="160" x2="80" y2="148" stroke="#00e5ff" strokeWidth="2" />
              <line x1="0" y1="80" x2="12" y2="80" stroke="#00e5ff" strokeWidth="2" />
            </svg>

            {/* Inner Progress Circle */}
            <svg className="w-36 h-36 -rotate-90 transform" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="70" fill="none" stroke="#082b54" strokeWidth="6" />
              <circle
                className="preloader-[#00e5ff]-circle filter drop-shadow-[0_0_10px_rgba(0,229,255,0.8)]"
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="#00e5ff"
                strokeWidth="6"
                strokeDasharray="440"
                strokeDashoffset="440"
                strokeLinecap="round"
              />
            </svg>

            {/* Center Percentage Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-black font-mono tracking-tighter text-white drop-shadow-[0_0_15px_rgba(0,229,255,0.7)]">
                {String(counterValue).padStart(3, '0')}
                <span className="text-xl font-sans text-sky-400 font-normal">%</span>
              </span>
            </div>

          </div>

          {/* Loading System Status */}
          <div className="preloader-status-text flex flex-col items-center space-y-2 text-center opacity-0">
            <div className="flex items-center space-x-2 bg-sky-950/80 border border-sky-400/30 px-3.5 py-1 rounded-full shadow-lg backdrop-blur-md">
              <Atom className="w-3.5 h-3.5 text-[#00e5ff] animate-spin" />
              <span className="text-[11px] font-mono font-bold tracking-[0.25em] text-sky-200 uppercase">
                INITIALIZING AERODYNAMICS
              </span>
            </div>
            
            <p className="text-xs font-mono text-sky-300/80 tracking-widest uppercase pt-1">
              3D PHYX SEASON 1 // KRISTU JAYANTI COLLEGE
            </p>
          </div>

        </div>

        {/* Footer Technical Bar */}
        <div className="absolute bottom-6 left-8 right-8 flex items-center justify-between text-[10px] font-mono text-sky-400/60 border-t border-sky-400/15 pt-3">
          <span>SYS.VER 2026.1.0</span>
          <span>DEPARTMENT OF PHYSICAL SCIENCES</span>
          <span>STATUS: ONLINE</span>
        </div>

      </div>
    </div>
  );
};
