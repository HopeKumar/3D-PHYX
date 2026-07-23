import React, { useEffect, useRef, useState, useCallback } from 'react';
import anime from 'animejs';
import { Wind, Trophy, X, Volume2, VolumeX } from 'lucide-react';
import { PhysicsState, updatePhysics, PHYSICS_CONFIG } from './Physics';
import { checkCollision } from './Collision';
import { spawnValidatedObstacle, getNextSpawnDistance } from './Spawner';
import { renderDebugOverlay } from './Renderer';
import { HUD } from './HUD';
import { HeroTransition } from './HeroTransition';
import { audioEngine } from './Audio';

interface GameProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Game: React.FC<GameProps> = ({ isOpen, onClose }) => {
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'playing' | 'gameover'>('intro');
  const [countdown, setCountdown] = useState<number | null>(null);
  
  const [score, setScore] = useState<number>(0);
  const [liftEfficiency, setLiftEfficiency] = useState<number>(98);
  const [flightTime, setFlightTime] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    return parseInt(localStorage.getItem('phyx_high_score') || '0', 10);
  });

  // Audio volume state
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState<boolean>(false);

  const [isDebug, setIsDebug] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playAreaRef = useRef<HTMLDivElement>(null);

  // Direct element references for 60FPS updates
  const planeDomRef = useRef<HTMLDivElement>(null);
  const pillarsContainerRef = useRef<HTMLDivElement>(null);
  const particlesContainerRef = useRef<HTMLDivElement>(null);

  // Parallax background offset references
  const bgGridRef = useRef<HTMLDivElement>(null);
  const bgFormulaRef = useRef<HTMLDivElement>(null);

  // Game physics state
  const physicsState = useRef<PhysicsState>({ y: 200, velocityY: 0, angle: 0 });
  const isLiftActiveRef = useRef<boolean>(false);
  const obstaclesRef = useRef<any[]>([]);
  const particlesRef = useRef<any[]>([]);
  
  const animFrameIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const obstacleIdCounterRef = useRef<number>(0);
  const isPausedRef = useRef<boolean>(false);
  const scoreRef = useRef<number>(0);

  // FPS metric helpers
  const fpsRef = useRef<number>(60);
  const frameCountRef = useRef<number>(0);
  const fpsLastTimeRef = useRef<number>(0);

  // Background Parallax Offsets
  const bgGridOffset = useRef<number>(0);
  const bgFormulaOffset = useRef<number>(0);

  const handleCloseModal = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    // Stop audio & cleanup animation frame
    audioEngine.stop();
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    
    document.body.style.overflow = 'auto';

    // Reverse scale out animation
    anime({
      targets: modalContentRef.current,
      scale: [1, 0.9],
      opacity: [1, 0],
      duration: 300,
      easing: 'easeInQuart',
      complete: () => {
        onClose();
      },
    });
  }, [onClose]);

  // Start audio engine on mount / click
  useEffect(() => {
    if (isOpen) {
      setGameState('intro');
      setCountdown(null);
      setScore(0);
      scoreRef.current = 0;
      setFlightTime(0);

      document.body.style.overflow = 'hidden';

      // Start pleasant ambient BGM
      audioEngine.play();
      audioEngine.setVolume(isMuted ? 0 : volume);

      anime({
        targets: modalContentRef.current,
        scale: [0.85, 1],
        opacity: [0, 1],
        duration: 500,
        easing: 'easeOutQuart',
      });
    } else {
      audioEngine.stop();
      document.body.style.overflow = 'auto';
    }

    return () => {
      audioEngine.stop();
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  // Volume change handler
  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (newVol === 0) {
      setIsMuted(true);
      audioEngine.setVolume(0);
    } else {
      setIsMuted(false);
      audioEngine.setVolume(newVol);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      audioEngine.setVolume(volume || 0.5);
    } else {
      setIsMuted(true);
      audioEngine.setVolume(0);
    }
  };

  // Tab Focus Loss
  useEffect(() => {
    const handleVisibilityChange = () => {
      isPausedRef.current = document.hidden;
      if (document.hidden) {
        audioEngine.stop();
      } else if (isOpen) {
        audioEngine.play();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isOpen]);

  // Debug 'D' Toggle key & Escape key exit listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'd' || e.key === 'D') {
        setIsDebug((prev) => !prev);
      }
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCloseModal]);

  const triggerLift = useCallback(() => {
    audioEngine.play(); // Ensure AudioContext is resumed on user click/tap
    if (gameState !== 'playing' || isPausedRef.current) return;
    
    isLiftActiveRef.current = true;
    audioEngine.playLiftSound();
  }, [gameState]);

  // Handle lift inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerLift();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        isLiftActiveRef.current = false;
      }
    };

    if (isOpen && gameState === 'playing') {
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isOpen, gameState, triggerLift]);

  const handleLaunch = () => {
    audioEngine.play(); // Resume audio context
    setGameState('countdown');
    setCountdown(3);
    
    physicsState.current = { y: 200, velocityY: 0, angle: 0 };
    obstaclesRef.current = [];
    scoreRef.current = 0;
    setScore(0);
    
    obstacleIdCounterRef.current = 1;
    obstaclesRef.current.push(spawnValidatedObstacle(0, 1, 800));

    let currentCountdown = 3;
    const interval = setInterval(() => {
      currentCountdown -= 1;
      if (currentCountdown > 0) {
        setCountdown(currentCountdown);
      } else {
        clearInterval(interval);
        setCountdown(null);
        startGameLoop();
      }
    }, 800);
  };

  const startGameLoop = () => {
    setGameState('playing');
    startTimeRef.current = Date.now();
    lastTimeRef.current = performance.now();
    fpsLastTimeRef.current = performance.now();
    frameCountRef.current = 0;

    particlesRef.current = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 800,
      y: Math.random() * 500,
      size: Math.random() * 3 + 1.5,
      opacity: Math.random() * 0.45 + 0.15,
      speed: Math.random() * 1.8 + 1.2,
    }));
  };

  // Main 60 FPS requestAnimationFrame Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const gameLoop = (time: number) => {
      if (isPausedRef.current) {
        animFrameIdRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      const deltaTime = Math.min((time - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = time;

      frameCountRef.current += 1;
      if (time - fpsLastTimeRef.current >= 1000) {
        fpsRef.current = (frameCountRef.current * 1000) / (time - fpsLastTimeRef.current);
        frameCountRef.current = 0;
        fpsLastTimeRef.current = time;
      }

      // 1. Update Physics
      physicsState.current = updatePhysics(physicsState.current, deltaTime, isLiftActiveRef.current);
      isLiftActiveRef.current = false;

      // Die if too high or too low
      if (physicsState.current.y <= 0 || physicsState.current.y >= 475) {
        handleGameOver();
        return;
      }

      // 2. Scroll Parallax Backgrounds
      const baseSpeed = 2.0;
      bgGridOffset.current = (bgGridOffset.current + baseSpeed * 0.5 * (deltaTime * 60)) % 800;
      bgFormulaOffset.current = (bgFormulaOffset.current + baseSpeed * 0.8 * (deltaTime * 60)) % 800;

      if (bgGridRef.current) {
        bgGridRef.current.style.backgroundPositionX = `-${bgGridOffset.current}px`;
      }
      if (bgFormulaRef.current) {
        bgFormulaRef.current.style.backgroundPositionX = `-${bgFormulaOffset.current}px`;
      }

      // 3. Move Obstacles & Check Collisions
      let collisionDetected = false;
      const currentScore = scoreRef.current;

      obstaclesRef.current.forEach((obs) => {
        obs.x -= baseSpeed * (deltaTime * 60);

        const planeCenterX = 115 + 24;
        const obsCenterX = obs.x + 25;

        if (!obs.passed && planeCenterX > obsCenterX) {
          obs.passed = true;
          scoreRef.current += 1;
          setScore(scoreRef.current);
        }
      });

      // Verify AABB Collisions
      collisionDetected = checkCollision(physicsState.current.y, obstaclesRef.current);

      if (collisionDetected) {
        handleGameOver();
        return;
      }

      // Remove offscreen obstacles and spawn new ones
      if (obstaclesRef.current.length > 0 && obstaclesRef.current[0].x < -100) {
        obstaclesRef.current.shift();
      }

      const lastObs = obstaclesRef.current[obstaclesRef.current.length - 1];
      if (!lastObs || lastObs.x < 500) {
        const nextX = lastObs ? lastObs.x + getNextSpawnDistance() : 800;
        obstacleIdCounterRef.current += 1;
        obstaclesRef.current.push(spawnValidatedObstacle(currentScore, obstacleIdCounterRef.current, nextX));
      }

      // 4. Update Particles
      particlesRef.current.forEach((p) => {
        p.x -= p.speed * (deltaTime * 60);
        if (p.x < -10) {
          p.x = 810;
          p.y = Math.random() * 500;
        }
      });

      // 5. Render DOM sprites
      if (planeDomRef.current) {
        planeDomRef.current.style.transform = `translate3d(0px, ${physicsState.current.y}px, 0) rotate(${physicsState.current.angle}deg)`;
      }

      if (pillarsContainerRef.current) {
        pillarsContainerRef.current.innerHTML = obstaclesRef.current
          .map(
            (p) => `
          <div style="position: absolute; left: ${p.x}px; top: 0; width: 50px; height: 500px; pointer-events: none;">
            <!-- Top Pillar -->
            <div style="position: absolute; top: 0; left: 0; width: 100%; height: ${p.gapY}px; background: linear-gradient(180deg, #072449 0%, #041938 100%); border-bottom: 3px solid #00e5ff; box-shadow: 0 4px 15px rgba(0,229,255,0.35); border-radius: 0 0 6px 6px;">
              <div style="position: absolute; bottom: 8px; left: 0; width: 100%; text-align: center; font-family: monospace; font-size: 8px; color: #00e5ff; font-weight: bold;">PILLAR #${p.id}</div>
            </div>
            <!-- Bottom Pillar -->
            <div style="position: absolute; top: ${p.gapY + p.gapHeight}px; left: 0; width: 100%; height: ${500 - (p.gapY + p.gapHeight)}px; background: linear-gradient(180deg, #041938 0%, #072449 100%); border-top: 3px solid #00e5ff; shadow: 0 -4px 15px rgba(0,229,255,0.35); border-radius: 6px 6px 0 0;">
              <div style="position: absolute; top: 8px; left: 0; width: 100%; text-align: center; font-family: monospace; font-size: 8px; color: #00e5ff; font-weight: bold;">CORRIDOR</div>
            </div>
          </div>
        `
          )
          .join('');
      }

      if (particlesContainerRef.current) {
        particlesContainerRef.current.innerHTML = particlesRef.current
          .map(
            (p) => `
          <div style="position: absolute; left: ${p.x}px; top: ${p.y}px; width: ${p.size}px; height: ${p.size}px; border-radius: 50%; background: #00e5ff; opacity: ${p.opacity}; pointer-events: none;"></div>
        `
          )
          .join('');
      }

      // Draw Debug Info
      if (isDebug && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          renderDebugOverlay(
            ctx,
            physicsState.current.y,
            obstaclesRef.current,
            fpsRef.current,
            physicsState.current.velocityY,
            PHYSICS_CONFIG.gravity,
            scoreRef.current * 10,
            collisionDetected
          );
        }
      } else if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, 800, 500);
      }

      animFrameIdRef.current = requestAnimationFrame(gameLoop);
    };

    animFrameIdRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [gameState, isDebug]);

  const handleGameOver = () => {
    if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);

    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    setFlightTime(elapsed);

    if (scoreRef.current > highScore) {
      setHighScore(scoreRef.current);
      localStorage.setItem('phyx_high_score', String(scoreRef.current));
    }

    if (planeDomRef.current) {
      anime({
        targets: planeDomRef.current,
        translateY: Math.min(460, physicsState.current.y + 60),
        rotate: 30,
        duration: 600,
        easing: 'easeOutQuad',
        complete: () => {
          setGameState('gameover');
        },
      });
    } else {
      setGameState('gameover');
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#031024]/90 backdrop-blur-lg select-none pointer-events-auto"
      onClick={() => audioEngine.play()}
    >
      <div 
        ref={modalContentRef}
        className="relative w-full max-w-4xl bg-[#041a36] border-2 border-sky-400/50 rounded-3xl shadow-[0_0_60px_rgba(0,229,255,0.35)] overflow-hidden text-white flex flex-col pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header HUD Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#072449] border-b border-sky-400/30 relative z-50">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-sky-400/10 border border-sky-400/30 text-[#00e5ff]">
              <Wind className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-sky-300 uppercase tracking-widest block">EXPERIMENTAL PHYSICS EXHIBIT</span>
              <h2 className="text-lg font-bold font-display tracking-wide text-white">FLIGHT SIMULATOR // 3D PHYX</h2>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            
            {/* High Score Badge */}
            <div className="hidden sm:flex items-center space-x-2 bg-sky-950/80 px-3 py-1.5 rounded-lg border border-sky-400/30 font-mono text-xs text-sky-200">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>LONGEST: {highScore} pts</span>
            </div>

            {/* Volume & Audio Control Button */}
            <div className="relative flex items-center space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMute();
                }}
                onMouseEnter={() => setShowVolumeSlider(true)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white transition-all cursor-pointer hover:scale-105 active:scale-95"
                aria-label="Toggle Audio Volume"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5 text-red-400" />
                ) : (
                  <Volume2 className="w-5 h-5 text-[#00e5ff]" />
                )}
              </button>

              {/* Volume Slider Dropdown */}
              {showVolumeSlider && (
                <div 
                  onMouseLeave={() => setShowVolumeSlider(false)}
                  className="absolute right-0 top-12 z-50 bg-[#072449] border border-sky-400/40 p-3 rounded-xl shadow-2xl flex items-center space-x-2 font-mono text-xs text-sky-200"
                >
                  <span className="text-[10px]">VOL:</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="w-24 accent-[#00e5ff] cursor-pointer"
                  />
                  <span className="w-8 text-right font-bold text-white">{Math.round((isMuted ? 0 : volume) * 100)}%</span>
                </div>
              )}
            </div>

            {/* Prominent Always-Working Close ('X') Button */}
            <button
              onClick={(e) => handleCloseModal(e)}
              className="p-2.5 rounded-xl bg-white/20 hover:bg-red-500 border border-white/50 text-white transition-all cursor-pointer hover:scale-110 active:scale-95 z-50 shadow-lg"
              aria-label="Close Flight Simulator"
            >
              <X className="w-6 h-6 stroke-[3]" />
            </button>

          </div>
        </div>

        {/* GAME CANVAS DISPLAY AREA */}
        <div 
          ref={playAreaRef}
          onPointerDown={(e) => {
            e.preventDefault();
            triggerLift();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            triggerLift();
          }}
          className="relative w-full h-[500px] bg-gradient-to-b from-[#041a36] via-[#072d5b] to-[#031329] overflow-hidden cursor-pointer touch-none"
        >
          {/* Parallax Layer 1: Blueprint Grid Offset */}
          <div 
            ref={bgGridRef}
            className="absolute inset-0 bg-blueprint-lines-dense opacity-20 pointer-events-none"
            style={{ backgroundRepeat: 'repeat-x' }}
          ></div>

          {/* Parallax Layer 2: Formulas Offset */}
          <div 
            ref={bgFormulaRef}
            className="absolute inset-0 pointer-events-none opacity-10 flex items-center justify-around font-mono text-sm tracking-widest text-[#00e5ff]"
            style={{ backgroundRepeat: 'repeat-x' }}
          >
            <span>L = ½ ρ v² S C_L</span>
            <span>P + ½ ρ v² + ρgh = C</span>
          </div>

          {/* Particles Container */}
          <div ref={particlesContainerRef} className="absolute inset-0 pointer-events-none z-10"></div>

          {/* Pillars Container */}
          <div ref={pillarsContainerRef} className="absolute inset-0 pointer-events-none z-10"></div>

          {/* Debug Canvas */}
          <canvas
            ref={canvasRef}
            width={800}
            height={500}
            className="absolute inset-0 z-30 pointer-events-none w-full h-full"
          />

          {/* ORIGAMI PAPER AIRPLANE PLAYER */}
          {(gameState === 'playing' || gameState === 'countdown') && (
            <div 
              ref={planeDomRef}
              className="absolute left-[115px] top-0 w-12 h-12 z-20 pointer-events-none transform-gpu transition-transform duration-75"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_0_15px_rgba(0,229,255,0.95)]">
                <polygon points="5,40 92,15 50,55" fill="#ffffff" fillOpacity="0.95" stroke="#00e5ff" strokeWidth="1.5" />
                <polygon points="5,40 92,15 45,80" fill="#00e5ff" fillOpacity="0.88" stroke="#ffffff" strokeWidth="1.5" />
                <line x1="5" y1="40" x2="92" y2="15" stroke="#041a36" strokeWidth="2" />
                <polygon points="5,40 50,55 45,80" fill="#082b54" fillOpacity="0.9" />
              </svg>
            </div>
          )}

          {/* INTRO SCREEN OR COUNTDOWN SCREEN */}
          {gameState === 'intro' && (
            <HeroTransition onLaunch={handleLaunch} countdown={null} />
          )}

          {gameState === 'countdown' && (
            <HeroTransition onLaunch={handleLaunch} countdown={countdown} />
          )}

          {/* HUD & GAME OVER METRICS */}
          <HUD
            score={score}
            liftEfficiency={liftEfficiency}
            highScore={highScore}
            gameState={gameState}
            flightTime={flightTime}
            onTryAgain={handleLaunch}
            onReturn={() => handleCloseModal()}
          />

        </div>

      </div>
    </div>
  );
};
export default Game;
