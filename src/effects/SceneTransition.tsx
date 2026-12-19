import React from 'react';
import {interpolate,useCurrentFrame,useVideoConfig} from 'remotion';

export type SceneTransitionProps = {
  children: React.ReactNode;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  distance?: number;
  direction?: 'x' | 'y';
  /** Pass the containing Sequence duration to make the exit relative to this scene. */
  sceneDurationInFrames?: number;
};

/** Frame-driven scene entrance/exit. Place inside a Remotion Sequence for local scene timing. */
export const SceneTransition: React.FC<SceneTransitionProps> = ({
  children,fadeInFrames=18,fadeOutFrames=18,distance=36,direction='y',sceneDurationInFrames,
}) => {
  const frame=useCurrentFrame();
  const {durationInFrames:compositionDuration}=useVideoConfig();
  const durationInFrames=sceneDurationInFrames??compositionDuration;
  if (!Number.isInteger(durationInFrames) || durationInFrames<1) throw new Error('Scene duration must be a positive integer');
  if (![fadeInFrames,fadeOutFrames,distance].every(Number.isFinite) ||
      fadeInFrames<0 || fadeOutFrames<0 || distance<0) {
    throw new Error('Transition values must be finite and non-negative');
  }
  const enter=fadeInFrames===0?1:interpolate(frame,[0,fadeInFrames],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  const exit=fadeOutFrames===0?1:interpolate(
    frame,[Math.max(0,durationInFrames-1-fadeOutFrames),Math.max(1,durationInFrames-1)],[1,0],
    {extrapolateLeft:'clamp',extrapolateRight:'clamp'},
  );
  const opacity=Math.min(enter,exit);
  const offset=(1-enter)*distance-(1-exit)*distance*0.65;
  const transform=direction==='x'
    ? 'translate3d('+offset+'px,0,0)'
    : 'translate3d(0,'+offset+'px,0)';
  return <div style={{width:'100%',height:'100%',opacity,transform,willChange:'opacity, transform'}}>
    {children}
  </div>;
};
