export interface Obstacle {
  id: number;
  x: number;
  gapY: number; // Top position of safe opening
  gapHeight: number; // Height of safe opening
  passed: boolean;
  type: 'ring' | 'gate' | 'tunnel';
}

export const getGapHeightForScore = (score: number): number => {
  if (score <= 15) return 220;
  if (score <= 30) return 210;
  if (score <= 50) return 205;
  return 195;
};

export const spawnValidatedObstacle = (
  score: number,
  obstacleId: number,
  initialX: number
): Obstacle => {
  const containerHeight = 500;
  const gapHeight = getGapHeightForScore(score);
  
  // Random vertical offset logic:
  // Center of safe opening = 250px (middle of 500px container) + offset (±150px)
  let offset = (Math.random() * 300) - 150; // Random offset between -150 and +150
  let gapY = Math.floor(250 + offset - (gapHeight / 2));

  // Beatable validation check: gap opening must be within [30px, 470px] boundaries
  const borderMargin = 30;
  const minGapY = borderMargin;
  const maxGapY = containerHeight - gapHeight - borderMargin;

  if (gapY < minGapY) {
    gapY = minGapY;
  } else if (gapY > maxGapY) {
    gapY = maxGapY;
  }

  const types: ('ring' | 'gate' | 'tunnel')[] = ['gate', 'ring', 'tunnel'];
  const type = types[Math.floor(Math.random() * types.length)];

  return {
    id: obstacleId,
    x: initialX,
    gapY,
    gapHeight,
    passed: false,
    type,
  };
};

export const getNextSpawnDistance = (): number => {
  // Random horizontal spacing between obstacle pairs: 420px to 520px
  return Math.floor(Math.random() * 100) + 420;
};
