import React from "react";
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from "remotion";
import {MasarRobot3DStage} from "./MasarRobot3DStage";

const W = 1080;
const H = 1080;
const BG = "#F4F0E7";
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const glide = Easing.bezier(0.16, 1, 0.3, 1);
const smooth = Easing.bezier(0.65, 0, 0.35, 1);
const range = (frame: number, input: number[], output: number[], easing = glide) =>
  interpolate(frame, input, output, {...clamp, easing});

const cursorFrames = [0, 50, 75, 105, 135, 165, 220, 420];
const cursorX = [540, 1200, 1590, 810, 1208, 1228, 1228, 540];
const cursorY = [540, 1000, 1042, 1034, 650, 946, 946, -900];

function sampleCursor(frame: number) {
  return {
    x: interpolate(frame, cursorFrames, cursorX, {...clamp, easing: glide}),
    y: interpolate(frame, cursorFrames, cursorY, {...clamp, easing: glide}),
  };
}

const MasarArrowCursor: React.FC<{frame: number}> = ({frame}) => {
  const {x, y} = sampleCursor(frame);
  const pulse = 1 + Math.sin(frame * 0.16) * 0.025;
  const tilt = interpolate(frame, [0, 50, 75, 105, 135, 165, 174, 220], [-12, -4, 8, -9, 5, 0, -5, 0], {...clamp});
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: 112, height: 112,
      transform: `translate(-50%, -50%) rotate(${tilt}deg) scale(${pulse})`,
      transformOrigin: "50% 50%",
      zIndex: 20, pointerEvents: "none",
      filter: "drop-shadow(0 9px 13px rgba(16,105,101,.24))",
    }}>
      <svg viewBox="0 0 128 128" width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id="masar-arrow-metal" x1="18" y1="16" x2="108" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#39A98E"/>
            <stop offset=".55" stopColor="#117565"/>
            <stop offset="1" stopColor="#075347"/>
          </linearGradient>
          <linearGradient id="masar-arrow-highlight" x1="28" y1="20" x2="96" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#E8FFF6"/>
            <stop offset="1" stopColor="#B6EBDD"/>
          </linearGradient>
        </defs>
        {/* A single hand-built, continuous double-loop stroke: the figure-eight mark. */}
        <path
          d="M64 13
             C39 13 22 29 22 47
             C22 64 39 74 55 64
             C71 54 81 29 99 29
             C116 29 119 51 106 66
             C91 84 70 102 52 112
             C33 122 15 106 23 88
             C31 70 50 52 67 37
             C84 22 105 27 111 43
             C117 59 102 75 87 76"
          fill="none"
          stroke="url(#masar-arrow-metal)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M64 13
             C39 13 22 29 22 47
             C22 64 39 74 55 64
             C71 54 81 29 99 29
             C116 29 119 51 106 66
             C91 84 70 102 52 112
             C33 122 15 106 23 88
             C31 70 50 52 67 37
             C84 22 105 27 111 43
             C117 59 102 75 87 76"
          fill="none"
          stroke="url(#masar-arrow-highlight)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".82"
        />
        {/* Pointer tip is part of the same drawn mark, not a cropped asset. */}
        <path d="M87 76 L111 89 L103 65 Z" fill="#0B6557" stroke="#E5FFF5" strokeWidth="2.4" strokeLinejoin="round"/>
        <path d="M91 77 L106 85" stroke="#A8E9D7" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    </div>
  );
};

const ClickRipple: React.FC<{frame: number}> = ({frame}) => {
  const local = frame - 174;
  if (local < 0 || local > 20) return null;
  const p = local / 20;
  return (
    <div style={{
      position: "absolute", left: 1228, top: 946,
      width: 34 + p * 92, height: 34 + p * 92,
      border: "2px solid rgba(16,105,101,.68)", borderRadius: "50%",
      transform: "translate(-50%, -50%)",
      opacity: 1 - p, zIndex: 18, pointerEvents: "none",
      boxShadow: "0 0 26px rgba(16,105,101,.18)",
    }}/>
  );
};

const CameraStreaks: React.FC<{frame: number}> = ({frame}) => {
  const reveal = range(frame, [280, 330], [0, 1], smooth);
  const drift = range(frame, [280, 420], [-150, 180], smooth);
  const lines = [
    [82, 160, 2], [176, 250, 1], [282, 190, 2], [390, 310, 1],
    [690, 220, 1], [790, 280, 2], [900, 190, 1], [1000, 260, 2],
  ] as const;
  return (
    <div style={{position: "absolute", inset: 0, overflow: "hidden", opacity: reveal, pointerEvents: "none"}}>
      {lines.map(([x, height, width], i) => (
        <div key={i} style={{
          position: "absolute", left: x, top: 0, width, height,
          background: "linear-gradient(to bottom, transparent, rgba(16,105,101,.18), transparent)",
          transform: `translateY(${drift + (i % 3) * 38}px)`,
          opacity: 0.65,
        }}/>
      ))}
    </div>
  );
};

export const MasarRobotArrowFilm: React.FC = () => {
  const f = useCurrentFrame();

  // The camera is a single continuous rig: it first travels with the arrow to the robot,
  // locks onto the robot during the interaction, then follows the arrow upward on exit.
  const cameraX = range(f, [0, 50, 280, 420], [0, 660, 660, 0], smooth);
  const cameraY = range(f, [0, 50, 280, 420], [0, 460, 460, -1440], smooth);
  const shake = range(f, [170, 172, 175, 180, 188], [0, -4, 3, -1, 0], smooth);
  const cameraScale = range(f, [0, 50, 174, 188, 420], [1.08, 1, 1.012, 1, 1.035], smooth);

  // The same robot enters with the camera, drops away after the click, then re-enters
  // from the lower edge while the camera continues its upward tracking move.
  const robotTop = range(f, [0, 50, 220, 240, 360, 420], [780, 460, 460, 1160, 430, -660], smooth);
  const robotOpacity = range(f, [0, 50, 218, 240, 370, 420], [0.35, 1, 1, 0, 0, 0.35], smooth);

  const logoReveal = range(f, [240, 280], [0, 1], glide);
  const logoHold = range(f, [280, 360], [1, 0], smooth);
  const logoTop = range(f, [280, 360], [820, 1800], smooth);
  const logoScale = range(f, [188, 236, 252], [0.88, 1.035, 1], smooth);
  const shine = range(f, [238, 272], [0, 1], smooth);
  const shineX = range(f, [238, 272], [-760, 760], Easing.inOut(Easing.quad));

  return (
    <AbsoluteFill style={{backgroundColor: BG, overflow: "hidden"}}>
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at 50% 47%, rgba(255,255,255,.92) 0%, rgba(244,240,231,.98) 62%, #eee8dc 100%)",
      }}/>
      <AbsoluteFill style={{
        transform: `translate3d(${-cameraX + shake}px, ${-cameraY + shake * 0.22}px, 0) scale(${cameraScale})`,
        transformOrigin: "50% 50%",
      }}>
        <div style={{
          position: "absolute", left: 660, top: robotTop, width: W, height: H,
          opacity: robotOpacity, overflow: "hidden",
        }}>
          <MasarRobot3DStage/>
        </div>

        <div style={{
          position: "absolute", left: 860, top: logoTop, width: 680, height: 360,
          opacity: logoReveal * logoHold,
          transform: `scale(${logoScale})`,
          transformOrigin: "50% 50%",
          clipPath: `inset(${(1 - logoReveal) * 100}% 0 0 0)`,
          filter: "drop-shadow(0 18px 28px rgba(16,105,101,.10))",
          pointerEvents: "none",
        }}>
          <Img
            src={staticFile("masar/logo-green.png")}
            style={{position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain"}}
          />
          <div style={{
            position: "absolute", inset: 0, opacity: shine,
            background: "linear-gradient(112deg, transparent 34%, rgba(255,255,255,.9) 49%, transparent 63%)",
            mixBlendMode: "screen", transform: `translateX(${shineX}px)`,
          }}/>
        </div>

        <ClickRipple frame={f}/>
        <MasarArrowCursor frame={f}/>
      </AbsoluteFill>
      <CameraStreaks frame={f}/>
    </AbsoluteFill>
  );
};
