import React, {useLayoutEffect, useRef} from "react";
import {continueRender, delayRender, Easing, staticFile, useCurrentFrame, interpolate} from "remotion";
import {MasarRobot3D} from "./MasarRobot3D.source.js";

// Look targets are local to the square robot stage (1080 × 1080).
// The eye/head rig follows the rebuilt arrow through each deliberate stop.
const stops = [18, 42, 68, 92, 116, 140, 164, 188, 208, 226];
const xStops = [540, 760, 760, 300, 300, 790, 790, 540, 540, 540];
const yStops = [900, 700, 700, 650, 650, 660, 660, 360, 360, 540];
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const ease = Easing.bezier(0.16, 1, 0.3, 1);

export const MasarRobot3DStage: React.FC = () => {
  const frame = useCurrentFrame();
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<any>(null);
  const lastFrameRef = useRef(-1);
  const renderHandle = useRef<number | null>(null);
  const renderReady = useRef(false);

  if (renderHandle.current === null && !renderReady.current) {
    renderHandle.current = delayRender("Loading original Masar 3D robot");
  }

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const createRobot = () => MasarRobot3D.create(host, {
      logoUrl: staticFile("masar/logo-green.png"),
      reducedMotion: false,
      manual: true,
      frameDuration: 1 / 30,
      onReady: () => {
        if (renderHandle.current !== null && !renderReady.current) {
          continueRender(renderHandle.current);
          renderReady.current = true;
        }
      },
    });

    if (frame < lastFrameRef.current) {
      apiRef.current?.destroy();
      apiRef.current = null;
      lastFrameRef.current = -1;
    }
    if (!apiRef.current) apiRef.current = createRobot();

    const api = apiRef.current;
    for (let f = lastFrameRef.current + 1; f <= frame; f++) {
      const x = interpolate(f, stops, xStops, {...clamp, easing: ease});
      const y = interpolate(f, stops, yStops, {...clamp, easing: ease});
      const px = interpolate(Math.max(0, f - 1), stops, xStops, {...clamp, easing: ease});
      const py = interpolate(Math.max(0, f - 1), stops, yStops, {...clamp, easing: ease});
      api.setLook((x - 540) / 320, (y - 540) / 205);
      api.setVelocity((x - px) * 30 * 0.62, (y - py) * 30 * 0.62);

      if (f === 68 || f === 116 || f === 164) api.setExpression("think", 520);
      if (f === 188) api.setExpression("surprise", 500);
      if (f === 202) {
        api.setExpression("happy", 1800);
        api.wave(1200);
      }
      api.step(false);
    }
    api.render();
    lastFrameRef.current = frame;
  }, [frame]);

  useLayoutEffect(() => () => {
    apiRef.current?.destroy();
    apiRef.current = null;
  }, []);

  return <div ref={hostRef} style={{
    position: "absolute", inset: 0, width: "100%", height: "100%",
    display: "grid", placeItems: "center", overflow: "hidden",
    background: "transparent",
  }}/>;
};
