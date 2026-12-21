import React from "react";
import {Composition} from "remotion";
import {StudioStarter} from "./Video";
import {MasarRobotArrowFilm} from "./masar/MasarRobotArrowFilm";
import {HamdyMotionTest} from "./HamdyMotionTest";
import {UnoCardCascade} from "./UnoCardCascade";
import {DEFAULT_VIDEO} from "./video-config";
import {TalkingHeadStill} from "./TalkingHeadStill";
import {TALKING_HEAD_TIMING} from "./talking-head-timing";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TalkingHeadStill" component={TalkingHeadStill} durationInFrames={TALKING_HEAD_TIMING.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="StudioStarter" component={StudioStarter} durationInFrames={DEFAULT_VIDEO.durationInFrames} fps={DEFAULT_VIDEO.fps} width={DEFAULT_VIDEO.width} height={DEFAULT_VIDEO.height} />
    <Composition id="MasarRobotArrowFilm" component={MasarRobotArrowFilm} durationInFrames={420} fps={30} width={1080} height={1920} />
    <Composition id="HamdyMotionTest" component={HamdyMotionTest} durationInFrames={120} fps={30} width={1080} height={1080} />
    <Composition id="UnoCardCascade" component={UnoCardCascade} durationInFrames={120} fps={30} width={1080} height={1080} />
  </>
);
