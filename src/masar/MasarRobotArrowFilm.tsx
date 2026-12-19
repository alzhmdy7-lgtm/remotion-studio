import React from "react";
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from "remotion";
import {MasarRobot3DStage} from "./MasarRobot3DStage";

const W=1080, H=1920, GREEN="#176B50", DEEP="#0D5944", GOLD="#D9AA32";
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const ease=Easing.bezier(.16,1,.3,1);
const smooth=Easing.bezier(.65,0,.35,1);
const v=(f:number,a:number,b:number,x:number,y:number,e=ease)=>interpolate(f,[a,b],[x,y],{...clamp,easing:e});
const arch="M100 8 L196 210 L166 210 L100 70 L34 210 L4 210 Z";


function Cursor({x,y,scale=1,opacity=1}:{x:number;y:number;scale?:number;opacity?:number}){
 return <div style={{position:"absolute",left:x,top:y,width:200,height:230,transform:`translate(-50%,-50%) scale(${scale})`,opacity,zIndex:30,filter:"drop-shadow(0 12px 18px #164d3d22)"}}>
  <svg viewBox="0 0 200 230" width="200" height="230"><path d={arch} fill={GREEN}/></svg>
 </div>;
}

function Wordmark({f}:{f:number}){
 const reveal=v(f,174,205,0,1);
 const shine=v(f,215,246,-500,1150,smooth);
 return <div style={{position:"absolute",left:0,right:0,top:760,textAlign:"center",opacity:reveal,transform:`translateY(${v(f,174,205,100,0)}px) scale(${v(f,174,205,.72,1)})`,zIndex:12}}>
  <svg viewBox="0 0 820 330" width="820" height="330">
   <defs><clipPath id="logoReveal"><rect x="0" y="0" width={820*reveal} height="330"/></clipPath></defs>
   <g clipPath="url(#logoReveal)">
    <text x="410" y="145" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="112" fontWeight="800" letterSpacing="5" fill={GREEN}>M<tspan fill={GOLD}>A</tspan>SAR</text>
    <text x="410" y="255" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="88" fontWeight="700" fill={GREEN}>مسار</text>
    <path d="M410 15 L450 104 L431 104 L410 58 L389 104 L370 104Z" fill={GREEN}/>
   </g>
   <path d={`M${shine} 0 l130 0 l-150 330 l-130 0Z`} fill="white" opacity={v(f,215,246,0,.48)}/>
  </svg>
 </div>;
}

export const MasarRobotArrowFilm:React.FC=()=>{
 const f=useCurrentFrame();
 const robotIn=v(f,24,52,-620,0);
 const robotFade=v(f,30,48,0,1);
 const robotOut=v(f,150,178,0,1);
 const robotY=robotIn+v(f,150,178,0,1180);
 const robotScale=v(f,150,178,1,.08,smooth);
 const cx=W/2, cy=H/2;
 const points=[{f:0,x:cx,y:cy},{f:52,x:cx,y:cy},{f:112,x:cx+230,y:cy-30},{f:132,x:cx-230,y:cy-30},{f:151,x:cx,y:cy-235},{f:174,x:cx,y:cy},{f:280,x:cx,y:cy},{f:419,x:cx,y:cy}];
 const frames=points.map(p=>p.f);
 const x=interpolate(f,frames,points.map(p=>p.x),{...clamp,easing:ease});
 const y=interpolate(f,frames,points.map(p=>p.y),{...clamp,easing:ease});
 const click=[112,132,151,174].reduce((a,t)=>Math.max(a,1-Math.abs(f-t)/7),0);
 const cursorOut=v(f,242,274,1,0,smooth);
 const logoOut=v(f,330,400,0,1180,ease);
 const logoFade=1-v(f,365,410,0,1,ease);
 const cursorX=f<274?x:cx;
 const cursorY=f<274?y:cy;
 const archFade=f<222?1:f<258?1-v(f,222,258,0,1,smooth):f<274?0:v(f,274,310,0,1,ease);
 const camera=v(f,0,52,720,0,ease)+v(f,274,419,0,-720,ease);
 return <AbsoluteFill style={{background:"#fff",overflow:"hidden"}}>
  <div style={{position:"absolute",inset:-80,transform:`translateY(${camera}px)`,background:"radial-gradient(ellipse at 50% 48%,#e9f3ee 0%,#fff 62%)"}}/>
  <div style={{position:"absolute",inset:0,opacity:robotFade*(1-robotOut),transform:`translateY(${robotIn}px) scale(${robotScale})`,transformOrigin:"50% 50%",zIndex:10,pointerEvents:"none"}}><MasarRobot3DStage/></div>
  <div style={{position:"absolute",inset:0,transform:`translateY(${logoOut}px)`,opacity:logoFade}}><Wordmark f={f}/></div>
  <Cursor x={cursorX} y={cursorY} scale={1-click*.09} opacity={archFade*cursorOut}/>
  {f>258&&f<330?<div style={{position:"absolute",left:cx-100,top:cy-115,width:200,height:230,opacity:v(f,258,290,0,1)*v(f,310,330,1,0),zIndex:32}}><svg viewBox="0 0 200 230" width="200" height="230"><path d={arch} fill={GREEN}/></svg></div>:null}
 </AbsoluteFill>;
};
