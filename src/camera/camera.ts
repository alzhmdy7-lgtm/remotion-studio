import type {CSSProperties} from 'react';

export type CameraTransform = {
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  z?: number;
};

/** Converts a camera transform to a deterministic CSS transform. */
export const cameraTransform = ({
  x = 0, y = 0, scale = 1, rotate = 0, z = 0,
}: CameraTransform): CSSProperties => {
  if (![x, y, scale, rotate, z].every(Number.isFinite) || scale <= 0) {
    throw new Error('Camera values must be finite and scale must be greater than zero');
  }
  return {
    transform: `translate3d(${x}px, ${y}px, ${z}px) rotate(${rotate}deg) scale(${scale})`,
    transformOrigin: '50% 50%',
    willChange: 'transform',
  };
};

export type CameraKeyframe = {frame: number} & CameraTransform;

/** Linear interpolation between ordered camera keyframes; easing can be applied before calling. */
export const interpolateCamera = (frame: number, keyframes: readonly CameraKeyframe[]): Required<CameraTransform> => {
  if (keyframes.length === 0) throw new Error('At least one camera keyframe is required');
  if (!Number.isFinite(frame)) throw new Error('Camera frame must be finite');
  if (keyframes.some((key, index) => !Number.isFinite(key.frame) ||
    [key.x,key.y,key.scale,key.rotate,key.z].some((value) => value !== undefined && !Number.isFinite(value)) ||
    (key.scale !== undefined && key.scale <= 0) ||
    (index > 0 && key.frame <= keyframes[index - 1].frame))) {
    throw new Error('Camera keyframes must have finite values, positive scales, and strictly increasing frames');
  }
  const first = keyframes[0];
  const last = keyframes[keyframes.length - 1];
  if (frame <= first.frame) return {x:first.x ?? 0,y:first.y ?? 0,scale:first.scale ?? 1,rotate:first.rotate ?? 0,z:first.z ?? 0};
  if (frame >= last.frame) return {x:last.x ?? 0,y:last.y ?? 0,scale:last.scale ?? 1,rotate:last.rotate ?? 0,z:last.z ?? 0};
  const rightIndex = keyframes.findIndex((key) => key.frame >= frame);
  const a = keyframes[rightIndex - 1];
  const b = keyframes[rightIndex];
  const t = (frame - a.frame) / (b.frame - a.frame);
  const mix = (start = 0, end = 0) => start + (end - start) * t;
  return {
    x:mix(a.x,b.x), y:mix(a.y,b.y), scale:mix(a.scale ?? 1,b.scale ?? 1),
    rotate:mix(a.rotate,b.rotate), z:mix(a.z,b.z),
  };
};
