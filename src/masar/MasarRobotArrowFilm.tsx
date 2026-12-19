import React from "react";
import {Audio} from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {MasarRobot3DStage} from "./MasarRobot3DStage";

const WIDTH = 1080;
const HEIGHT = 1920;
const CENTER_X = WIDTH / 2;
const CENTER_Y = HEIGHT / 2;
const GREEN = "#176B50";
const DARK_GREEN = "#0E4938";
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const softEase = Easing.bezier(0.65, 0, 0.35, 1);

const phase = {
  approach: [0, 54],
  settle: [54, 68],
  exploreRight: [68, 84],
  exploreLeft: [84, 100],
  exploreAbove: [100, 116],
  returnToRobot: [116, 138],
  click: [138, 150],
  robotReveal: [150, 202],
  logoReveal: [164, 222],
  sWipe: [222, 260],
  relaunch: [278, 360],
} as const;

const route = [
  {frame: 0, x: CENTER_X, y: CENTER_Y},
  {frame: 54, x: CENTER_X, y: CENTER_Y},
  {frame: 68, x: CENTER_X + 225, y: CENTER_Y - 30},
  {frame: 84, x: CENTER_X + 225, y: CENTER_Y - 30},
  {frame: 100, x: CENTER_X - 225, y: CENTER_Y - 30},
  {frame: 116, x: CENTER_X - 225, y: CENTER_Y - 30},
  {frame: 132, x: CENTER_X, y: CENTER_Y - 235},
  {frame: 138, x: CENTER_X, y: CENTER_Y - 235},
  {frame: 150, x: CENTER_X, y: CENTER_Y},
  {frame: 278, x: CENTER_X, y: CENTER_Y},
  {frame: 302, x: CENTER_X, y: CENTER_Y - 10},
  {frame: 330, x: CENTER_X, y: CENTER_Y},
  {frame: 360, x: CENTER_X, y: CENTER_Y},
];

function pointAt(frame: number) {
  const frames = route.map((point) => point.frame);
  return {
    x: interpolate(frame, frames, route.map((point) => point.x), {...clamp, easing: ease}),
    y: interpolate(frame, frames, route.map((point) => point.y), {...clamp, easing: ease}),
  };
}

function valueAt(frame: number, input: readonly [number, number], output: readonly [number, number], easing = ease) {
  return interpolate(frame, input, output, {...clamp, easing});
}

function ArrowEight({frame}: {frame: number}) {
  const position = pointAt(frame);
  const searchPulse = [68, 100, 132, 150].reduce(
    (pulse, at) => Math.max(pulse, 1 - Math.min(1, Math.abs(frame - at) / 6)),
    0,
  );
  const launchProgress = valueAt(frame, [278, 360], [0, 1], softEase);
  const completion = valueAt(frame, [278, 328], [0, 1], ease);
  const transitionOut = valueAt(frame, [222, 264], [1, 0], softEase);
  const transitionIn = valueAt(frame, [278, 292], [0, 1], ease);
  const opacity = frame < 222 ? 1 : frame < 264 ? transitionOut : frame < 278 ? 0 : transitionIn;
  const scale = 1 - searchPulse * 0.075 + valueAt(frame, [278, 360], [0, 0.06], ease);
  const dashOffset = 150 * (1 - completion);
  const launchY = valueAt(frame, [278, 360], [0, -12], ease);

  return (
    <div
      style={{
        position: "absolute",
        left: position.x,
        top: position.y + launchY,
        width: 190,
        height: 190,
        transform: "translate(-50%, -50%) scale(" + scale + ")",
        transformOrigin: "50% 50%",
        opacity,
        zIndex: 40,
        pointerEvents: "none",
        filter: "drop-shadow(0 8px 18px rgba(14,72,52,.18))",
      }}
    >
      <svg viewBox="0 0 200 200" width="190" height="190" aria-hidden="true">
        <path
          d="M100 100 C65 100 35 75 35 48 C35 20 68 10 94 31 C120 52 120 78 100 100 C80 122 80 148 106 169 C132 190 165 180 165 152 C165 125 135 100 100 100"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="23"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M100 100 C65 100 35 75 35 48 C35 20 68 10 94 31 C120 52 120 78 100 100 C80 122 80 148 106 169 C132 190 165 180 165 152 C165 125 135 100 100 100"
          pathLength="1000"
          fill="none"
          stroke={GREEN}
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={850 + 150 * completion + " " + 150 * (1 - completion)}
          strokeDashoffset={dashOffset}
        />
        <path d="M91 86 L100 100 L119 95 L108 113 Z" fill={GREEN} />
        <path d="M45 45 C56 30 75 27 89 34" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function SBrandWipe({frame}: {frame: number}) {
  const progress = valueAt(frame, phase.sWipe, [0, 1], softEase);
  const opacity = valueAt(frame, [222, 232, 252, 260], [0, 1, 1, 0], softEase);
  return (
    <svg
      viewBox="0 0 1080 1920"
      width={WIDTH}
      height={HEIGHT}
      style={{position: "absolute", inset: 0, zIndex: 32, opacity, pointerEvents: "none"}}
      aria-hidden="true"
    >
      <path
        d="M 300 960 C 360 820 520 805 610 885 C 710 975 540 1055 465 1120 C 390 1190 480 1305 650 1235"
        fill="none"
        stroke="rgba(255,255,255,.96)"
        strokeWidth="34"
        strokeLinecap="round"
        strokeDasharray="900"
        strokeDashoffset={900 * (1 - progress)}
      />
      <path
        d="M 300 960 C 360 820 520 805 610 885 C 710 975 540 1055 465 1120 C 390 1190 480 1305 650 1235"
        fill="none"
        stroke={GREEN}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray="900"
        strokeDashoffset={900 * (1 - progress)}
      />
    </svg>
  );
}

function CameraWorld({frame}: {frame: number}) {
  const arrivalScroll = valueAt(frame, phase.approach, [760, 0], ease);
  const exitScroll = valueAt(frame, phase.relaunch, [0, 780], ease);
  const scroll = frame < 278 ? arrivalScroll : exitScroll;
  const drift = Math.sin(frame / 38) * 2.5;

  return (
    <div
      style={{
        position: "absolute",
        inset: "-12%",
        transform: "translate3d(" + drift + "px," + scroll + "px,0)",
        opacity: 0.8,
        background:
          "radial-gradient(ellipse at 50% 48%, rgba(232,244,238,.96) 0%, rgba(255,255,255,.72) 43%, rgba(255,255,255,0) 72%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.2,
          backgroundImage:
            "linear-gradient(rgba(23,107,80,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(23,107,80,.07) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
          maskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
        }}
      />
    </div>
  );
}

export const MasarRobotArrowFilm: React.FC = () => {
  const frame = useCurrentFrame();

  const arrival = valueAt(frame, phase.approach, [-980, 0], ease);
  const robotDrop = valueAt(frame, phase.robotReveal, [0, 1150], ease);
  const robotShrink = valueAt(frame, phase.robotReveal, [1, 0.035], softEase);
  const robotFade = valueAt(frame, [188, 202], [1, 0], softEase);
  const robotArrivalOpacity = valueAt(frame, [40, 54], [0, 1], ease);

  const exitRobotY = valueAt(frame, phase.relaunch, [-1120, 0], ease);
  const exitRobotOpacity = valueAt(frame, [278, 300], [0, 1], ease);
  const exitLogoY = valueAt(frame, phase.relaunch, [0, 1280], ease);
  const exitLogoOpacity = valueAt(frame, [278, 340], [1, 0], ease);

  const logoIn = valueAt(frame, phase.logoReveal, [0, 1], ease);
  const logoScale = valueAt(frame, phase.logoReveal, [0.28, 1], softEase);
  const logoOpacity = frame < 278 ? logoIn : exitLogoOpacity;
  const logoY = frame < 278 ? 0 : exitLogoY;
  const shine = valueAt(frame, [238, 268], [0, 1], softEase);
  const shineX = valueAt(frame, [238, 268], [-950, 950], Easing.inOut(Easing.quad));

  const robotTop = frame < 278 ? 420 + arrival + robotDrop : 420 + exitRobotY;
  const robotScale = frame < 278 ? robotShrink : 1;
  const robotOpacity = frame < 278 ? robotArrivalOpacity * robotFade : exitRobotOpacity;
  const arrowPinned = frame >= 150 && frame < 278;

  return (
    <AbsoluteFill style={{backgroundColor: "#FFFFFF", overflow: "hidden"}}>
      <CameraWorld frame={frame} />

      {/* The original transparent WebGL robot is always behind the logo. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: robotTop,
          width: WIDTH,
          height: 1080,
          opacity: robotOpacity,
          transform: "scale(" + robotScale + ")",
          transformOrigin: "50% 50%",
          zIndex: 12,
          pointerEvents: "none",
        }}
      >
        <MasarRobot3DStage />
      </div>

      {/* The real PNG is the only logo artwork. It rises from behind the robot. */}
      <div
        style={{
          position: "absolute",
          left: 130,
          top: 780 + logoY,
          width: 820,
          height: 360,
          opacity: logoOpacity,
          transform: "scale(" + logoScale + ")",
          transformOrigin: "50% 50%",
          overflow: "visible",
          zIndex: 8,
          pointerEvents: "none",
        }}
      >
        <Img
          src={staticFile("masar/logo-green.png")}
          style={{width: "100%", height: "100%", objectFit: "contain"}}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: shine,
            background: "linear-gradient(112deg, transparent 34%, rgba(255,255,255,.9) 49%, transparent 64%)",
            mixBlendMode: "screen",
            transform: "translateX(" + shineX + "px)",
          }}
        />
      </div>

      {/* During the S wipe the vector cursor is washed away into the original PNG. */}
      <SBrandWipe frame={frame} />
      <ArrowEight frame={arrowPinned ? 150 : frame} />

      <Audio src={staticFile("audio/masar-sfx.wav")} volume={0.78} />
    </AbsoluteFill>
  );
};
