import {spring} from 'remotion';

type SpringConfig = NonNullable<Parameters<typeof spring>[0]['config']>;

/** Frame-based spring progress with a stable, clamped result for reusable motion. */
export const springProgress = (
  frame: number,
  fps: number,
  config: SpringConfig = {},
): number => {
  if (!Number.isFinite(frame) || frame < 0) throw new Error('frame must be a non-negative finite number');
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('fps must be a positive finite number');
  return spring({frame,fps,config});
};
