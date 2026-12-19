import {Easing} from 'remotion';

/** Reusable motion curves. Select by intent rather than applying one curve everywhere. */
export const motionEasing = {
  smooth: Easing.bezier(0.22, 1, 0.36, 1),
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  exit: Easing.bezier(0.7, 0, 0.84, 0),
  standard: Easing.bezier(0.4, 0, 0.2, 1),
  linear: Easing.linear,
} as const;
