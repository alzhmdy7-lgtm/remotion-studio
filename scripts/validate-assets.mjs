import {readFile,stat,realpath} from 'node:fs/promises';
import path from 'node:path';

const manifestPath=path.resolve(process.argv[2]||'assets.manifest.json');
const publicRoot=path.resolve('public');
const manifest=JSON.parse(await readFile(manifestPath,'utf8'));
if (manifest.version!==1) throw new Error('Asset manifest version must be 1.');
if (!Array.isArray(manifest.assets)) throw new Error('Asset manifest must contain an assets array.');

const publicReal=await realpath(publicRoot);
const ids=new Set();
const paths=new Set();
const errors=[];
const warnings=[];
const validKinds=new Set(['image','video','audio','font','logo']);

for (const [index,asset] of manifest.assets.entries()) {
  const label=typeof asset?.id==='string'&&asset.id.trim()?asset.id:`asset-${index+1}`;
  if (!asset || typeof asset!=='object' || Array.isArray(asset)) {
    errors.push(`Asset ${index+1}: entry must be an object`);
    continue;
  }
  if (typeof asset.id!=='string' || !asset.id.trim()) errors.push(`${label}: id must be a non-empty string`);
  if (ids.has(asset.id)) errors.push(`${label}: duplicate id`);
  if (typeof asset.path!=='string' || !asset.path.trim()) {
    errors.push(`${label}: path must be a non-empty string`);
    continue;
  }
  if (paths.has(asset.path)) errors.push(`${label}: duplicate path ${asset.path}`);
  ids.add(asset.id);
  paths.add(asset.path);
  if (!validKinds.has(asset.kind)) errors.push(`${label}: kind must be one of ${[...validKinds].join(', ')}`);
  if (asset.required!==undefined && typeof asset.required!=='boolean') {
    errors.push(`${label}: required must be a boolean when provided`);
  }
  const segments=asset.path.replace(/\\/g,'/').split('/');
  if (path.isAbsolute(asset.path) || /^[A-Za-z]:/.test(asset.path) || asset.path.startsWith('\\\\') || segments.some((part)=>part==='..'||part==='')) {
    errors.push(`${label}: path must be relative to public/ and cannot traverse directories`);
    continue;
  }
  const target=path.resolve(publicRoot,...segments);
  try {
    const targetReal=await realpath(target);
    const relative=path.relative(publicReal,targetReal);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      errors.push(`${label}: resolved file escapes the public directory`);
      continue;
    }
    const info=await stat(targetReal);
    if (!info.isFile()) errors.push(`${label}: not a file (${asset.path})`);
    else if (info.size===0) errors.push(`${label}: file is empty (${asset.path})`);
  } catch (error) {
    if (error?.code==='ENOENT' && asset.required===false) warnings.push(`${label}: optional asset is missing (${asset.path})`);
    else if (error?.code==='ENOENT') errors.push(`${label}: required asset is missing (${asset.path})`);
    else errors.push(`${label}: could not inspect ${asset.path}: ${error.message}`);
  }
}
for (const warning of warnings) console.warn(`WARN: ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  process.exitCode=1;
} else {
  console.log(`Asset manifest valid: ${manifest.assets.length} declared asset(s), ${warnings.length} optional warning(s).`);
}
