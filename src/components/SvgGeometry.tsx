import React from 'react';
import {interpolate,useCurrentFrame} from 'remotion';

type Common = {
  durationInFrames?: number;
  delay?: number;
  exitInFrames?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  opacity?: number;
  scale?: number;
  rotate?: number;
  lineCap?: 'butt'|'round'|'square';
  lineJoin?: 'miter'|'round'|'bevel';
};
type Geometry =
  | {shape:'circle';cx:number;cy:number;r:number}
  | {shape:'ellipse';cx:number;cy:number;rx:number;ry:number}
  | {shape:'rect';x:number;y:number;width:number;height:number;rx?:number;ry?:number}
  | {shape:'line';x1:number;y1:number;x2:number;y2:number}
  | {shape:'polygon'|'polyline';points:string}
  | {shape:'path';d:string};
export type SvgGeometryProps = Common & Geometry;

/** Frame-driven SVG geometry primitive for precise abstract and editorial motion design. */
export const SvgGeometry: React.FC<SvgGeometryProps> = (props) => {
  const frame=useCurrentFrame();
  const {durationInFrames,delay=0,exitInFrames=0,stroke='currentColor',
    strokeWidth=2,fill='none',opacity=1,scale=1,rotate=0,lineCap='round',lineJoin='round'}=props;
  if (![delay,exitInFrames,strokeWidth,opacity,scale,rotate].every(Number.isFinite) ||
    delay<0||exitInFrames<0||strokeWidth<0||opacity<0||opacity>1||scale<=0) {
    throw new Error('SvgGeometry visual values are invalid');
  }
  if (durationInFrames!==undefined&&(!Number.isInteger(durationInFrames)||durationInFrames<1)) {
    throw new Error('SvgGeometry durationInFrames must be a positive integer');
  }

  const geometryValues = (() => {
    switch (props.shape) {
      case 'circle': return [props.cx,props.cy,props.r];
      case 'ellipse': return [props.cx,props.cy,props.rx,props.ry];
      case 'rect': return [props.x,props.y,props.width,props.height,props.rx??0,props.ry??0];
      case 'line': return [props.x1,props.y1,props.x2,props.y2];
      case 'polygon':
      case 'polyline':
        if (!props.points.trim()) throw new Error('SvgGeometry points must not be empty');
        return [];
      case 'path':
        if (!props.d.trim()) throw new Error('SvgGeometry path data must not be empty');
        return [];
    }
  })();
  if (!geometryValues.every(Number.isFinite) ||
    (props.shape==='circle'&&props.r<0) ||
    (props.shape==='ellipse'&&(props.rx<0||props.ry<0)) ||
    (props.shape==='rect'&&(props.width<0||props.height<0||(props.rx??0)<0||(props.ry??0)<0))) {
    throw new Error('SvgGeometry coordinates and dimensions must be finite and dimensions non-negative');
  }

  const enter=durationInFrames===undefined?1:interpolate(frame,[delay,delay+durationInFrames],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  const exitStart=durationInFrames===undefined?delay:delay+durationInFrames;
  const exit=exitInFrames===0?1:interpolate(frame,[exitStart,exitStart+exitInFrames],[1,0],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  const common={stroke,strokeWidth,fill,strokeLinecap:lineCap,strokeLinejoin:lineJoin,
    opacity:opacity*enter*exit,transform:`rotate(${rotate}) scale(${scale})`,
    transformOrigin:'center',transformBox:'fill-box'};
  switch(props.shape) {
    case 'circle': return <circle {...common} cx={props.cx} cy={props.cy} r={props.r}/>;
    case 'ellipse': return <ellipse {...common} cx={props.cx} cy={props.cy} rx={props.rx} ry={props.ry}/>;
    case 'rect': return <rect {...common} x={props.x} y={props.y} width={props.width}
      height={props.height} rx={props.rx} ry={props.ry}/>;
    case 'line': return <line {...common} x1={props.x1} y1={props.y1} x2={props.x2} y2={props.y2}/>;
    case 'polygon': return <polygon {...common} points={props.points}/>;
    case 'polyline': return <polyline {...common} points={props.points}/>;
    case 'path': return <path {...common} d={props.d}/>;
  }
};
