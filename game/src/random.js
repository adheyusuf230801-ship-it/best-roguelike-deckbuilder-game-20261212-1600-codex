// A compact integer generator; every random choice belongs to the run, never the clock.
export function seeded(seed) {
  let value = (Number(seed) >>> 0) || 0x71f29;
  return () => {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    return (value >>> 0) / 4294967296;
  };
}
export function shuffle(items, random) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export const pick = (items, random) => items[Math.floor(random() * items.length)];
