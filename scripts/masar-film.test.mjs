import assert from "node:assert/strict";
import fs from "node:fs";

const film=fs.readFileSync("src/masar/MasarRobotArrowFilm.tsx","utf8");
const root=fs.readFileSync("src/Root.tsx","utf8");

assert.match(film,/const arch=/);
assert.match(film,/function Robot/);
assert.match(film,/function Cursor/);
assert.match(film,/function Wordmark/);
assert.match(film,/مسار/);
assert.match(film,/M<tspan fill=\{GOLD\}>A<\/tspan>SAR/);
assert.doesNotMatch(film,/MasarRobot3DStage|staticFile|@remotion\/media|logo-green\.png|masar-sfx\.wav/);
assert.match(film,/const points=/);
assert.match(film,/f:112,x:cx\+230/);
assert.match(film,/f:132,x:cx-230/);
assert.match(film,/f:151,y:cy-235/);
assert.match(film,/durationInFrames=\{420\}/);
assert.match(root,/id="MasarRobotArrowFilm"/);
assert.match(root,/durationInFrames=\{420\}/);

console.log("Self-contained storyboard checks passed.");
