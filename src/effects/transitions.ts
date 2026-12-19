import {interpolate} from 'remotion';

export type TransitionProgress = {enter: number; exit: number; visible: number};

/** Creates non-overlapping entrance/exit envelopes over absolute composition frames. */
export const transitionProgress = (
  frame: number,
  enter: readonly [number, number],
  exit: readonly [number, number],
): TransitionProgress => {
  if (enter[1] <= enter[0] || exit[1] <= exit[0]) throw new Error('Transition ranges must have positive duration');
  const progress = (range: readonly [number, number]) => interpolate(frame, range, [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const entering = progress(enter);
  const leaving = 1 - progress(exit);
  return {enter:entering, exit:leaving, visible:Math.min(entering, leaving)};
};
