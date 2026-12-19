import React from "react";
import {Audio} from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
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

// One master silhouette is reused by the cursor and the matching logo cutout.
// The shape has exactly two complete legs and no notch, cap, or detached piece.
const ARCH_PATH = "M100 8 L196 210 L166 210 L100 70 L34 210 L4 210 Z";
// Traced from the gold S pixels in public/masar/logo-green.png.
// This transform maps the source glyph into the logo-aligned cursor slot.
const S_CUT_PATH =
  "M331 141 L306 155 L296 165 L291 173 L288 184 L289 197 L295 210 L306 221 L342 239 L377 251 L392 260 L403 271 L408 280 L408 295 L396 313 L384 323 L366 334 L315 356 L293 363 L271 367 L294 366 L338 360 L373 352 L391 346 L412 336 L425 327 L443 308 L452 292 L455 282 L455 268 L449 253 L440 242 L427 232 L414 225 L361 209 L345 200 L335 190 L332 182 L335 169 L347 155 L361 145 Z";

const phase = {
  approach: [0, 54],
  robotReveal: [150, 202],
  logoReveal: [164, 222],
  sWipe: [222, 260],
  relaunch: [278, 359],
} as const;

const route = [
  {frame: 0, x: CENTER_X, y: CENTER_Y},
  {frame: 54, x: CENTER_X, y: CENTER_Y},
  {frame: 68, x: CENTER_X + 225, y: CENTER_Y - 30},
  {frame: 84, x: CENTER_X + 225, y: CENTER_Y - 30},
  {frame: 100, x: CENTER_X - 225, y: CENTER_Y - 30},
  {frame: 116, x: CENTER_X - 225, y: CENTER_Y - 30},
  {frame: 132, x: CENTER_X, y: CENTER_Y - 235},
  {frame: 150, x: CENTER_X, y: CENTER_Y},
  {frame: 278, x: CENTER_X, y: CENTER_Y},
  {frame: 359, x: CENTER_X, y: CENTER_Y},
];

function valueAt(
  frame: number,
  input: readonly number[],
  output: readonly number[],
  easing = ease,
) {
  return interpolate(frame, input, output, {...clamp, easing});
}

function pointAt(frame: number) {
  const frames = route.map((point) => point.frame);
  return {
    x: interpolate(frame, frames, route.map((point) => point.x), {...clamp, easing: ease}),
    y: interpolate(frame, frames, route.map((point) => point.y), {...clamp, easing: ease}),
  };
}

/**
 * The cursor is a single closed SVG silhouette: two equal full legs meeting
 * at one sharp apex. The triangular centre remains transparent. Its S mask
 * is cut away using the traced gold-S silhouette from the original logo.
 * The S-shaped opening reveals the original PNG pixels beneath it.
 */
function ArrowEight({frame}: {frame: number}) {
  const position = pointAt(frame);
  const searchPulse = [68, 100, 132, 150].reduce(
    (pulse, at) => Math.max(pulse, 1 - Math.min(1, Math.abs(frame - at) / 6)),
    0,
  );
  const sCut = frame < 222
    ? 0
    : frame <= 260
      ? valueAt(frame, [222, 260], [0, 1], softEase)
      : frame < 278
        ? 1
        : valueAt(frame, [278, 330], [1, 0], ease);

  // During relaunch the camera tracks the cursor: keep it pinned to the
  // optical centre and move the world/logo instead of drifting the cursor.
  const scale = 1 - searchPulse * 0.075;

  return (
    <div
      style={{
        position: "absolute",
        left: position.x,
        top: position.y,
        width: 190,
        height: 220,
        transform: "translate(-50%, -50%) scale(" + scale + ")",
        transformOrigin: "50% 50%",
        opacity: 1,
        zIndex: 40,
        pointerEvents: "none",
        filter: "drop-shadow(0 8px 18px rgba(14,72,52,.18))",
      }}
    >
      <svg viewBox="0 0 200 230" width="190" height="220" aria-hidden="true">
        <defs>
          <mask id="masar-cursor-s-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="230">
            <rect width="200" height="230" fill="white" />
            <path
              d={S_CUT_PATH}
              transform="translate(-169 -70) scale(.66)"
              fill="black"
              opacity={sCut}
/>
          </mask>
        </defs>
        <path d={ARCH_PATH} fill={GREEN} mask="url(#masar-cursor-s-cut)" />
      </svg>
    </div>
  );
}

/**
 * The logo is not a complete PNG placed behind a floating cursor.
 * Its arch-shaped alpha slot is cut from the same master path as the cursor.
 * The cursor occupies that exact slot; the S hand-off restores the PNG pixels.
 */
function MasarLogoWithSlot({
  opacity,
  y,
  scale,
  slotProgress,
  shine,
  shineX,
}: {
  opacity: number;
  y: number;
  scale: number;
  slotProgress: number;
  shine: number;
  shineX: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 130,
        top: 780 + y,
        width: 820,
        height: 360,
        opacity,
        transform: "scale(" + scale + ")",
        transformOrigin: "50% 50%",
        zIndex: 8,
        pointerEvents: "none",
      }}
    >
      <svg width="820" height="360" viewBox="0 0 820 360">
        <defs>
          <mask id="masar-logo-arch-slot" maskUnits="userSpaceOnUse" x="0" y="0" width="820" height="360">
            <rect width="820" height="360" fill="white" />
            <path
              d={ARCH_PATH}
              transform="translate(310 70) scale(1 1)"
              fill="black"
              opacity={slotProgress}
            />
          </mask>
        </defs>
        <image
          href={staticFile("masar/logo-green.png")}
          x="0"
          y="0"
          width="820"
          height="360"
          preserveAspectRatio="xMidYMid meet"
          mask="url(#masar-logo-arch-slot)"
        />
        <g opacity={shine} style={{mixBlendMode: "screen"}}>
          <rect
            x={shineX}
            y="0"
            width="150"
            height="360"
            fill="rgba(255,255,255,.82)"
            transform="skewX(-18)"
          />
        </g>
      </svg>
    </div>
  );
}

function CameraWorld({frame}: {frame: number}) {
  const arrivalScroll = valueAt(frame, phase.approach, [760, 0], ease);
  const exitScroll = valueAt(frame, phase.relaunch, [0, 760], ease);
  const scroll = frame < 278 ? arrivalScroll : exitScroll;
  // Both the first and last frame have the same background transform.
  const drift = Math.sin((frame / 359) * Math.PI * 2) * 2.5;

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

  // The slot opens while the logo appears, then closes as the S cut hands
  // the exact pixels back to the original PNG. It opens again for the exit.
  const revealSlot = valueAt(frame, [164, 178], [0, 1], ease);
  const handoffBack = valueAt(frame, phase.sWipe, [1, 0], softEase);
  const exitSlot = valueAt(frame, phase.relaunch, [0, 1], ease);
  const slotProgress = frame < 222
    ? revealSlot
    : frame <= 260
      ? handoffBack
      : frame < 278
        ? 0
        : exitSlot;

  const logoIn = valueAt(frame, phase.logoReveal, [0, 1], ease);
  const exitLogoY = valueAt(frame, phase.relaunch, [0, 1280], ease);
  const exitLogoOpacity = valueAt(frame, [278, 340], [1, 0], ease);
  const logoOpacity = frame < 278 ? logoIn : exitLogoOpacity;
  const logoY = frame < 278 ? 0 : exitLogoY;
  const logoScale = valueAt(frame, phase.logoReveal, [0.28, 1], softEase);
  const shine = valueAt(frame, [238, 268], [0, 1], softEase);
  const shineX = valueAt(frame, [238, 268], [-950, 950], Easing.inOut(Easing.quad));

  const robotTop = 420 + arrival + robotDrop;
  const robotOpacity = frame < 202 ? robotArrivalOpacity * robotFade : 0;

  return (
    <AbsoluteFill style={{backgroundColor: "#FFFFFF", overflow: "hidden"}}>
      <CameraWorld frame={frame} />

      <div
        style={{
          position: "absolute",
          left: 0,
          top: robotTop,
          width: WIDTH,
          height: 1080,
          opacity: robotOpacity,
          transform: "scale(" + robotShrink + ")",
          transformOrigin: "50% 50%",
          zIndex: 12,
          pointerEvents: "none",
        }}
      >
        <MasarRobot3DStage />
      </div>

      <MasarLogoWithSlot
        opacity={logoOpacity}
        y={logoY}
        scale={logoScale}
        slotProgress={slotProgress}
        shine={shine}
        shineX={shineX}
      />

      <ArrowEight frame={frame} />

      <Audio src={staticFile("audio/masar-sfx.wav")} volume={0.78} />
    </AbsoluteFill>
  );
};
