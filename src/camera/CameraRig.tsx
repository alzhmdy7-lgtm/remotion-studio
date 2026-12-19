import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {cameraTransform,type CameraTransform} from './camera';
import {handheldShake,type ShakeOptions} from './handheld-shake';

export type CameraRigProps = {
  children: React.ReactNode;
  camera?: CameraTransform;
  shake?: ShakeOptions & {enabled?: boolean};
};

/** Combines a deterministic camera transform with optional event-driven handheld shake. */
export const CameraRig: React.FC<CameraRigProps> = ({
  children,camera={},shake,
}) => {
  const frame=useCurrentFrame();
  const motion=shake?.enabled?handheldShake(frame,shake):{x:0,y:0,rotate:0};
  const base=cameraTransform({
    x:(camera.x??0)+motion.x,
    y:(camera.y??0)+motion.y,
    z:camera.z??0,
    scale:camera.scale??1,
    rotate:(camera.rotate??0)+motion.rotate,
  });
  return <AbsoluteFill style={base}>{children}</AbsoluteFill>;
};
