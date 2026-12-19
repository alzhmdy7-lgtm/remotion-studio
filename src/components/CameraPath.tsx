import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {cameraTransform,interpolateCamera,type CameraKeyframe} from '../camera/camera';

export type CameraPathProps = {
  children: React.ReactNode;
  keyframes: readonly CameraKeyframe[];
  /** Optional easing curve applied to each segment's normalized progress. */
  easing?: (progress:number)=>number;
};

/** Applies a deterministic camera move sampled from ordered frame keyframes. */
export const CameraPath: React.FC<CameraPathProps> = ({children,keyframes,easing}) => {
  const frame=useCurrentFrame();
  if (keyframes.length===0) throw new Error('CameraPath requires at least one keyframe');
  const sampled=easing?sampleWithEasing(frame,keyframes,easing):interpolateCamera(frame,keyframes);
  return <AbsoluteFill style={cameraTransform(sampled)}>{children}</AbsoluteFill>;
};

const sampleWithEasing = (
  frame:number,
  keyframes:readonly CameraKeyframe[],
  easing:(progress:number)=>number,
) => {
  if (!Number.isFinite(frame)) throw new Error('CameraPath frame must be finite');
  if (keyframes.some((key,index)=>!Number.isFinite(key.frame)||
    (index>0&&key.frame<=keyframes[index-1].frame))) {
    throw new Error('CameraPath keyframes must have finite, strictly increasing frames');
  }
  if (frame<=keyframes[0].frame) return interpolateCamera(frame,keyframes.slice(0,1));
  const last=keyframes[keyframes.length-1];
  if (frame>=last.frame) return interpolateCamera(frame,keyframes.slice(-1));
  const right=keyframes.findIndex((key)=>key.frame>=frame);
  const a=keyframes[right-1],b=keyframes[right];
  const raw=(frame-a.frame)/(b.frame-a.frame);
  const t=easing(raw);
  if (!Number.isFinite(t)||t<0||t>1) throw new Error('CameraPath easing must return a value between 0 and 1');
  return interpolateCamera(a.frame+(b.frame-a.frame)*t,[a,b]);
};
