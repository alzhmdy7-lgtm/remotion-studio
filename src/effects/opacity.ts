import {interpolate} from 'remotion';

/** Creates a clamped opacity envelope from explicit frame ranges. */
export const opacityAtFrame = (
  frame: number,
  fadeIn: readonly [number,number],
  fadeOut: readonly [number,number],
): number => {
  if (fadeIn[1] <= fadeIn[0] || fadeOut[1] <= fadeOut[0]) {
    throw new Error('Fade ranges must have positive duration');
  }
  const incoming = interpolate(frame,fadeIn,[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const outgoing = interpolate(frame,fadeOut,[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return Math.min(incoming,outgoing);
};
