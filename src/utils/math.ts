/** Clamp a number to a closed interval. */
export const clamp = (value: number, min = 0, max = 1): number => {
  if (![value,min,max].every(Number.isFinite) || min > max) throw new Error('Expected finite values and min <= max');
  return Math.min(max,Math.max(min,value));
};

/** Linear interpolation between two values. */
export const lerp = (from: number, to: number, progress: number): number => {
  if (![from,to,progress].every(Number.isFinite)) throw new Error('lerp inputs must be finite');
  return from + (to - from) * progress;
};

/** Maps a value from one interval to another, optionally clamping progress. */
export const mapRange = (
  value: number,
  input: readonly [number,number],
  output: readonly [number,number],
  shouldClamp = false,
): number => {
  if (input[0] === input[1]) throw new Error('Input range cannot have zero length');
  const progress = (value-input[0])/(input[1]-input[0]);
  const t = shouldClamp ? clamp(progress) : progress;
  return lerp(output[0],output[1],t);
};
