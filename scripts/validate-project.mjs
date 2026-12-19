import {readFile} from 'node:fs/promises';

const readJson = async (file) => JSON.parse(await readFile(file,'utf8'));
const pkg = await readJson('package.json');
const lock = await readJson('package-lock.json');
const errors = [];
const expected = ['remotion','@remotion/cli','@remotion/renderer'];
const versions = expected.map((name) => pkg.dependencies?.[name]);
if (versions.some((version) => typeof version !== 'string' || !/^\\d+\\.\\d+\\.\\d+$/.test(version))) {
  errors.push('Remotion packages must use exact semver versions.');
}
if (new Set(versions).size !== 1) errors.push('remotion, @remotion/cli and @remotion/renderer must have the same version.');
if (lock.packages?.['']?.dependencies?.remotion !== pkg.dependencies?.remotion) {
  errors.push('package-lock root dependencies do not match package.json.');
}
if (lock.packages?.['']?.dependencies?.['@remotion/cli'] !== pkg.dependencies?.['@remotion/cli']) {
  errors.push('package-lock @remotion/cli version does not match package.json.');
}
if (lock.packages?.['']?.dependencies?.['@remotion/renderer'] !== pkg.dependencies?.['@remotion/renderer']) {
  errors.push('package-lock @remotion/renderer version does not match package.json.');
}
const nodeVersion = (await readFile('.nvmrc','utf8')).trim();
if (!/^\\d+\\.\\d+\\.\\d+$/.test(nodeVersion)) errors.push('.nvmrc must contain a pinned Node.js version.');
if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Project configuration valid. Node ${nodeVersion}; Remotion ${versions[0]}.`);
}
