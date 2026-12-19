import React from 'react';
import {Sequence} from 'remotion';

export type SceneEntry = {
  id: string;
  from: number;
  durationInFrames: number;
  component: React.ComponentType;
};

/** Mounts scene components at their absolute frame positions in one composition. */
export const SceneTimeline: React.FC<{scenes: readonly SceneEntry[]}> = ({scenes}) => {
  const ids = new Set<string>();
  for (const scene of scenes) {
    if (!scene.id.trim() || ids.has(scene.id)) throw new Error('Scene ids must be non-empty and unique');
    if (!Number.isInteger(scene.from) || scene.from < 0) throw new Error(`Scene "${scene.id}" has an invalid start frame`);
    if (!Number.isInteger(scene.durationInFrames) || scene.durationInFrames < 1) throw new Error(`Scene "${scene.id}" has an invalid duration`);
    ids.add(scene.id);
  }
  return <>
    {scenes.map(({id,from,durationInFrames,component:Component}) => (
      <Sequence key={id} name={id} from={from} durationInFrames={durationInFrames}>
        <Component />
      </Sequence>
    ))}
  </>;
};
