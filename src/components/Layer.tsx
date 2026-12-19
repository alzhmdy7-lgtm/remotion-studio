import React from 'react';

export type LayerProps = {
  children: React.ReactNode;
  zIndex?: number;
  x?: number;
  y?: number;
  width?: number | string;
  height?: number | string;
  opacity?: number;
  rotate?: number;
  scale?: number;
  anchor?: string;
  style?: React.CSSProperties;
};

/** Positioned visual layer with explicit stacking and deterministic transform values. */
export const Layer: React.FC<LayerProps> = ({
  children,zIndex=0,x=0,y=0,width='100%',height='100%',
  opacity=1,rotate=0,scale=1,anchor='50% 50%',style,
}) => {
  const values=[x,y,opacity,rotate,scale];
  if (!values.every(Number.isFinite) || scale<=0 || opacity<0 || opacity>1) {
    throw new Error('Layer transform values must be finite; scale > 0 and opacity between 0 and 1');
  }
  return <div style={{
    position:'absolute',left:x,top:y,width,height,zIndex,opacity,
    transform:`rotate(${rotate}deg) scale(${scale})`,
    transformOrigin:anchor,willChange:'transform, opacity',...style,
  }}>{children}</div>;
};
