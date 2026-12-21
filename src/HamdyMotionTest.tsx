import React from "react";
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";

const NAVY = "#10283F";
const ORANGE = "#F39A38";
const CREAM = "#F5F0E8";
const WHITE = "#FFFDF8";

export const HamdyMotionTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const entrance = spring({frame: frame - 5, fps, config: {damping: 16, stiffness: 115, mass: 0.8}});
  const cardY = interpolate(entrance, [0, 1], [95, 0]);
  const cardScale = interpolate(entrance, [0, 1], [0.92, 1]);
  const cursorX = interpolate(frame, [0, 22, 48, 72, 94, 119], [width * 0.88, width * 0.7, width * 0.32, width * 0.68, width * 0.52, width * 0.52], {extrapolateRight: "clamp", easing: Easing.bezier(0.22, 0.8, 0.2, 1)});
  const cursorY = interpolate(frame, [0, 22, 48, 72, 94, 119], [height * 0.82, height * 0.68, height * 0.42, height * 0.56, height * 0.58, height * 0.58], {extrapolateRight: "clamp", easing: Easing.bezier(0.22, 0.8, 0.2, 1)});
  const click = interpolate(frame, [92, 96, 101, 108], [0, 1, 0.25, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const ringScale = interpolate(frame, [94, 112], [0.35, 2.5], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const ringOpacity = interpolate(frame, [94, 100, 112], [0.9, 0.55, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const headlineOpacity = interpolate(frame, [22, 38], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const ctaScale = spring({frame: frame - 72, fps, config: {damping: 13, stiffness: 150}});
  const logoOpacity = interpolate(frame, [104, 116], [0.35, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const logoX = interpolate(frame, [104, 119], [22, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const grainDots = Array.from({length: 22}, (_, i) => ({
    x: (i * 173 + 91) % width,
    y: (i * 239 + 47) % height,
    r: 2 + (i % 3),
  }));

  return (
    <AbsoluteFill style={{backgroundColor: CREAM, overflow: "hidden", fontFamily: "Arial, sans-serif"}}>
      <AbsoluteFill style={{background: "radial-gradient(circle at 50% 43%, #fffdf8 0%, #f5f0e8 58%, #e9e0d4 100%)"}} />
      {grainDots.map((dot, i) => <div key={i} style={{position: "absolute", left: dot.x, top: dot.y, width: dot.r, height: dot.r, borderRadius: 99, background: NAVY, opacity: 0.07}} />)}
      <div style={{position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, color: NAVY, letterSpacing: 5, fontSize: 17, fontWeight: 800, opacity: headlineOpacity}}>
        <span style={{width: 34, height: 2, background: ORANGE}} />
        HAMDY MOTION
        <span style={{width: 34, height: 2, background: ORANGE}} />
      </div>
      <div style={{position: "absolute", left: "50%", top: "48%", width: 720, height: 560, transform: `translate(-50%, -50%) translateY(${cardY}px) scale(${cardScale})`, borderRadius: 38, background: WHITE, boxShadow: "0 38px 90px rgba(16,40,63,.14), 0 5px 18px rgba(16,40,63,.07)", border: "1px solid rgba(16,40,63,.07)"}}>
        <div style={{position: "absolute", left: 34, right: 34, top: 30, display: "flex", justifyContent: "space-between", alignItems: "center"}}>
          <div style={{display: "flex", gap: 8}}>{[ORANGE, "#D5D0C7", "#D5D0C7"].map((c, i) => <span key={i} style={{width: 9, height: 9, borderRadius: 20, background: c}} />)}</div>
          <div style={{fontSize: 12, letterSpacing: 2, color: "#9A9A96", fontWeight: 700}}>CREATIVE STUDIO / 001</div>
        </div>
        <div style={{position: "absolute", top: 122, left: 0, right: 0, textAlign: "center", color: NAVY}}>
          <div style={{fontSize: 20, fontWeight: 700, letterSpacing: 1, opacity: headlineOpacity}}>حوّل فكرتك إلى تجربة</div>
          <div style={{marginTop: 18, fontSize: 62, lineHeight: 1.04, fontWeight: 900, letterSpacing: -2, opacity: headlineOpacity}}>MAKE IT</div>
          <div style={{marginTop: 2, fontSize: 62, lineHeight: 1.04, fontWeight: 900, letterSpacing: -2, color: ORANGE, opacity: headlineOpacity}}>MOVE.</div>
          <div style={{margin: "24px auto 0", width: 390, height: 1, background: "linear-gradient(90deg, transparent, #D8D1C7, transparent)", opacity: headlineOpacity}} />
        </div>
        <div style={{position: "absolute", bottom: 78, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${ctaScale})`, opacity: ctaScale}}>
          <div style={{background: NAVY, color: WHITE, borderRadius: 999, padding: "19px 34px", fontSize: 17, fontWeight: 800, letterSpacing: 1, boxShadow: "0 12px 25px rgba(16,40,63,.18)", display: "flex", alignItems: "center", gap: 18}}>
            LET'S CREATE <span style={{color: ORANGE, fontSize: 23}}>↗</span>
          </div>
        </div>
      </div>
      <div style={{position: "absolute", left: "50%", bottom: 70, transform: `translateX(-50%) translateX(${logoX}px)`, display: "flex", alignItems: "center", gap: 10, opacity: logoOpacity}}>
        <div style={{width: 34, height: 34, borderRadius: 10, background: NAVY, color: ORANGE, display: "grid", placeItems: "center", fontSize: 22, fontWeight: 900}}>H</div>
        <div style={{fontSize: 19, letterSpacing: 4, color: NAVY, fontWeight: 900}}>HAMDY</div>
      </div>
      <div style={{position: "absolute", left: cursorX, top: cursorY, width: 0, height: 0, transform: "translate(-3px, -3px)", zIndex: 10}}>
        <svg width="54" height="66" viewBox="0 0 54 66" style={{filter: "drop-shadow(0 5px 5px rgba(16,40,63,.22))"}}>
          <path d="M5 4 L5 49 L17 38 L26 59 L36 54 L27 33 L44 32 Z" fill={ORANGE} stroke={NAVY} strokeWidth="3" strokeLinejoin="round"/>
        </svg>
        {click > 0 && <div style={{position: "absolute", left: 8, top: 8, width: 34, height: 34, borderRadius: 99, border: `3px solid ${ORANGE}`, transform: `scale(${ringScale})`, opacity: ringOpacity, pointerEvents: "none"}} />}
      </div>
      <div style={{position: "absolute", inset: 0, border: "18px solid rgba(16,40,63,.025)", pointerEvents: "none"}} />
    </AbsoluteFill>
  );
};
