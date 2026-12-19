import React from "react";
import {Audio} from "@remotion/media";
import {MasarRobot3DStage} from "./masar/MasarRobot3DStage";
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame,
} from "remotion";

const W = 1080;
const H = 1920;
const CX = W / 2;
const CY = H / 2;
const FPS = 30;
const BG = "#FFFFFF";
const GREEN = "#176B50";
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const glide = Easing.bezier(0.16, 1, 0.3, 1);
const smooth = Easing.bezier(0.65, 0, 0.35, 1);
const range = (f: number, a: number, b: number, from: number, to: number, easing = glide) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing});

// A single continuous route path: two linked lobes read as an Arabic-style ٨,
// with a complete arrow point. It is intentionally drawn in code, not borrowed
// from the animated logo video or clipped before the final brand lock-up.
const arrowPath = "M 75 18 C 35 18 12 42 12 69 C 12 94 34 112 57 112 C 82 112 101 94 101 69 C 101 43 82 26 57 26 C 34 26 12 45 12 72 C 12 101 38 124 67 124 C 86 124 101 115 112 101 L 128 117 L 132 69 L 84 78 L 99 91 C 91 101 80 106 67 106 C 49 106 32 91 32 72 C 32 55 44 44 57 44 C 70 44 82 54 82 69 C 82 82 72 94 57 94 C 44 94 32 84 32 69 C 32 55 49 38 75 38 Z";

const pathStops = [
  {frame: 0, x: 540, y: 1840},
  {frame: 28, x: 540, y: 1410},
  {frame: 48, x: 750, y: 1110},
  {frame: 68, x: 750, y: 1110},
  {frame: 88, x: 320, y: 1080},
  {frame: 108, x: 320, y: 1080},
  {frame: 128, x: 550, y: 760},
  {frame: 148, x: 550, y: 760},
  {frame: 168, x: 540, y: 970},
  {frame: 188, x: 540, y: 970},
  {frame: 360, x: 540, y: 970},
];

function pointAt(frame: number) {
  const xs = pathStops.map((p) => p.frame);
  return {
    x: interpolate(frame, xs, pathStops.map((p) => p.x), {...clamp, easing: glide}),
    y: interpolate(frame, xs, pathStops.map((p) => p.y), {...clamp, easing: glide}),
  };
}

const clickFrames = [68, 108, 148, 188];

const RouteArrow: React.FC<{frame: number}> = ({frame}) => {
  const p = pointAt(frame);
  const click = clickFrames.reduce((v, at) => Math.max(v, Math.max(0, 1 - Math.abs(frame - at) / 5)), 0);
  const angle = range(frame, 0, 188, -88, 0, smooth);
  const opacity = range(frame, 0, 10, 0, 1) * (1 - range(frame, 340, 360, 0, 1));
  const scale = 1 - click * 0.12;
  return (
    <div style={{
      position: "absolute", left: p.x, top: p.y, width: 150, height: 150,
      transform: `translate(-50%, -50%) rotate(${angle}deg) scale(${scale})`,
      opacity, zIndex: 30, pointerEvents: "none",
      filter: "drop-shadow(0 8px 15px rgba(14,72,52,.18))",
    }}>
      <svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true">
        <path d={arrowPath} fill={GREEN} stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round"/>
        <path d="M22 70 C23 48 41 34 58 34" fill="none" stroke="rgba(255,255,255,.42)" strokeWidth="3" strokeLinecap="round"/>
      </svg>
    </div>
  );
};

const Ripple: React.FC<{frame: number}> = ({frame}) => {
  const active = clickFrames.map((at) => ({at, local: frame - at, ...pointAt(at)}))
    .find((item) => item.local >= 0 && item.local <= 17);
  if (!active) return null;
  const p = active.local / 17;
  return <div style={{
    position: "absolute", left: active.x, top: active.y, width: 26 + p * 92, height: 26 + p * 92,
    border: "2px solid rgba(23,107,80,.55)", borderRadius: "50%",
    transform: "translate(-50%, -50%)", opacity: 1 - p, zIndex: 28,
  }}/>;
};

const CameraField: React.FC<{frame: number}> = ({frame}) => {
  const f = frame;
  const entranceY = range(f, 0, 36, 150, 0);
  const push = range(f, 0, 54, 1.12, 1.0, smooth);
  const clickKick = range(f, 185, 188, 0, -10) + range(f, 188, 198, -10, 0, smooth);
  const exitY = range(f, 318, 360, 0, -180);
  const drift = Math.sin(f / 34) * 3;
  return <AbsoluteFill style={{
    transform: `translate3d(${drift}px, ${entranceY + clickKick + exitY}px, 0) scale(${push})`,
    transformOrigin: "50% 50%",
  }}>
    {/* Quiet depth cues: a soft moving light field, not decorative particles. */}
    <div style={{
      position: "absolute", inset: "-8%", opacity: 0.45,
      background: "radial-gradient(ellipse at 50% 48%, rgba(239,247,243,.9) 0%, rgba(255,255,255,0) 58%)",
      transform: `translate3d(0, ${range(f, 0, 360, 55, -55)}px, 0)`,
    }}/>
 </AbsoluteFill>;
};

export const MasarRobotArrowFilm: React.FC = () => {
  const f = useCurrentFrame();
  const robotExit = range(f, 188, 224, 1, 0);
  const robotScale = range(f, 180, 224, 1, 0.035);
  const robotDrop = range(f, 188, 224, 0, 560);
  const logoIn = range(f, 202, 246, 0, 1);
  const logoScale = range(f, 202, 226, 0.93, 1.0, smooth);
  const shine = range(f, 268, 310, 0, 1, smooth);
  const shineX = range(f, 268, 310, -900, 900, Easing.inOut(Easing.quad));
  const arrowHold = f >= 188 && f < 344;

  return (
    <AbsoluteFill style={{background: BG, overflow: "hidden"}}>
      <CameraField frame={f}/>
      {/* Robot exits downward; the arrow remains at the exact click point. */}
      <div style={{
        position: "absolute", left: 0, top: 420, width: W, height: 1080,
        opacity: robotExit, transform: `translateY(${robotDrop}px) scale(${robotScale})`,
        transformOrigin: "50% 50%", pointerEvents: "none",
      }}>
        <MasarRobot3DStage/>
      </div>

      {/* Logo is revealed at the same visual center occupied by the robot. */}
      <div style={{
        position: "absolute", left: 150, top: 790, width: 780, height: 360,
        opacity: logoIn, transform: `scale(${logoScale})`,
        transformOrigin: "50% 50%", overflow: "hidden",
      }}>
        <Img src={staticFile("masar/logo-green.png")} style={{
          position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain",
        }}/>
        {/* Original animated logo asset supplies the brand's own S/arrow bite motion. */}
        <OffthreadVideo src={staticFile("masar/logo-head-green.webm")} muted
          startFrom={0} playbackRate={1.0}
          style={{position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain",
            opacity: range(f, 220, 260, 0, 1)}}/>
        <div style={{
          position: "absolute", inset: 0, opacity: shine, pointerEvents: "none",
          background: "linear-gradient(112deg, transparent 35%, rgba(255,255,255,.86) 49%, transparent 63%)",
          mixBlendMode: "screen", transform: `translateX(${shineX}px)`,
        }}/>
      </div>

      {/* The cursor stays pinned over the exact click point; no second flight to the logo. */}
      {arrowHold ? <RouteArrow frame={f >= 188 ? 188 : f}/> : <RouteArrow frame={f}/>}
      <Ripple frame={f}/>

      {/* All accents are generated locally from one deterministic timeline. */}
      <Audio src={staticFile("audio/masar-sfx.wav")} volume={0.82}/>
    </AbsoluteFill>
  );
};
