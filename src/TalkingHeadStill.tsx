import React from "react";
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from "remotion";
import {Audio} from "@remotion/media";
import {TALKING_HEAD_TIMING} from "./talking-head-timing";

export const TalkingHeadStill: React.FC = () => {
  const frame = useCurrentFrame();
  const total = TALKING_HEAD_TIMING.durationInFrames;
  const progress = interpolate(frame, [0, total], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const scale = 1.012 + progress * 0.022;
  const driftX = interpolate(frame, [0, total], [0, -7]);
  const driftY = interpolate(frame, [0, total], [0, -12]);
  return (
    <AbsoluteFill style={{backgroundColor: "#151515", overflow: "hidden"}}>
      <Img
        src={staticFile("talking-head/home-office.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate3d(${driftX}px, ${driftY}px, 0) scale(${scale})`,
          transformOrigin: "50% 50%",
        }}
      />
      <Audio src={staticFile("talking-head/voice-01.mp3")} />
      <Audio
        src={staticFile("talking-head/voice-02.mp3")}
        from={TALKING_HEAD_TIMING.firstFrames + TALKING_HEAD_TIMING.pauseFrames}
      />
    </AbsoluteFill>
  );
};
