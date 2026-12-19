import React, {useLayoutEffect, useRef} from "react";
import {continueRender, delayRender, Easing, staticFile, useCurrentFrame, interpolate} from "remotion";
import {MasarRobot3D} from "./MasarRobot3D.source.js";

const stops = [8, 34, 50, 68, 86, 104, 122, 142, 174, 190];
const xStops = [1010, 930, 930, 150, 150, 548, 548, 568, 568, 568];
const yStops = [620, 582, 582, 574, 574, 190, 190, 486, 486, 486];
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

    // Remotion may render sparse or non-zero starting frames. Rebuild from frame zero
    // when seeking backwards, and replay every intervening tick for deterministic state.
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

      if (f === 50 || f === 86 || f === 122) api.setExpression("think", 520);
      if (f === 174) api.setExpression("surprise", 500);
      if (f === 182) {
        api.setExpression("happy", 1800);
        api.wave(1800);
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
