import React,{useId} from 'react';
import {AbsoluteFill,interpolate,useCurrentFrame} from 'remotion';

export type MaskRevealProps = {
  children: React.ReactNode;
  durationInFrames: number;
  delay?: number;
  direction?: 'left'|'right'|'top'|'bottom';
  feather?: number;
};

/** Reveals its children through an animated SVG mask with optional soft edge. */
export const MaskReveal: React.FC<MaskRevealProps> = ({
  children,durationInFrames,delay=0,direction='left',feather=0,
}) => {
  const frame=useCurrentFrame();
  const id=useId().replace(/:/g,'');
  if (!Number.isInteger(durationInFrames)||durationInFrames<1||!Number.isFinite(delay)||delay<0) {
    throw new Error('MaskReveal duration must be a positive integer and delay non-negative');
  }
  if (!Number.isFinite(feather)||feather<0||feather>80) throw new Error('Mask feather must be between 0 and 80');
  const progress=interpolate(frame,[delay,delay+durationInFrames],[0,100],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  const horizontal=direction==='left'||direction==='right';
  const size=direction==='left'||direction==='top'?progress:100-progress;
  const x=direction==='right'?100-size:0;
  const y=direction==='bottom'?100-size:0;
  return <AbsoluteFill style={{overflow:'hidden'}}>
    <svg width="0" height="0" style={{position:'absolute'}}>
      <defs>
        <mask id={id} maskUnits="objectBoundingBox" x="0" y="0" width="1" height="1">
          <rect x="0" y="0" width="1" height="1" fill="black"/>
          <rect x={horizontal?x/100:0} y={horizontal?0:y/100}
            width={horizontal?size/100:1} height={horizontal?1:size/100}
            fill="white" style={feather?{filter:`blur(${feather}px)`}:undefined}/>
        </mask>
      </defs>
    </svg>
    <div style={{position:'absolute',inset:0,mask:`url(#${id})`,WebkitMask:`url(#${id})`}}>
      {children}
    </div>
  </AbsoluteFill>;
};
