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

function valueAt(frame: number, input: readonly number[], output: readonly number[], easing = ease) {
  return interpolate(frame, input, output, {...clamp, easing});
}

/**
 * Exact silhouette from the supplied storyboard: a sharp upper apex,
 * two thick descending legs, and an open triangular centre. This is
 * a single arch-shaped arrow mark, never an infinity/loop glyph.
 */
function ArrowEight({frame}: {frame: number}) {
  const position = pointAt(frame);
  const searchPulse = [68, 100, 132, 150].reduce(
    (pulse, at) => Math.max(pulse, 1 - Math.min(1, Math.abs(frame - at) / 6)),
    0,
  );
  const completion = valueAt(frame, [278, 328], [0, 1], ease);
  const transitionOut = valueAt(frame, [222, 264], [1, 0], softEase);
  const transitionIn = valueAt(frame, [278, 292], [0, 1], ease);
  const opacity = frame < 222 ? 1 : frame < 264 ? transitionOut : frame < 278 ? 0 : transitionIn;
  const launchProgress = valueAt(frame, [278, 360], [0, 1], Easing.inOut(Easing.quad));
  // The arrow launches continuously, makes a clean off-screen arc, then
  // returns to the exact opening mark/scale so the film can loop seamlessly.
  const launchX = Math.sin(launchProgress * Math.PI * 2) * 250;
  const launchY = -Math.sin(launchProgress * Math.PI * 2) * 420;
  const scale = 1 - searchPulse * 0.075 + valueAt(frame, [278, 360], [0, 0], ease);
  const notchOpacity = 1 - completion;

  return (
    <div
      style={{
        position: "absolute",
        left: position.x + launchX,
        top: position.y + launchY,
        width: 190,
        height: 220,
        transform: "translate(-50%, -50%) scale(" + scale + ")",
        transformOrigin: "50% 50%",
        opacity,
        zIndex: 40,
        pointerEvents: "none",
        filter: "drop-shadow(0 8px 18px rgba(14,72,52,.18))",
      }}
    >
      <svg viewBox="0 0 200 230" width="190" height="220" aria-hidden="true">
        <defs>
          {/* A real animated alpha cut: the S path removes the cursor pixels,
              revealing the original Masar mark underneath instead of painting over it. */}
          <mask id="masar-arrow-s-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="230">
            <rect x="0" y="0" width="200" height="230" fill="white" />
            <path
              d="M24 145 C42 96 76 78 104 91 C137 106 149 132 128 151 C108 169 75 164 70 190 C66 207 83 216 111 214"
              fill="none"
              stroke="black"
              strokeWidth="25"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - completion}
            />
          </mask>
        </defs>
        <g mask="url(#masar-arrow-s-cut)">
          {/* One continuous filled silhouette; the central triangular area stays transparent. */}
          <path
            d="M100 8 L196 210 L166 210 L100 70 L34 210 L4 210 Z"
            fill={GREEN}
            stroke={GREEN}
            strokeWidth="1"
            strokeLinejoin="miter"
          />
          {/* The storyboard's short left-side cut closes on the relaunch. */}
          <path
            d="M31 150 L47 117 L61 125 L45 158 Z"
            fill="#FFFFFF"
            opacity={notchOpacity}
          />
          <path
            d="M100 20 L181 190"
            fill="none"
            stroke="rgba(255,255,255,.22)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

function SBrandWipe() {
  // The S is now an actual alpha cut in ArrowEight's SVG mask, not a white
  // stroke painted across the logo. Keep this component empty for layer order.
  return null;
}

function CameraWorld({frame}: {frame: number}) {
  const arrivalScroll = valueAt(frame, phase.approach, [760, 0], ease);
  const exitScroll = valueAt(frame, phase.relaunch, [0, 760], ease);
  const scroll = frame < 278 ? arrivalScroll : exitScroll;
  const drift = Math.sin((frame / 360) * Math.PI * 2) * 2.5;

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

  // The robot is a single appearance only; it never re-enters during the outro.
  const exitLogoY = valueAt(frame, phase.relaunch, [0, 1280], ease);
  const exitLogoOpacity = valueAt(frame, [278, 340], [1, 0], ease);

  const logoIn = valueAt(frame, phase.logoReveal, [0, 1], ease);
  const logoScale = valueAt(frame, phase.logoReveal, [0.28, 1], softEase);
  const logoOpacity = frame < 278 ? logoIn : exitLogoOpacity;
  const logoY = frame < 278 ? 0 : exitLogoY;
  const shine = valueAt(frame, [238, 268], [0, 1], softEase);
  const shineX = valueAt(frame, [238, 268], [-950, 950], Easing.inOut(Easing.quad));

  const robotTop = 420 + arrival + robotDrop;
  const robotScale = robotShrink;
  const robotOpacity = frame < 202 ? robotArrivalOpacity * robotFade : 0;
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
      <SBrandWipe />
      <ArrowEight frame={arrowPinned ? 150 : frame} />

      <Audio src={staticFile("audio/masar-sfx.wav")} volume={0.78} />
    </AbsoluteFill>
  );
};
