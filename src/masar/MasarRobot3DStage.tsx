import React, {useLayoutEffect, useRef} from "react";
import {continueRender, delayRender, Easing, staticFile, useCurrentFrame, interpolate} from "remotion";
import {MasarRobot3D} from "./MasarRobot3D.source.js";

const stops = [0, 54, 68, 84, 100, 116, 132, 150, 164, 180, 202, 278, 302, 330, 360];
const xStops = [540, 540, 765, 765, 315, 315, 540, 540, 540, 540, 540, 540, 540, 540, 540];
const yStops = [960, 960, 930, 930, 930, 930, 725, 960, 960, 960, 960, 960, 960, 960, 960];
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
    renderHandle.current = delayRender("Loading original transparent Masar 3D robot");
  }

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (!apiRef.current) {
      apiRef.current = MasarRobot3D.create(host, {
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
    }

    if (frame < lastFrameRef.current) {
      apiRef.current?.destroy();
      apiRef.current = MasarRobot3D.create(host, {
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
      lastFrameRef.current = -1;
    }
    const api = apiRef.current;

    for (let current = lastFrameRef.current + 1; current <= frame; current++) {
      const x = interpolate(current, stops, xStops, {...clamp, easing: ease});
      const y = interpolate(current, stops, yStops, {...clamp, easing: ease});
      const previousX = interpolate(Math.max(0, current - 1), stops, xStops, {...clamp, easing: ease});
      const previousY = interpolate(Math.max(0, current - 1), stops, yStops, {...clamp, easing: ease});

      api.setLook((x - 540) / 320, (y - 540) / 205);
      api.setVelocity((x - previousX) * 30 * 0.62, (y - previousY) * 30 * 0.62);

      if (current === 84 || current === 100 || current === 132) {
        api.setExpression("think", 460);
      }
      if (current === 150) {
        api.setExpression("surprise", 560);
      }
      if (current === 164) {
        api.setExpression("happy", 900);
        api.wave(700);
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

  return (
    <div
      ref={hostRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        background: "transparent",
      }}
    />
  );
};
