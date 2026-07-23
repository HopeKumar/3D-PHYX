import React, { useRef, useEffect } from 'react';

interface VideoHeroBackgroundProps {
  videoUrl?: string;
  normMouseX?: number;
  normMouseY?: number;
  scrollProgress?: number;
}

export const VideoHeroBackground: React.FC<VideoHeroBackgroundProps> = ({
  videoUrl = '/assets/paper_plane.mp4',
  normMouseX = 0,
  normMouseY = 0,
  scrollProgress = 0,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Parallax shift calculation
  const parallaxX = normMouseX * 12;
  const parallaxY = normMouseY * 8 - scrollProgress * 20;

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.play().catch((err) => {
        console.warn('Autoplay handled by browser policy:', err);
      });
    }
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none z-0">
      
      {/* Container with subtle parallax scaling to fill screen 100% */}
      <div 
        className="relative w-full h-full transform-gpu transition-transform duration-500 ease-out"
        style={{
          transform: `scale(1.15) translate3d(${parallaxX}px, ${parallaxY}px, 0)`,
        }}
      >
        {/* Hardware-Accelerated Native Video Loop Player */}
        <video
          ref={videoRef}
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover transform-gpu"
          style={{
            objectPosition: '85% center',
            filter: 'brightness(0.96) contrast(1.02)',
          }}
        />
      </div>

      {/* Subtle Sky & Light Blend Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-20"
        style={{
          background: 'radial-gradient(circle at 80% 15%, #00e5ff 0%, #0a3366 60%, transparent 100%)',
        }}
      />

    </div>
  );
};
