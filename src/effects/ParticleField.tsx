import React from 'react';
import {useCurrentFrame} from 'remotion';

export type ParticleFieldProps = {
  count?: number;
  seed?: number;
  color?: string;
  minRadius?: number;
  maxRadius?: number;
  drift?: number;
  opacity?: number;
};

/** Deterministic SVG particle field; every particle is stable across renders. */
export const ParticleField: React.FC<ParticleFieldProps> = ({
  count=36,seed=7,color='#FFFFFF',minRadius=1,maxRadius=3,drift=8,opacity=0.45,
}) => {
  const frame=useCurrentFrame();
  if (!Number.isInteger(count)||count<0||count>500) throw new Error('Particle count must be an integer from 0 to 500');
  if (![seed,minRadius,maxRadius,drift,opacity].every(Number.isFinite)||minRadius<0||maxRadius<minRadius||drift<0||opacity<0||opacity>1) {
    throw new Error('Particle field values are invalid');
  }
  const random=(value:number)=> {
    const raw=Math.sin(value*127.1+seed*311.7)*43758.5453;
    return raw-Math.floor(raw);
  };
  return <svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="none"
    style={{position:'absolute',inset:0,pointerEvents:'none'}}>
    {Array.from({length:count},(_,index)=>{
      const x=random(index+1)*1000;
      const y=random(index+count+11)*1000;
      const radius=minRadius+random(index+count*2+23)*(maxRadius-minRadius);
      const phase=random(index+count*3+37)*Math.PI*2;
      const speed=0.012+random(index+count*4+41)*0.018;
      const px=x+Math.sin(frame*speed+phase)*drift;
      const py=y+Math.cos(frame*speed*0.83+phase)*drift;
      return <circle key={index} cx={px} cy={py} r={radius} fill={color} opacity={opacity*(0.65+0.35*Math.sin(frame*speed+phase)**2)} />;
    })}
  </svg>;
};
