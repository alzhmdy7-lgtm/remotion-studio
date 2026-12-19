import React from 'react';
import {AbsoluteFill} from 'remotion';
import {cameraTransform, type CameraTransform} from '../camera/camera';

export const CameraLayer: React.FC<{
  children: React.ReactNode;
  camera: CameraTransform;
  style?: React.CSSProperties;
}> = ({children,camera,style}) => (
  <AbsoluteFill style={{...cameraTransform(camera),...style}}>
    {children}
  </AbsoluteFill>
);
