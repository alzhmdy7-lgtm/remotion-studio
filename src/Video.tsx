import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const StudioStarter: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = interpolate(frame, [0, 1.1 * fps], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const exit = interpolate(frame, [4.7 * fps, 6 * fps], [1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.84, 0),
  });
  return (
    <AbsoluteFill style={{backgroundColor:'#F4F0E8', justifyContent:'center', alignItems:'center', overflow:'hidden'}}>
      <div style={{position:'absolute', width:900, height:900, borderRadius:'50%', border:'1px solid rgba(22,74,61,0.13)', transform:`scale(${0.82 + progress * 0.18})`, opacity:0.8}} />
      <div style={{position:'absolute', width:650, height:650, borderRadius:'50%', border:'1px solid rgba(22,74,61,0.10)', transform:`scale(${1.12 - progress * 0.12})`, opacity:0.8}} />
      <div style={{opacity:progress * exit, translate:`0px ${(1-progress)*42}px`, scale:0.94 + progress*0.06, textAlign:'center'}}>
        <div style={{fontFamily:'Arial, sans-serif', fontWeight:700, fontSize:112, letterSpacing:-5, color:'#164A3D'}}>REMOTION STUDIO</div>
        <div style={{marginTop:26, fontFamily:'Arial, sans-serif', fontSize:30, letterSpacing:7, color:'#A77B3D'}}>MOTION · DESIGN · STORY</div>
      </div>
      <div style={{position:'absolute', bottom:90, width:220, height:3, backgroundColor:'rgba(22,74,61,0.14)', borderRadius:10, overflow:'hidden'}}>
        <div style={{height:'100%', width:`${Math.min(100, (frame/(6*fps))*100)}%`, backgroundColor:'#A77B3D'}} />
      </div>
    </AbsoluteFill>
  );
};
