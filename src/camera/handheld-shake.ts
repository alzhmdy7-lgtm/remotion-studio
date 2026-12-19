export type ShakeOptions = {
  amplitude?: number;
  frequency?: number;
  decay?: number;
  seed?: number;
};

/** Deterministic, bounded shake. Keep amplitude low and enable it only around motivated events. */
export const handheldShake = (frame: number, {
  amplitude = 2,
  frequency = 0.22,
  decay = 0.08,
  seed = 1,
}: ShakeOptions = {}): {x: number; y: number; rotate: number} => {
  if (![frame, amplitude, frequency, decay, seed].every(Number.isFinite) || amplitude < 0 || frequency < 0 || decay < 0) {
    throw new Error('Shake inputs must be finite; amplitude, frequency and decay cannot be negative');
  }
  const envelope = Math.exp(-decay * Math.max(0, frame));
  const phase = frame * frequency + seed * 12.9898;
  return {
    x: amplitude * envelope * Math.sin(phase * 1.13),
    y: amplitude * 0.68 * envelope * Math.sin(phase * 1.71 + 1.2),
    rotate: amplitude * 0.035 * envelope * Math.sin(phase * 0.83 + 0.4),
  };
};
