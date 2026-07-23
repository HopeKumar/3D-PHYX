import React, { useRef, useEffect, useState } from 'react';

interface ImageSequencePlayerProps {
  folderPath?: string;
  frameCount?: number;
  fps?: number;
  normMouseX?: number;
  normMouseY?: number;
  scrollProgress?: number;
  className?: string;
}

export const ImageSequencePlayer: React.FC<ImageSequencePlayerProps> = ({
  folderPath = '/assets/plane_frames/',
  frameCount = 300,
  fps = 30,
  normMouseX = 0,
  normMouseY = 0,
  scrollProgress = 0,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [isReady, setIsReady] = useState<boolean>(false);

  const currentFrameRef = useRef<number>(0);
  const directionRef = useRef<number>(1); // +1 for forward, -1 for reverse (Ping-Pong loop)
  const lastTimeRef = useRef<number>(0);
  const animationFrameIdRef = useRef<number | null>(null);
  const floatTimeRef = useRef<number>(0);

  // Pad frame numbers: 1 -> "001", 20 -> "020", etc.
  const getFrameUrl = (index: number) => {
    const frameNum = String(index + 1).padStart(3, '0');
    return `${folderPath}ezgif-frame-${frameNum}.jpg`;
  };

  // Preload Image Sequence
  useEffect(() => {
    let isCancelled = false;
    const images: HTMLImageElement[] = new Array(frameCount);
    let loaded = 0;

    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      
      img.onload = () => {
        if (isCancelled) return;
        loaded++;
        images[i] = img;
        setLoadedCount(loaded);

        if (loaded >= 15 && !isReady) {
          setIsReady(true);
        }
      };

      img.onerror = () => {
        if (isCancelled) return;
        loaded++;
        setLoadedCount(loaded);
      };

      images[i] = img;
    }

    imagesRef.current = images;

    return () => {
      isCancelled = true;
    };
  }, [folderPath, frameCount]);

  // Main Render & Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const frameInterval = 1000 / fps;

    const render = (now: number) => {
      animationFrameIdRef.current = requestAnimationFrame(render);

      // Frame FPS Throttling
      const elapsed = now - lastTimeRef.current;
      if (elapsed >= frameInterval) {
        lastTimeRef.current = now - (elapsed % frameInterval);

        // Ping-Pong smooth loop progression (0 -> 299 -> 0, no sudden cuts)
        if (imagesRef.current.length > 0) {
          let nextFrame = currentFrameRef.current + directionRef.current;
          if (nextFrame >= frameCount) {
            directionRef.current = -1;
            nextFrame = frameCount - 2;
          } else if (nextFrame < 0) {
            directionRef.current = 1;
            nextFrame = 1;
          }
          currentFrameRef.current = nextFrame;
        }
      }

      // Time accumulator for floating wind animation
      floatTimeRef.current += 0.015;

      // Clear Canvas
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Fetch current frame image
      const frameIdx = currentFrameRef.current;
      const img = imagesRef.current[frameIdx];

      if (img && img.complete && img.naturalWidth !== 0) {
        ctx.save();

        // 1. Calculate Alive Motion (Floating & Mouse Parallax)
        const floatY = Math.sin(floatTimeRef.current) * 8;
        const floatX = Math.cos(floatTimeRef.current * 0.7) * 5;
        
        // Mouse tilt: subtle pitch and bank rotation
        const tiltAngle = (normMouseX * 0.015) + Math.sin(floatTimeRef.current * 0.5) * 0.006;
        const parallaxX = normMouseX * 15 + floatX;
        const parallaxY = normMouseY * 10 + floatY - (scrollProgress * 30);

        // Scale factor designed so the full 1920x1080 frame is 100% visible inside the screen
        const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight) * 0.58;
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;

        // Position center point so the plane is centered in the right-middle viewport
        const centerX = width * 0.48 + parallaxX;
        const centerY = height * 0.25 + parallaxY;

        ctx.translate(centerX, centerY);
        ctx.rotate(tiltAngle);

        // Draw Complete Untruncated Frame from frames.zip
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

        ctx.restore();
      }
    };

    animationFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [fps, frameCount, normMouseX, normMouseY, scrollProgress, isReady]);

  // Handle Resize for Crisp High-DPI Display
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className={`relative w-full h-full flex items-center justify-center ${className}`}>
      {/* Loading Progress Indicator */}
      {!isReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#07244a]/40 backdrop-blur-xs z-20 transition-opacity duration-500">
          <div className="w-12 h-12 rounded-full border-2 border-sky-400/30 border-t-[#00e5ff] animate-spin mb-3"></div>
          <span className="text-xs font-mono text-sky-200 tracking-wider">
            SYNCHRONIZING AERODYNAMICS... {Math.round((loadedCount / frameCount) * 100)}%
          </span>
        </div>
      )}

      {/* High-Performance Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full object-contain pointer-events-none transform-gpu mix-blend-screen"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};
