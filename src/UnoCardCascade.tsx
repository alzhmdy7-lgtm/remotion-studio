// Preview-first four-second card cascade: 20 sampled frames are reviewed before final rendering.
import React from "react";
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";

const INK = "#14283E";
const COLORS = ["#E8463D", "#F2C744", "#268B69", "#2877B9", "#8B5BC2", "#E8463D"];
const SYMBOLS = ["7", "✦", "↻", "+2", "0", "★"];

const PlayingCard: React.FC<{index: number; frame: number; fps: number}> = ({index, frame, fps}) => {
  const start = 7 + index * 5;
  const progress = spring({frame: frame - start, fps, config: {damping: 13, stiffness: 105, mass: 0.72}});
  const x = interpolate(progress, [0, 1], [0, (index - 2.5) * 132]);
  const y = interpolate(progress, [0, 1], [0, 34 + Math.abs(index - 2.5) * 15]);
  const rotate = interpolate(progress, [0, 1], [(index - 2.5) * 9, (index - 2.5) * 11]);
  const flip = interpolate(frame, [48 + index * 2, 66 + index * 2], [0, 180], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic)});
  const float = Math.sin((frame - 70) / 7 + index * 0.7) * 3;
  const settle = interpolate(frame, [91, 112], [1, 0.25], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const opacity = interpolate(progress, [0, 0.08, 1], [0, 1, 1], {extrapolateRight: "clamp"});
  const color = COLORS[index % COLORS.length];
  const symbol = SYMBOLS[index % SYMBOLS.length];
  return (
    <div style={{position: "absolute", left: "50%", top: "43%", width: 178, height: 258, marginLeft: -89, marginTop: -129, opacity, transform: `translate3d(${x}px,${y + float * settle}px,0) rotate(${rotate}deg) rotateY(${flip}deg)`, transformStyle: "preserve-3d", filter: "drop-shadow(0 18px 16px rgba(20,40,62,.2))"}}>
      <div style={{position: "absolute", inset: 0, borderRadius: 19, background: "#fffdf8", padding: 7, backfaceVisibility: "hidden", boxSizing: "border-box"}}>
        <div style={{position: "absolute", inset: 7, borderRadius: 14, background: INK, display: "grid", placeItems: "center", overflow: "hidden"}}>
          <div style={{position: "absolute", width: 125, height: 188, borderRadius: "50%", border: "5px solid rgba(255,255,255,.88)", transform: "rotate(-28deg)"}} />
          <div style={{position: "absolute", width: 125, height: 188, borderRadius: "50%", border: "5px solid rgba(242,199,68,.95)", transform: "rotate(28deg)"}} />
          <div style={{fontSize: 42, color: "#fffdf8", fontWeight: 900, letterSpacing: 3}}>H</div>
        </div>
      </div>
      <div style={{position: "absolute", inset: 0, borderRadius: 19, background: "#fffdf8", padding: 7, backfaceVisibility: "hidden", transform: "rotateY(180deg)", boxSizing: "border-box"}}>
        <div style={{position: "absolute", inset: 7, borderRadius: 14, background: color, overflow: "hidden"}}>
          <div style={{position: "absolute", width: 144, height: 205, left: 10, top: 19, borderRadius: "50%", background: "rgba(255,255,255,.94)", transform: "rotate(-30deg) scaleX(.72)"}} />
          <div style={{position: "absolute", inset: 0, display: "grid", placeItems: "center", color, fontSize: symbol.length > 1 ? 66 : 102, lineHeight: 1, fontWeight: 900, textShadow: "0 2px 0 rgba(0,0,0,.04)"}}>{symbol}</div>
          <div style={{position: "absolute", left: 12, top: 9, color: "white", fontSize: 20, fontWeight: 900}}>{symbol}</div>
          <div style={{position: "absolute", right: 12, bottom: 9, color: "white", fontSize: 20, fontWeight: 900, transform: "rotate(180deg)"}}>{symbol}</div>
        </div>
      </div>
    </div>
  );
};

export const UnoCardCascade: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const intro = spring({frame: frame - 1, fps, config: {damping: 16, stiffness: 120}});
  const deckScale = interpolate(intro, [0, 1], [.82, 1]);
  const deckOpacity = interpolate(frame, [0, 5, 13], [1, 1, 0], {extrapolateRight: "clamp"});
  const titleOpacity = interpolate(frame, [0, 9, 22, 33], [0, 0, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const finale = interpolate(frame, [93, 112], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const glow = interpolate(frame, [13, 22, 34], [0, .7, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const deckLift = interpolate(frame, [5, 15], [0, -35], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const dots = Array.from({length: 26}, (_, i) => ({x: (i * 197 + 73) % width, y: (i * 139 + 31) % height, s: 2 + (i % 3)}));
  return (
    <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 42%, #fffdf8 0%, #f4efe6 62%, #e9e0d4 100%)", overflow: "hidden", fontFamily: "Arial, sans-serif"}}>
      {dots.map((d, i) => <div key={i} style={{position: "absolute", left: d.x, top: d.y, width: d.s, height: d.s, borderRadius: 20, background: INK, opacity: .09}} />)}
      <div style={{position: "absolute", top: 65, width: "100%", textAlign: "center", color: INK, fontSize: 16, fontWeight: 800, letterSpacing: 6, opacity: titleOpacity}}>THE ART OF THE DEAL</div>
      <div style={{position: "absolute", top: 98, width: "100%", textAlign: "center", color: "#7C817F", fontSize: 13, fontWeight: 700, letterSpacing: 3, opacity: titleOpacity}}>A FOUR-SECOND MOTION STUDY</div>
      <div style={{position: "absolute", left: "50%", top: "43%", width: 520, height: 520, marginLeft: -260, marginTop: -260, borderRadius: "50%", background: `radial-gradient(circle, rgba(242,199,68,${glow * .2}) 0%, rgba(242,199,68,0) 68%)`, transform: `scale(${1 + glow * .18})`}} />
      <div style={{position: "absolute", left: "50%", top: "43%", width: 190, height: 270, marginLeft: -95, marginTop: -135, opacity: deckOpacity, transform: `translateY(${deckLift}px) scale(${deckScale}) rotate(-7deg)`, filter: "drop-shadow(0 22px 20px rgba(20,40,62,.22))"}}>
        {[0, 1, 2, 3].map((n) => <div key={n} style={{position: "absolute", inset: 0, borderRadius: 20, background: "#fffdf8", border: "7px solid #fffdf8", transform: `translate(${n * 2}px,${n * 2}px) rotate(${n * 1.4}deg)`}}>
          <div style={{position: "absolute", inset: 7, borderRadius: 14, background: INK, display: "grid", placeItems: "center", overflow: "hidden"}}>
            <div style={{position: "absolute", width: 145, height: 200, border: "5px solid #fffdf8", borderRadius: "50%", transform: "rotate(-32deg)"}} />
            <div style={{position: "absolute", width: 145, height: 200, border: "5px solid #F2C744", borderRadius: "50%", transform: "rotate(32deg)"}} />
            <div style={{fontSize: 48, fontWeight: 900, color: "#fffdf8"}}>H</div>
          </div>
        </div>)}
      </div>
      {Array.from({length: 6}, (_, i) => <PlayingCard key={i} index={i} frame={frame} fps={fps} />)}
      <div style={{position: "absolute", bottom: 88, left: 0, right: 0, textAlign: "center", color: INK, opacity: finale, transform: `translateY(${interpolate(finale, [0, 1], [16, 0])}px)`}}>
        <div style={{fontSize: 33, fontWeight: 900, letterSpacing: 5}}>PLAY YOUR MOVE</div>
        <div style={{margin: "13px auto 0", width: 70, height: 4, borderRadius: 8, background: "#E8463D"}} />
      </div>
      <div style={{position: "absolute", inset: 18, border: "1px solid rgba(20,40,62,.09)", pointerEvents: "none"}} />
    </AbsoluteFill>
  );
};
