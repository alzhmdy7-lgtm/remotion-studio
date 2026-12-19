import React from "react";
import {MasarRobot3DStage} from "./MasarRobot3DStage";
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";

const W = 1920;
const H = 1080;
const CX = W / 2;
const CY = H / 2;
const BG = "#F4F0E7";
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const glide = Easing.bezier(0.16, 1, 0.3, 1);
const smooth = Easing.bezier(0.65, 0, 0.35, 1);
const range = (frame: number, input: number[], output: number[], easing = glide) =>
  interpolate(frame, input, output, {...clamp, easing});

const cursorStops = [
  {frame: 8, x: CX + 470, y: CY + 80},
  {frame: 34, x: CX + 390, y: CY + 42},
  {frame: 50, x: CX + 390, y: CY + 42},
  {frame: 68, x: CX - 390, y: CY + 34},
  {frame: 86, x: CX - 390, y: CY + 34},
  {frame: 104, x: CX + 8, y: CY - 350},
  {frame: 122, x: CX + 8, y: CY - 350},
  {frame: 142, x: CX + 28, y: CY - 54},
  {frame: 174, x: CX + 28, y: CY - 54},
  {frame: 190, x: CX + 28, y: CY - 54},
];
const clickFrames = [50, 86, 122, 174];

function cursorPosition(frame: number) {
  const xs = cursorStops.map((p) => p.frame);
  const x = interpolate(frame, xs, cursorStops.map((p) => p.x), {...clamp, easing: glide});
  const y = interpolate(frame, xs, cursorStops.map((p) => p.y), {...clamp, easing: glide});
  return {x, y};
}

const MasarArrowCursor: React.FC<{frame: number}> = ({frame}) => {
  const {x, y} = cursorPosition(frame);
  const click = clickFrames.reduce((v, at) => Math.max(v, Math.max(0, 1 - Math.abs(frame - at) / 5)), 0);
  const opacity = range(frame, [0, 8, 184, 196], [0, 1, 1, 0]);
  const scale = 0.92 - click * 0.16;
  const rotation = range(frame, [8, 34, 68, 104, 142, 174], [-14, -4, 10, -8, 3, 0], smooth);
  return (
    <div style={{position: "absolute", left: x, top: y, width: 92, height: 92,
      transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
      opacity, zIndex: 12, pointerEvents: "none",
      filter: "drop-shadow(0 7px 13px rgba(24,83,58,.20))"}}>
      <OffthreadVideo src={staticFile("masar/logo-head-green.webm")} muted
        startFrom={0} playbackRate={1.15}
        style={{width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "screen"}}/>
    </div>
  );
};

const ClickRipple: React.FC<{frame: number}> = ({frame}) => {
  const active = clickFrames.map((at) => {
    const local = frame - at;
    return {local, ...cursorPosition(at)};
  }).find((item) => item.local >= 0 && item.local <= 15);
  if (!active) return null;
  const progress = active.local / 15;
  return <div style={{position: "absolute", left: active.x, top: active.y, width: 34 + progress * 70,
    height: 34 + progress * 70, border: "3px solid rgba(38,119,76,.62)", borderRadius: "50%",
    transform: "translate(-50%, -50%)", opacity: 1 - progress, zIndex: 11, pointerEvents: "none"}}/>;
};

export const MasarRobotArrowFilm: React.FC = () => {
  const f = useCurrentFrame();
  const robotOpacity = range(f, [184, 218], [1, 0], glide);
  const robotScale = range(f, [168, 184, 218], [1, 1.035, 0.025], glide);
  const robotDrop = range(f, [184, 218], [0, 430], glide);
  const impact = range(f, [170, 171, 173, 175, 179, 184, 190], [0, -11, 8, -4, 2, -1, 0], smooth);
  const cameraPush = range(f, [0, 174, 260, 360], [1, 1.018, 1.03, 1.015]);
  const cameraScale = cameraPush + Math.abs(impact) * 0.0004;

  const symbolIn = range(f, [188, 202], [0, 1]);
  const symbolOut = range(f, [230, 244], [1, 0]);
  const logoIn = range(f, [238, 258], [0, 1]);
  const logoSettle = range(f, [238, 260, 276], [0.965, 1.012, 1]);
  const shine = range(f, [292, 322], [0, 1], smooth);
  const shineX = range(f, [292, 322], [-900, 900], Easing.inOut(Easing.quad));

  return <AbsoluteFill style={{background: BG, overflow: "hidden"}}>
    <AbsoluteFill style={{background: BG,
      transform: `translate3d(${impact}px, ${impact * 0.14}px, 0) scale(${cameraScale})`,
      transformOrigin: "50% 50%"}}>
      <div style={{position: "absolute", left: CX - 540, top: 0, width: 1080, height: 1080,
        overflow: "hidden", opacity: robotOpacity,
        transform: `translateY(${robotDrop}px) scale(${robotScale})`, transformOrigin: "50% 50%"}}>
        <MasarRobot3DStage/>
      </div>

      <div style={{position: "absolute", left: CX - 96, top: CY - 96, width: 192, height: 192,
        opacity: symbolIn * symbolOut, display: "flex", alignItems: "center", justifyContent: "center",
        pointerEvents: "none"}}>
        <OffthreadVideo src={staticFile("masar/logo-head-green.webm")} muted
          style={{width: "100%", height: "100%", objectFit: "contain"}}/>
      </div>

      <div style={{position: "absolute", left: CX - 390, top: CY - 170, width: 780, height: 340,
        opacity: logoIn, transform: `scale(${logoSettle})`,
        display: "flex", alignItems: "center", justifyContent: "center"}}>
        <Img src={staticFile("masar/logo-green.png")}
          style={{position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "screen"}}/>
        <Sequence from={238} durationInFrames={122}>
          <OffthreadVideo src={staticFile("masar/logo-head-green.webm")} muted
            style={{position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain"}}/>
        </Sequence>
        <div style={{position: "absolute", inset: 0, pointerEvents: "none", opacity: shine,
          background: "linear-gradient(112deg, transparent 34%, rgba(255,255,255,.82) 49%, transparent 63%)",
          mixBlendMode: "screen", transform: `translateX(${shineX}px)`}}/>
      </div>
      <ClickRipple frame={f}/>
      <MasarArrowCursor frame={f}/>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// Masar brand palette: warm cream field, original green logo and transparent robot/mark assets.
