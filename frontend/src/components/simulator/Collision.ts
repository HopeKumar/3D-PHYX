export interface HitBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const getPlaneHitbox = (planeY: number): HitBox => {
  const planeLeft = 115;
  const planeSize = 48; // Visual plane size (w-12 h-12)
  
  // Custom centered hitbox (70% width, 60% height)
  const hitboxWidth = planeSize * 0.70;
  const hitboxHeight = planeSize * 0.60;

  const left = planeLeft + (planeSize - hitboxWidth) / 2;
  const top = planeY + (planeSize - hitboxHeight) / 2;

  return {
    left,
    right: left + hitboxWidth,
    top,
    bottom: top + hitboxHeight,
  };
};

export const checkCollision = (
  planeY: number,
  obstacles: Array<{ x: number; gapY: number; gapHeight: number; passed: boolean }>
): boolean => {
  const planeBox = getPlaneHitbox(planeY);
  const pillarWidth = 50;

  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];

    // Mark as passed and disable collider once plane clears obstacle right + 8px
    if (planeBox.left > obs.x + pillarWidth + 8) {
      obs.passed = true;
      continue;
    }

    // Skip colliders for passed pillars
    if (obs.passed) {
      continue;
    }

    const obsLeft = obs.x;
    const obsRight = obs.x + pillarWidth;

    // Check horizontal overlap
    const isOverlappingX = planeBox.right > obsLeft && planeBox.left < obsRight;

    if (isOverlappingX) {
      // Collide with top pillar if plane top is above top gap boundary
      const collideTop = planeBox.top < obs.gapY;
      
      // Collide with bottom pillar if plane bottom is below bottom gap boundary
      const collideBottom = planeBox.bottom > (obs.gapY + obs.gapHeight);

      if (collideTop || collideBottom) {
        return true;
      }
    }
  }

  return false;
};
