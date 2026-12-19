export type AssetRecord = {
  id: string;
  path: string;
  kind: 'image' | 'video' | 'audio' | 'font' | 'logo';
  required?: boolean;
};

/** Structural validation for a project's declared public assets. */
export const validateAssetManifest = (assets: readonly AssetRecord[]): string[] => {
  const errors: string[] = [];
  const ids = new Set<string>();
  const paths = new Set<string>();
  assets.forEach((asset,index) => {
    if (!asset.id.trim()) errors.push(`Asset ${index + 1}: id is empty`);
    if (ids.has(asset.id)) errors.push(`Duplicate asset id: ${asset.id}`);
    if (paths.has(asset.path)) errors.push(`Duplicate asset path: ${asset.path}`);
    if (!asset.path.trim()) errors.push(`Asset ${index + 1}: path is empty`);
    if (asset.path.startsWith('/') || asset.path.includes('..')) errors.push(`Asset ${asset.id}: use a safe path relative to public/`);
    ids.add(asset.id);
    paths.add(asset.path);
  });
  return errors;
};
