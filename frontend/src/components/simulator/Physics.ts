export interface PhysicsState {
  y: number;
  velocityY: number;
  angle: number;
}

export const PHYSICS_CONFIG = {
  gravity: 0.22,      // Very floaty gravity
  drag: 0.99,
  liftForce: 5.2,     // Gentle lift impulse
  terminalVelocity: 10,
  maxCeiling: -50,    // Allow flying too high to trigger death
  maxFloor: 550,      // Allow falling below canvas to trigger death
};

export const lerp = (start: number, end: number, amt: number): number => {
  return (1 - amt) * start + amt * end;
};

export const updatePhysics = (
  state: PhysicsState,
  deltaTime: number,
  isLiftActive: boolean
): PhysicsState => {
  let velocityY = state.velocityY;

  if (isLiftActive) {
    velocityY = -PHYSICS_CONFIG.liftForce;
  } else {
    velocityY += PHYSICS_CONFIG.gravity * (deltaTime * 60);
  }

  // Apply drag
  velocityY *= PHYSICS_CONFIG.drag;

  // Cap velocity
  if (velocityY > PHYSICS_CONFIG.terminalVelocity) {
    velocityY = PHYSICS_CONFIG.terminalVelocity;
  }

  // Calculate new position
  let newY = state.y + velocityY * (deltaTime * 60);

  // Target angle based on velocity direction
  let targetAngle = 0;
  if (velocityY < 0) {
    targetAngle = -25; // Ascending
  } else if (velocityY > 2) {
    targetAngle = lerp(0, 60, Math.min(1, (velocityY - 2) / 6)); // Interpolate to 60deg falling
  }

  // Interpolate rotation angle smoothly
  const newAngle = lerp(state.angle, targetAngle, 0.15 * (deltaTime * 60));

  return {
    y: newY,
    velocityY,
    angle: newAngle,
  };
};
