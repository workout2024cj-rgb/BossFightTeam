// Seeded random numbers, stored in the world so a fight can be replayed exactly.
export function random(world) {
  world.seed = (world.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(world.seed ^ (world.seed >>> 15), 1 | world.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const between = (world, [min, max]) => min + (max - min) * random(world);

export function pickWeighted(world, weights) {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  let roll = random(world) * entries.reduce((sum, [, w]) => sum + w, 0);
  for (const [name, weight] of entries) if ((roll -= weight) < 0) return name;
  return entries.at(-1)?.[0];
}
