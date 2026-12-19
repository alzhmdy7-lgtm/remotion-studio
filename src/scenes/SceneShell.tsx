import React from 'react';
import {AbsoluteFill} from 'remotion';

export type SceneShellProps = {
  children: React.ReactNode;
  background?: string;
  style?: React.CSSProperties;
};

/** Full-frame scene root that keeps clipping and background decisions explicit. */
export const SceneShell: React.FC<SceneShellProps> = ({
  children, background = 'transparent', style,
}) => <AbsoluteFill style={{backgroundColor:background,overflow:'hidden',...style}}>
  {children}
</AbsoluteFill>;
