import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {activeWordAt,type WordTiming} from './timing';

export type CaptionTrackProps = {
  words: readonly WordTiming[];
  startFrame?: number;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  activeColor?: string;
  background?: string;
  padding?: string;
  direction?: 'rtl' | 'ltr';
};

/** Displays supplied word-timed captions and highlights the active word. */
export const CaptionTrack: React.FC<CaptionTrackProps> = ({
  words,startFrame=0,fontFamily='sans-serif',fontSize=44,
  color='#FFFFFF',activeColor='#D8B36A',background='rgba(0,0,0,0.58)',
  padding='14px 22px',direction='rtl',
}) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const time=(frame-startFrame)/fps;
  const active=activeWordAt(time,words);
  return <div dir={direction} style={{
    display:'flex',flexWrap:'wrap',justifyContent:'center',alignItems:'center',
    gap:'0.28em',fontFamily,fontSize,fontWeight:700,color,
    background,padding,borderRadius:12,lineHeight:1.55,
  }}>
    {words.map((word,index)=>(
      <span key={index} style={{
        color:index===active?activeColor:color,
        opacity:active===-1?0.88:index<=active?1:0.68,
      }}>{word.text}</span>
    ))}
  </div>;
};
