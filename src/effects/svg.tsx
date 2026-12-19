import React from 'react';

export type SvgPathProps = {
  d: string;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  opacity?: number;
  lineCap?: 'butt' | 'round' | 'square';
  lineJoin?: 'miter' | 'round' | 'bevel';
};

/** Consistent vector path primitive with explicit geometry and stroke defaults. */
export const SvgPath: React.FC<SvgPathProps> = ({
  d, stroke = 'currentColor', strokeWidth = 2, fill = 'none',
  opacity = 1, lineCap = 'round', lineJoin = 'round',
}) => (
  <path d={d} stroke={stroke} strokeWidth={strokeWidth} fill={fill}
    opacity={opacity} strokeLinecap={lineCap} strokeLinejoin={lineJoin} />
);

export type SvgFrameProps = {
  width: number;
  height: number;
  viewBox?: string;
  children: React.ReactNode;
};

/** Responsive SVG canvas; all geometry remains vector-based. */
export const SvgFrame: React.FC<SvgFrameProps> = ({width,height,viewBox,children}) => (
  <svg width={width} height={height} viewBox={viewBox ?? `0 0 ${width} ${height}`}
    xmlns="http://www.w3.org/2000/svg" role="img" style={{display:'block',overflow:'visible'}}>
    {children}
  </svg>
);
