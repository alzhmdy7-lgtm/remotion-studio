import {staticFile} from 'remotion';

/** Resolves a safe path relative to public/ for use with Remotion media components. */
export const publicAsset = (relativePath: string): string => {
  const normalized=relativePath.replace(/\\\\/g,'/');
  if (!normalized.trim() || normalized.startsWith('/') || normalized.split('/').some((part)=>part==='..' || part==='')) {
    throw new Error('Asset path must be a non-empty safe path relative to public/');
  }
  return staticFile(normalized);
};
