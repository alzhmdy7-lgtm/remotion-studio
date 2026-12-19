import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';

const manifestPath = path.resolve(process.argv[2] || 'assets.manifest.json');
const publicRoot = path.resolve('public');
const manifest = JSON.parse(await readFile(manifestPath,'utf8'));
if (!Array.isArray(manifest.assets)) throw new Error('Asset manifest must contain an assets array');

const ids = new Set();
const paths = new Set();
const errors = [];
const warnings = [];
for (const [index,asset] of manifest.assets.entries()) {
  const label = asset?.id || `asset-${index+1}`;
  if (typeof asset?.id !== 'string' || !asset.id.trim()) errors.push(`${label}: id must be a non-empty string`);
  if (ids.has(asset.id)) errors.push(`${label}: duplicate id`);
  if (typeof asset?.path !== 'string' || !asset.path.trim()) {
    errors.push(`${label}: path must be a non-empty string`);
    continue;
  }
  if (paths.has(asset.path)) errors.push(`${label}: duplicate path ${asset.path}`);
  ids.add(asset.id);
  paths.add(asset.path);
  if (asset.path.includes('..') || path.isAbsolute(asset.path)) {
    errors.push(`${label}: path must be relative to public/ and cannot traverse directories`);
    continue;
  }
  const target = path.resolve(publicRoot,asset.path);
  if (!target.startsWith(publicRoot + path.sep)) {
    errors.push(`${label}: path escapes the public directory`);
    continue;
  }
  try {
    const info = await stat(target);
    if (!info.isFile()) errors.push(`${label}: not a file (${asset.path})`);
    else if (info.size === 0) errors.push(`${label}: file is empty (${asset.path})`);
  } catch (error) {
    if (asset.required === false) warnings.push(`${label}: optional asset is missing (${asset.path})`);
    else errors.push(`${label}: required asset is missing (${asset.path})`);
  }
}
for (const warning of warnings) console.warn(`WARN: ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Asset manifest valid: ${manifest.assets.length} declared asset(s), ${warnings.length} optional warning(s).`);
}
