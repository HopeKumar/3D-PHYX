import { HitBox, getPlaneHitbox } from './Collision';

export interface ParallaxBackground {
  gridOffset: number;
  cloudsOffset: number;
  formulasOffset: number;
}

export const updateBackgroundOffsets = (
  bg: ParallaxBackground,
  speed: number,
  deltaTime: number
): ParallaxBackground => {
  const scrollFactor = deltaTime * 60 * speed;
  return {
    gridOffset: (bg.gridOffset + scrollFactor * 0.5) % 800,
    cloudsOffset: (bg.cloudsOffset + scrollFactor * 0.2) % 800,
    formulasOffset: (bg.formulasOffset + scrollFactor * 0.8) % 800,
  };
};

export const renderDebugOverlay = (
  canvasCtx: CanvasRenderingContext2D,
  planeY: number,
  obstacles: any[],
  fps: number,
  velocity: number,
  gravity: number,
  distance: number,
  collisionState: boolean
) => {
  // Clear any existing debug outlines on canvas
  canvasCtx.clearRect(0, 0, 800, 500);

  // 1. Draw Plane Hitbox (Red)
  const planeBox = getPlaneHitbox(planeY);
  canvasCtx.strokeStyle = '#ef4444';
  canvasCtx.lineWidth = 2;
  canvasCtx.strokeRect(
    planeBox.left,
    planeBox.top,
    planeBox.right - planeBox.left,
    planeBox.bottom - planeBox.top
  );
  canvasCtx.fillStyle = 'rgba(239, 68, 68, 0.15)';
  canvasCtx.fillRect(
    planeBox.left,
    planeBox.top,
    planeBox.right - planeBox.left,
    planeBox.bottom - planeBox.top
  );

  // 2. Draw Obstacle Hitboxes (Green)
  const pillarWidth = 50;
  canvasCtx.strokeStyle = '#22c55e';
  canvasCtx.fillStyle = 'rgba(34, 197, 94, 0.12)';
  obstacles.forEach((obs) => {
    if (obs.passed) return;

    // Top Pillar Box
    canvasCtx.strokeRect(obs.x, 0, pillarWidth, obs.gapY);
    canvasCtx.fillRect(obs.x, 0, pillarWidth, obs.gapY);

    // Bottom Pillar Box
    canvasCtx.strokeRect(obs.x, obs.gapY + obs.gapHeight, pillarWidth, 500 - (obs.gapY + obs.gapHeight));
    canvasCtx.fillRect(obs.x, obs.gapY + obs.gapHeight, pillarWidth, 500 - (obs.gapY + obs.gapHeight));
  });

  // 3. Draw Debug Text HUD Overlay
  canvasCtx.fillStyle = 'rgba(4, 26, 54, 0.85)';
  canvasCtx.fillRect(10, 10, 260, 130);
  canvasCtx.strokeStyle = '#00e5ff';
  canvasCtx.strokeRect(10, 10, 260, 130);

  canvasCtx.fillStyle = '#00e5ff';
  canvasCtx.font = '10px monospace';
  canvasCtx.fillText(`[DEBUG PANEL - PRESS 'D' TO HIDE]`, 20, 28);
  canvasCtx.fillStyle = '#ffffff';
  canvasCtx.fillText(`FPS:             ${Math.round(fps)}`, 20, 48);
  canvasCtx.fillText(`VELOCITY Y:      ${velocity.toFixed(3)} px/f`, 20, 64);
  canvasCtx.fillText(`GRAVITY:         ${gravity.toFixed(3)} px/f²`, 20, 80);
  canvasCtx.fillText(`PLANE Y:         ${planeY.toFixed(1)} px`, 20, 96);
  canvasCtx.fillText(`COLLISION STATE: ${collisionState ? 'COLLIDING!' : 'SAFE'}`, 20, 112);
  canvasCtx.fillText(`DISTANCE REF:    ${distance.toFixed(1)} m`, 20, 128);
};
