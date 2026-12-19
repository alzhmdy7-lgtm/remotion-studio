import {readdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
const folder = path.resolve(process.argv[2] || 'previews/StudioStarter');
const files = (await readdir(folder)).filter((f)=>/^frame-\\d+\\.png$/.test(f)).sort();
if (!files.length) throw new Error(`No preview PNGs found in ${folder}`);
const cols = Math.min(4, files.length), rows = Math.ceil(files.length/cols), cellW=480, cellH=270, labelH=34;
const images = await Promise.all(files.map(async (name,i)=>{
  const data = await readFile(path.join(folder,name));
  const x=(i%cols)*cellW, y=Math.floor(i/cols)*(cellH+labelH);
  return `<image x="${x}" y="${y}" width="${cellW}" height="${cellH}" href="data:image/png;base64,${data.toString('base64')}"/><text x="${x+12}" y="${y+cellH+24}" font-size="18" fill="#f4f0e8">${name.replace('.png','')}</text>`;
}));
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${cols*cellW}" height="${rows*(cellH+labelH)}" viewBox="0 0 ${cols*cellW} ${rows*(cellH+labelH)}"><rect width="100%" height="100%" fill="#101b18"/>${images.join('')}</svg>`;
await writeFile(path.join(folder,'contact-sheet.svg'),svg);
console.log(`Contact sheet created: ${path.join(folder,'contact-sheet.svg')}`);
