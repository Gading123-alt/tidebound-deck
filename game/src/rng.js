// Seeded RNG: the same seed always deals the same dungeon.
export function makeRng(seed) {
  let s = (seed >>> 0) || 987654321;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function shuffle(rng, xs) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const pick = (rng, xs) => xs[Math.floor(rng() * xs.length)];
