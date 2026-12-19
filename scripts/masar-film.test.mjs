import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const film = readFileSync(new URL("../src/masar/MasarRobotArrowFilm.tsx", import.meta.url), "utf8");
const stage = readFileSync(new URL("../src/masar/MasarRobot3DStage.tsx", import.meta.url), "utf8");
const root = readFileSync(new URL("../src/Root.tsx", import.meta.url), "utf8");
const previewWorkflow = readFileSync(new URL("../.github/workflows/preview-frames.yml", import.meta.url), "utf8");

test("composition remains portrait 1080x1920 at 30fps for 360 frames", () => {
  assert.match(root, /durationInFrames=\{360\}/);
  assert.match(root, /fps=\{30\}/);
  assert.match(root, /width=\{1080\}/);
  assert.match(root, /height=\{1920\}/);
});

test("cursor silhouette is one closed arch with two complete legs", () => {
  assert.match(film, /const ARCH_PATH = "M100 8 L196 210 L166 210 L100 70 L34 210 L4 210 Z"/);
  assert.doesNotMatch(film, /notchPath|leftNotch|squareCap|detachedSegment/);
});

test("cursor and logo cutout share the exact same master path", () => {
  assert.equal((film.match(/d=\{ARCH_PATH\}/g) || []).length, 2);
});

test("cursor remains camera-centred during the relaunch", () => {
  assert.match(film, /left: position\.x,/);
  assert.match(film, /top: position\.y,/);
  assert.doesNotMatch(film, /launchX|launchY/);
});

test("the S hand-off cuts the traced original logo glyph through an alpha mask", () => {
  assert.match(film, /mask id="masar-cursor-s-cut"/);
  assert.match(film, /M331 141 L306 155/);
  assert.match(film, /transform="translate\(-169 -70\) scale\(\.66\)"/);
  assert.match(film, /d=\{S_CUT_PATH\}[\s\S]*?fill="black"[\s\S]*?opacity=\{sCut\}/);
  assert.doesNotMatch(film, /strokeDashoffset=\{1 - sCut\}|SBrandWipe/);
});

test("logo cutout opens, restores, and opens again for the reverse exit", () => {
  assert.match(film, /const revealSlot = valueAt/);
  assert.match(film, /const handoffBack = valueAt/);
  assert.match(film, /const exitSlot = valueAt/);
});

test("original Masar logo asset is used", () => {
  assert.match(film, /staticFile\("masar\/logo-green\.png"\)/);
});

test("robot is faded out once and is not reintroduced during relaunch", () => {
  assert.match(film, /const robotOpacity = frame < 202 \? robotArrivalOpacity \* robotFade : 0/);
  assert.match(film, /frame < 202 \? robotArrivalOpacity \* robotFade : 0/);
});

test("camera world starts and ends at the same scroll offset", () => {
  assert.ok(film.includes("relaunch: [278, 359]"));
  assert.match(film, /\[760, 0\]/);
  assert.match(film, /\[0, 760\]/);
  assert.match(film, /Math\.sin\(\(frame \/ 359\) \* Math\.PI \* 2\)/);
});

test("robot gaze uses the portrait composition centre", () => {
  assert.match(stage, /api\.setLook\(\(x - 540\) \/ 320, \(y - 960\) \/ 235\)/);
});

test("robot uses deterministic manual frame stepping", () => {
  assert.match(stage, /manual: true/);
  assert.match(stage, /api\.step\(false\)/);
  assert.match(stage, /for \(let current = lastFrameRef\.current \+ 1; current <= frame; current\+\+\)/);
});

test("original 3D robot source remains the stage renderer", () => {
  assert.match(stage, /MasarRobot3D\.create/);
  assert.match(stage, /from "\.\/MasarRobot3D\.source\.js"/);
});

test("the visual preview workflow cannot render frames on ordinary pushes", () => {
  assert.match(previewWorkflow, /if: github\.event_name == 'workflow_dispatch'/);
});

test("the composition includes the generated Masar sound-effects track", () => {
  assert.match(film, /staticFile\("audio\/masar-sfx\.wav"\)/);
});

test("cursor search route visits right, left, above, then robot centre", () => {
  assert.match(film, /frame: 68, x: CENTER_X \+ 225/);
  assert.match(film, /frame: 100, x: CENTER_X - 225/);
  assert.match(film, /frame: 132, x: CENTER_X, y: CENTER_Y - 235/);
  assert.match(film, /frame: 150, x: CENTER_X, y: CENTER_Y/);
});

test("cursor shape has no legacy overlay component", () => {
  assert.doesNotMatch(film, /SBrandWipe/);
  assert.doesNotMatch(film, /strokeDasharray="1".*fill="none"/);
});

test("logo moves down and fades during the exit", () => {
  assert.match(film, /\[0, 1280\]/);
  assert.match(film, /\[278, 340\], \[1, 0\]/);
});

test("the robot does not have an exit-phase re-entry branch", () => {
  assert.equal((film.match(/<MasarRobot3DStage \/>/g) || []).length, 1);
  assert.match(film, /frame < 202 \? robotArrivalOpacity \* robotFade : 0/);
});

test("relaunch reverses the S mask and rebuilds the full arch", () => {
  assert.match(film, /valueAt\(frame, \[278, 330\], \[1, 0\], ease\)/);
  assert.match(film, /const exitSlot = valueAt\(frame, phase\.relaunch, \[0, 1\], ease\)/);
});

test("no voiceover asset is introduced into the composition", () => {
  assert.doesNotMatch(film, /voiceover|narration|elevenlabs/i);
});
