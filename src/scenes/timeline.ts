export type SceneDefinition = {
  id: string;
  durationInFrames: number;
  transitionInFrames?: number;
};

export type TimedScene = SceneDefinition & {
  from: number;
  to: number;
};

/** Builds a deterministic sequential timeline. Transition overlap is explicit and bounded. */
export const buildSceneTimeline = (scenes: readonly SceneDefinition[]): TimedScene[] => {
  const ids = new Set<string>();
  let cursor = 0;
  return scenes.map((scene,index) => {
    if (!scene.id.trim() || ids.has(scene.id)) throw new Error(`Scene ${index + 1}: scene ids must be non-empty and unique`);
    if (!Number.isInteger(scene.durationInFrames) || scene.durationInFrames < 1) {
      throw new Error(`Scene "${scene.id}": durationInFrames must be a positive integer`);
    }
    const overlap = scene.transitionInFrames ?? 0;
    if (!Number.isInteger(overlap) || overlap < 0 || overlap >= scene.durationInFrames) {
      throw new Error(`Scene "${scene.id}": transitionInFrames must be an integer from 0 to duration - 1`);
    }
    if (index === 0 && overlap !== 0) throw new Error('The first scene cannot overlap a previous scene');
    const from = cursor - overlap;
    const to = from + scene.durationInFrames;
    cursor = to;
    ids.add(scene.id);
    return {...scene,from,to};
  });
};

export const totalTimelineFrames = (timeline: readonly TimedScene[]): number =>
  timeline.reduce((max,scene) => Math.max(max,scene.to),0);
