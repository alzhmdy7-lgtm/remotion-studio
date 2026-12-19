export type NumericKeyframe = {frame:number;value:number};

/** Samples a scalar animation curve between strictly ordered keyframes. */
export const sampleKeyframes = (
  frame:number,
  keyframes:readonly NumericKeyframe[],
  easing:(progress:number)=>number=(progress)=>progress,
):number => {
  if (!Number.isFinite(frame)) throw new Error('Frame must be finite');
  if (keyframes.length===0) throw new Error('At least one keyframe is required');
  if (keyframes.some((key,index)=>!Number.isFinite(key.frame)||!Number.isFinite(key.value)||
    (index>0&&key.frame<=keyframes[index-1].frame))) {
    throw new Error('Keyframes must contain finite values and strictly increasing frame positions');
  }
  if (frame<=keyframes[0].frame) return keyframes[0].value;
  const last=keyframes[keyframes.length-1];
  if (frame>=last.frame) return last.value;
  const right=keyframes.findIndex((key)=>key.frame>=frame);
  const a=keyframes[right-1];
  const b=keyframes[right];
  const raw=(frame-a.frame)/(b.frame-a.frame);
  const eased=easing(raw);
  if (!Number.isFinite(eased)) throw new Error('Easing function must return a finite number');
  return a.value+(b.value-a.value)*eased;
};
