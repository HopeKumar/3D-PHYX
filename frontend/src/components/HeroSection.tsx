import React, { useEffect, useRef } from 'react';
import anime from 'animejs';
import { Calendar, MapPin, Users, Clock, Send } from 'lucide-react';
import { Header } from './Header';
import { VideoHeroBackground } from './VideoHeroBackground';
import { EVENT_DETAILS } from '../utils/constants';

interface HeroSectionProps {
  normMouseX: number;
  normMouseY: number;
  scrollProgress?: number;
  onRegisterClick: () => void;
  onExploreClick?: () => void;
  onTriggerEasterEgg?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  normMouseX,
  normMouseY,
  scrollProgress = 0,
  onRegisterClick,
  onTriggerEasterEgg,
}) => {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);

  // Triple Click Tracking for Hidden Physics Flight Simulator Easter Egg
  const clickCountRef = useRef<number>(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleHeroClick = () => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);

    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0;
      if (onTriggerEasterEgg) {
        onTriggerEasterEgg();
      }
    } else {
      clickTimerRef.current = setTimeout(() => {
        clickCountRef.current = 0;
      }, 1200);
    }
  };

  // anime.js Entrance Animation
  useEffect(() => {
    const timeline = anime.timeline({
      easing: 'easeOutExpo',
      duration: 1000,
    });

    timeline
      .add({
        targets: badgeRef.current,
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 800,
      })
      .add(
        {
          targets: titleRef.current,
          opacity: [0, 1],
          translateY: [30, 0],
          duration: 1000,
        },
        '-=600'
      )
      .add(
        {
          targets: [taglineRef.current, descRef.current],
          opacity: [0, 1],
          translateY: [20, 0],
          delay: anime.stagger(150),
        },
        '-=700'
      )
      .add(
        {
          targets: buttonsRef.current,
          opacity: [0, 1],
          translateY: [20, 0],
        },
        '-=600'
      )
      .add(
        {
          targets: hudRef.current,
          opacity: [0, 1],
          translateY: [40, 0],
        },
        '-=500'
      );
  }, []);

  return (
    <section 
      ref={heroRef}
      onClick={handleHeroClick}
      className="relative w-full min-h-screen md:h-screen md:min-h-[700px] md:max-h-[1200px] flex flex-col justify-between pt-20 md:pt-24 pb-6 md:pb-8 px-4 sm:px-8 lg:px-20 z-10 overflow-hidden select-none cursor-pointer"
    >
      {/* Static Header Logos inside Hero Section */}
      <Header />

      {/* 1. FULL SCREEN CINEMATIC PAPER AIRPLANE VIDEO BACKGROUND */}
      <VideoHeroBackground
        videoUrl="/assets/paper_plane.mp4"
        normMouseX={normMouseX}
        normMouseY={normMouseY}
        scrollProgress={scrollProgress}
      />

      {/* 2. OVERLAY CONTENT LAYER */}
      <div className="max-w-7xl mx-auto w-full flex flex-col justify-between my-auto relative z-10 py-4 md:py-0">
        
        {/* LEFT COLUMN: Clean Editorial Layout */}
        <div className="w-full lg:w-[48%] max-w-xl flex flex-col items-start space-y-3 sm:space-y-4 lg:space-y-5 pt-2 sm:pt-4 lg:pt-8 z-20">
          
          {/* Subtitle Badge: [ SEASON 1 ] */}
          <div ref={badgeRef} className="opacity-0">
            <div className="badge-blueprint px-3 sm:px-4 py-1 rounded-lg flex items-center space-x-2 text-sky-200 border border-sky-400/40 shadow-lg">
              <div className="w-2 h-2 rounded-full bg-[#00e5ff] animate-ping"></div>
              <span className="font-mono text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase">
                SEASON 1
              </span>
            </div>
          </div>

          {/* Title: 3D PHYX */}
          <div ref={titleRef} className="opacity-0 flex items-baseline space-x-2 sm:space-x-3 mb-1">
            <h1 className="text-4xl sm:text-7xl xl:text-8xl font-black font-display tracking-tight text-3d-metallic select-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
              3D
            </h1>
            <h1 className="text-4xl sm:text-7xl xl:text-8xl font-black font-display tracking-tight text-phyx-blueprint relative select-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
              PHYX
              <span className="absolute inset-0 bg-blueprint-lines opacity-30 mix-blend-overlay pointer-events-none"></span>
            </h1>
          </div>

          {/* Tagline text */}
          <p 
            ref={taglineRef} 
            className="opacity-0 text-xl sm:text-3xl font-semibold text-white font-sans tracking-wide leading-snug drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]"
          >
            Where <span className="text-[#00e5ff] drop-shadow-[0_0_20px_rgba(0,229,255,0.9)] font-bold">Physics</span> Takes Flight.
          </p>

          {/* Description Copy */}
          <p 
            ref={descRef} 
            className="opacity-0 text-xs sm:text-base text-sky-100 font-sans leading-relaxed tracking-wide font-normal drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] max-w-md"
          >
            A celebration of creativity, engineering, innovation and scientific thinking through immersive experiences.
          </p>

          {/* Single Action Button: REGISTER NOW */}
          <div ref={buttonsRef} className="opacity-0 pt-2 sm:pt-3 w-full sm:w-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRegisterClick();
              }}
              className="group relative w-full sm:w-auto px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-white text-[#041938] font-semibold text-xs sm:text-sm tracking-wide flex items-center justify-center space-x-3 shadow-2xl hover:bg-sky-50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 cursor-pointer z-30"
              aria-label="Register Now for 3D PHYX"
            >
              <Send className="w-4 h-4 text-[#041938] group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform" />
              <span>REGISTER NOW</span>
            </button>
          </div>

        </div>

        {/* BOTTOM INFORMATION PANEL (HUD PANEL) */}
        <div 
          ref={hudRef}
          className="opacity-0 max-w-7xl mx-auto w-full hud-panel rounded-2xl p-3.5 sm:p-5 relative z-20 mt-6 sm:mt-auto shadow-2xl"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 divide-x-0 md:divide-x divide-sky-400/20">
            
            {/* DATE */}
            <div className="flex items-center space-x-2.5 sm:space-x-3.5 px-1 sm:px-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-[#00e5ff] shrink-0">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] sm:text-[10px] text-sky-300/80 font-mono tracking-widest uppercase">DATE</span>
                <span className="text-xs sm:text-base font-bold text-white tracking-wide">{EVENT_DETAILS.date}</span>
              </div>
            </div>

            {/* VENUE */}
            <div className="flex items-center space-x-2.5 sm:space-x-3.5 px-1 sm:px-2 md:pl-6">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-[#00e5ff] shrink-0">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] sm:text-[10px] text-sky-300/80 font-mono tracking-widest uppercase">VENUE</span>
                <span className="text-xs sm:text-base font-bold text-white tracking-wide truncate max-w-[120px] sm:max-w-none">{EVENT_DETAILS.venue}</span>
              </div>
            </div>

            {/* OPEN TO */}
            <div className="flex items-center space-x-2.5 sm:space-x-3.5 px-1 sm:px-2 md:pl-6">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-[#00e5ff] shrink-0">
                <Users className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] sm:text-[10px] text-sky-300/80 font-mono tracking-widest uppercase">OPEN TO</span>
                <span className="text-xs sm:text-base font-bold text-white tracking-wide">{EVENT_DETAILS.openTo}</span>
              </div>
            </div>

            {/* TIME */}
            <div className="flex items-center space-x-2.5 sm:space-x-3.5 px-1 sm:px-2 md:pl-6">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-[#00e5ff] shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] sm:text-[10px] text-sky-300/80 font-mono tracking-widest uppercase">TIME</span>
                <span className="text-xs sm:text-base font-bold text-white tracking-wide">{EVENT_DETAILS.time}</span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </section>
  );
};
