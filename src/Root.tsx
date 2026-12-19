import React from "react";
import {Composition} from "remotion";
import {StudioStarter} from "./Video";
import {MasarRobotArrowFilm} from "./masar/MasarRobotArrowFilm";
import {DEFAULT_VIDEO} from "./video-config";
import {YemenDiscoverFilm} from "./yemen/YemenDiscoverFilm";
import {YemenDiscoverFilmCandidate} from "./yemen/YemenDiscoverFilmCandidate";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="StudioStarter"
      component={StudioStarter}
      durationInFrames={DEFAULT_VIDEO.durationInFrames}
      fps={DEFAULT_VIDEO.fps}
      width={DEFAULT_VIDEO.width}
      height={DEFAULT_VIDEO.height}
    />
    <Composition
      id="MasarRobotArrowFilm"
      component={MasarRobotArrowFilm}
      durationInFrames={420}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="YemenDiscoverFilm"
      component={YemenDiscoverFilm}
      durationInFrames={600}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="YemenDiscoverFilmCandidate"
      component={YemenDiscoverFilmCandidate}
      durationInFrames={600}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
