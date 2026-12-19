// Deterministic procedural sound design for MasarRobotArrowFilm.
// Generates one 12-second stereo WAV using only Node built-ins; no external SFX downloads.
import fs from "node:fs";
import path from "node:path";

const SR = 48000;
const DURATION = 12;
const N = SR * DURATION;
const left = new Float32Array(N);
const right = new Float32Array(N);
let seed = 0x4d415341;
const random = () => {
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
};
const clamp = (x) => Math.max(-1, Math.min(1, x));
const add = (time, duration, fn, gain = 1, pan = 0) => {
  const start = Math.max(0, Math.floor(time * SR));
  const end = Math.min(N, Math.floor((time + duration) * SR));
  const l = Math.sqrt((1 - pan) * 0.5) * gain;
  const r = Math.sqrt((1 + pan) * 0.5) * gain;
  for (let i = start; i < end; i++) {
    const t = (i - start) / SR;
    const v = fn(t, duration) || 0;
    left[i] += v * l;
    right[i] += v * r;
  }
};
const env = (t, d, attack = 0.02, release = 0.2) =>
  Math.min(1, t / attack) * Math.min(1, Math.max(0, (d - t) / release));

function whoosh(time, duration, gain, pan = 0) {
  add(time, duration, (t, d) => {
    const p = t / d;
    const n = random() * 2 - 1;
    const sweep = 0.5 + 0.5 * Math.sin(Math.PI * p);
    const tone = Math.sin(2 * Math.PI * (90 + 310 * p) * t);
    return (n * 0.68 + tone * 0.22) * sweep * env(t, d, 0.06, 0.18);
  }, gain, pan);
}
function click(time, pitch = 1450, gain = 0.45, pan = 0) {
  add(time, 0.12, (t, d) => {
    const e = Math.exp(-t * 35);
    return (Math.sin(2 * Math.PI * pitch * t) * 0.7 + (random() * 2 - 1) * 0.16) * e;
  }, gain, pan);
  add(time, 0.045, (t) => Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 55), gain * 0.45, pan);
}
function chime(time) {
  [880, 1320, 1760].forEach((hz, i) => add(time, 1.1, (t) =>
    Math.sin(2 * Math.PI * hz * t) * Math.exp(-t * (3.2 + i * 0.6)), 0.11, (i - 1) * 0.25));
}
function lowImpact(time) {
  add(time, 0.48, (t) => {
    const e = Math.exp(-t * 10);
    return (Math.sin(2 * Math.PI * (78 - 34 * t) * t) * 0.75 + (random() * 2 - 1) * 0.12) * e;
  }, 0.62);
}

whoosh(0.05, 1.2, 0.23, -0.2);       // arrow rises into frame
whoosh(1.25, 0.72, 0.17, 0.25);      // camera tracks into the robot
click(2.26, 1380, 0.38, 0.35);       // left probe
whoosh(2.30, 0.45, 0.12, 0.3);
click(3.60, 1520, 0.38, -0.35);      // right probe
whoosh(3.64, 0.42, 0.12, -0.25);
whoosh(4.65, 0.55, 0.18);            // upward scan
click(4.93, 1680, 0.40);             // top probe
whoosh(5.45, 0.52, 0.25);            // final approach
click(6.25, 1120, 0.52);             // robot tap
lowImpact(6.27);
whoosh(6.35, 0.62, 0.18);
chime(7.0);                           // logo resolves + restrained shine
whoosh(10.15, 1.15, 0.20);           // outgoing lift / loop reset

const header = Buffer.alloc(44);
header.write("RIFF", 0); header.writeUInt32LE(36 + N * 4, 4);
header.write("WAVE", 8); header.write("fmt ", 12);
header.writeUInt32LE(16, 16); header.writeUInt16LE(3, 20);
header.writeUInt16LE(2, 22); header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 8, 28); header.writeUInt16LE(8, 32);
header.writeUInt16LE(32, 34); header.write("data", 36);
header.writeUInt32LE(N * 8, 40);
const pcm = Buffer.alloc(N * 8);
for (let i = 0; i < N; i++) {
  pcm.writeFloatLE(clamp(left[i] * 0.8), i * 8);
  pcm.writeFloatLE(clamp(right[i] * 0.8), i * 8 + 4);
}
const out = path.join(process.cwd(), "public", "audio", "masar-sfx.wav");
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, Buffer.concat([header, pcm]));
process.stdout.write(`Wrote ${out} (${(pcm.length / 1024 / 1024).toFixed(1)} MiB)\n`);
