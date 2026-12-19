import {spawnSync} from 'node:child_process';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).map((arg) => {
  const [key, ...value] = arg.replace(/^--/, '').split('=');
  return [key, value.join('=')];
}));
const composition = args.composition || 'StudioStarter';
const duration = Number(args.duration || 180);
const count = Math.max(2, Math.min(60, Number(args.count || 20)));
const entry = args.entry || 'src/index.ts';
if (!Number.isInteger(duration) || duration < 2) throw new Error('--duration must be an integer >= 2 (in frames).');
const outDir = path.resolve('previews', composition);
await mkdir(outDir, {recursive:true});
const frames = Array.from({length:count}, (_,i) => Math.round(i*(duration-1)/(count-1)));
for (const frame of frames) {
  const out = path.join(outDir, `frame-${String(frame).padStart(5,'0')}.png`);
  const result = spawnSync('npx', ['remotion','still',entry,composition,out,`--frame=${frame}`], {stdio:'inherit',shell:process.platform==='win32'});
  if (result.status !== 0) throw new Error(`Still render failed at frame ${frame}; stopping preview extraction.`);
}
await writeFile(path.join(outDir,'frames.json'), JSON.stringify({composition,durationInFrames:duration,frames},null,2)+'\\n');
console.log(`Created ${frames.length} unique preview frames in ${outDir}`);
