import {interpolate} from 'remotion';

type EasingFunction = (input: number) => number;

export type FrameRange = readonly [number, number];

/** Maps a frame range to a clamped 0..1 progress value. */
export const rangeProgress = (
  frame: number,
  range: FrameRange,
  easing?: EasingFunction,
): number => interpolate(frame, range, [0, 1], {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
  ...(easing ? {easing} : {}),
});

/** Maps progress to any numeric interval with explicit clamping. */
export const rangeValue = (
  frame: number,
  range: FrameRange,
  output: readonly [number, number],
  easing?: EasingFunction,
): number => interpolate(frame, range, output, {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
  ...(easing ? {easing} : {}),
});

export const secondsToFrames = (seconds: number, fps: number): number => {
  if (!Number.isFinite(seconds) || seconds < 0) throw new Error('seconds must be a finite non-negative number');
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('fps must be a positive number');
  return Math.round(seconds * fps);
};

export const framesToSeconds = (frames: number, fps: number): number => {
  if (!Number.isFinite(frames) || frames < 0) throw new Error('frames must be a finite non-negative number');
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('fps must be a positive number');
  return frames / fps;
};
