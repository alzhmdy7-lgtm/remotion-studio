import React from 'react';
import {AbsoluteFill,interpolate,useCurrentFrame} from 'remotion';

export type LightSweepProps = {
  durationInFrames: number;
  delay?: number;
  angle?: number;
  width?: number;
  color?: string;
  opacity?: number;
  blur?: number;
};

/** A restrained, frame-driven specular sweep overlay for logos and graphic surfaces. */
export const LightSweep: React.FC<LightSweepProps> = ({
  durationInFrames,delay=0,angle=-18,width=18,color='#FFFFFF',opacity=0.42,blur=8,
}) => {
  const frame=useCurrentFrame();
  if (!Number.isInteger(durationInFrames)||durationInFrames<1||!Number.isFinite(delay)||delay<0) {
    throw new Error('LightSweep duration must be a positive integer and delay non-negative');
  }
  if (![angle,width,opacity,blur].every(Number.isFinite)||width<=0||opacity<0||opacity>1||blur<0) {
    throw new Error('LightSweep visual values are invalid');
  }
  const progress=interpolate(frame,[delay,delay+durationInFrames],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  const x=interpolate(progress,[0,1],[-width,100+width]);
  const visible=progress>0&&progress<1?1:0;
  return <AbsoluteFill style={{overflow:'hidden',pointerEvents:'none',opacity:visible*opacity}}>
    <div style={{
      position:'absolute',top:'-25%',left:`${x}%`,width:`${width}%`,height:'150%',
      transform:`translateX(-50%) rotate(${angle}deg)`,
      background:`linear-gradient(90deg, transparent 0%, ${color} 48%, transparent 100%)`,
      filter:`blur(${blur}px)`,mixBlendMode:'screen',
    }}/>
  </AbsoluteFill>;
};
