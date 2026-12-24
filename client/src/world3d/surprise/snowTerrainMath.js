/**
 * Shared heightfield for the Starlight Sanctum snowy rolling hills.
 * Every grounded prop (tree, snowman, gift, sleigh runners, tracks, snow spray)
 * samples this exact function so nothing floats or clips through the terrain.
 */
export function getSnowHeight(x, z) {
  // Broad gentle rolling hills in front and behind
  const roll1 = Math.sin(x * 0.085 + 0.4) * Math.cos(z * 0.075 - 0.2) * 0.55;
  const roll2 = Math.sin(x * 0.19 - z * 0.14) * 0.18;

  // Softly lift the right side slightly behind the tree & far horizon crest
  const backRidge = Math.max(0, -z - 8) * 0.065;
  const horizonWave = Math.sin(x * 0.12 + 1.1) * Math.min(1, Math.max(0, (-z - 6) / 14)) * 0.9;

  // Keep the sleigh foreground track & gift landing patch extra gentle and readable
  const flatMask = Math.exp(-Math.pow((z - 1.2) / 5.5, 2));
  const detail = (roll1 + roll2) * (1 - 0.55 * flatMask);

  return -0.22 + detail + backRidge + horizonWave;
}

/**
 * Computes normalized surface normal at (x, z) via finite differences.
 */
export function getSnowNormal(x, z) {
  const eps = 0.25;
  const hL = getSnowHeight(x - eps, z);
  const hR = getSnowHeight(x + eps, z);
  const hD = getSnowHeight(x, z - eps);
  const hU = getSnowHeight(x, z + eps);
  const nx = hL - hR;
  const ny = 2 * eps;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}
