import React,{useId} from 'react';
import {AbsoluteFill,interpolate,useCurrentFrame} from 'remotion';

export type MaskRevealProps = {
  children: React.ReactNode;
  durationInFrames: number;
  delay?: number;
  direction?: 'left'|'right'|'top'|'bottom';
  feather?: number;
};

/** Reveals children through a viewport-sized SVG luminance mask. */
export const MaskReveal: React.FC<MaskRevealProps> = ({
  children,durationInFrames,delay=0,direction='left',feather=0,
}) => {
  const frame=useCurrentFrame();
  const id=useId().replace(/:/g,'');
  if (!Number.isInteger(durationInFrames)||durationInFrames<1||!Number.isFinite(delay)||delay<0) {
    throw new Error('MaskReveal duration must be a positive integer and delay non-negative');
  }
  if (!['left','right','top','bottom'].includes(direction)) throw new Error('MaskReveal direction is invalid');
  if (!Number.isFinite(feather)||feather<0||feather>80) throw new Error('Mask feather must be between 0 and 80');
  const progress=interpolate(frame,[delay,delay+durationInFrames],[0,1000],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  const horizontal=direction==='left'||direction==='right';
  const size=direction==='left'||direction==='top'?progress:1000-progress;
  const x=direction==='right'?1000-size:0;
  const y=direction==='bottom'?1000-size:0;
  return <AbsoluteFill style={{overflow:'hidden'}}>
    <svg width="100%" height="100%" viewBox="0 0 1000 1000"
      preserveAspectRatio="none" aria-hidden="true"
      style={{position:'absolute',inset:0,pointerEvents:'none'}}>
      <defs>
        <filter id={`${id}-soft`} x="-200" y="-200" width="1400" height="1400"
          filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation={feather}/>
        </filter>
        <mask id={id} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse"
          x="0" y="0" width="1000" height="1000" style={{maskType:'luminance'}}>
          <rect x="0" y="0" width="1000" height="1000" fill="black"/>
          <rect x={horizontal?x:0} y={horizontal?0:y}
            width={horizontal?size:1000} height={horizontal?1000:size}
            fill="white" filter={feather?`url(#${id}-soft)`:undefined}/>
        </mask>
      </defs>
    </svg>
    <div style={{position:'absolute',inset:0,maskImage:`url(#${id})`,
      WebkitMaskImage:`url(#${id})`,maskRepeat:'no-repeat',WebkitMaskRepeat:'no-repeat'}}>
      {children}
    </div>
  </AbsoluteFill>;
};
