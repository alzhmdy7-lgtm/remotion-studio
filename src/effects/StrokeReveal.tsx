import React from 'react';
import {interpolate,useCurrentFrame} from 'remotion';

export type StrokeRevealProps = {
  d: string;
  durationInFrames: number;
  delay?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  lineCap?: 'butt'|'round'|'square';
  lineJoin?: 'miter'|'round'|'bevel';
  reverse?: boolean;
};

/** Reveals an SVG path progressively using normalized path length. */
export const StrokeReveal: React.FC<StrokeRevealProps> = ({
  d,durationInFrames,delay=0,stroke='currentColor',strokeWidth=4,
  fill='none',lineCap='round',lineJoin='round',reverse=false,
}) => {
  const frame=useCurrentFrame();
  if (typeof d!=='string'||!d.trim()) throw new Error('StrokeReveal requires a non-empty SVG path');
  if (!Number.isInteger(durationInFrames)||durationInFrames<1||!Number.isFinite(delay)||delay<0) {
    throw new Error('StrokeReveal duration must be a positive integer and delay non-negative');
  }
  if (!Number.isFinite(strokeWidth)||strokeWidth<=0) throw new Error('Stroke width must be positive');
  const progress=interpolate(frame,[delay,delay+durationInFrames],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  const dashOffset=reverse?-1000+progress*1000:1000-progress*1000;
  return <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth}
    strokeLinecap={lineCap} strokeLinejoin={lineJoin}
    pathLength={1000} strokeDasharray="1000 1000" strokeDashoffset={dashOffset}/>;
};
