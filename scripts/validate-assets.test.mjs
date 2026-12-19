import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const script=path.join(path.dirname(fileURLToPath(import.meta.url)),'validate-assets.mjs');

const runValidator=async(assets,{logoContent='<svg/>',manifestText}={})=>{
  const cwd=await mkdtemp(path.join(tmpdir(),'remotion-assets-'));
  try {
    await mkdir(path.join(cwd,'public'),{recursive:true});
    await writeFile(path.join(cwd,'public','logo.svg'),logoContent);
    const manifest=path.join(cwd,'assets.manifest.json');
    await writeFile(manifest,manifestText??JSON.stringify({version:1,assets}));
    return spawnSync(process.execPath,[script,manifest],{cwd,encoding:'utf8'});
  } finally {
    await rm(cwd,{recursive:true,force:true});
  }
};

test('accepts a present, non-empty declared asset',async()=>{
  const result=await runValidator([{id:'logo',path:'logo.svg',kind:'logo'}]);
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/1 declared asset/);
});

test('rejects a required asset that is missing',async()=>{
  const result=await runValidator([{id:'missing',path:'missing.png',kind:'image'}]);
  assert.equal(result.status,1);
  assert.match(result.stderr,/required asset is missing/);
});

test('warns but accepts a missing optional asset',async()=>{
  const result=await runValidator([{id:'optional',path:'optional.woff2',kind:'font',required:false}]);
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stderr,/optional asset is missing/);
});

test('rejects directory traversal',async()=>{
  const result=await runValidator([{id:'escape',path:'../outside.txt',kind:'image'}]);
  assert.equal(result.status,1);
  assert.match(result.stderr,/cannot traverse directories/);
});

test('rejects duplicate identifiers',async()=>{
  const result=await runValidator([
    {id:'same',path:'logo.svg',kind:'logo'},
    {id:'same',path:'second.svg',kind:'image',required:false},
  ]);
  assert.equal(result.status,1);
  assert.match(result.stderr,/duplicate id/);
});

test('rejects Windows drive-absolute paths',async()=>{
  const result=await runValidator([{id:'absolute',path:'C:\\\\private\\\\secret.png',kind:'image'}]);
  assert.equal(result.status,1);
  assert.match(result.stderr,/cannot traverse directories/);
});

test('rejects duplicate asset paths',async()=>{
  const result=await runValidator([
    {id:'first',path:'logo.svg',kind:'logo'},
    {id:'second',path:'logo.svg',kind:'image'},
  ]);
  assert.equal(result.status,1);
  assert.match(result.stderr,/duplicate path/);
});

test('rejects unsupported asset kinds',async()=>{
  const result=await runValidator([{id:'bad-kind',path:'logo.svg',kind:'model'}]);
  assert.equal(result.status,1);
  assert.match(result.stderr,/kind must be one of/);
});

test('rejects zero-byte assets',async()=>{
  const result=await runValidator([{id:'empty',path:'logo.svg',kind:'logo'}],{logoContent:''});
  assert.equal(result.status,1);
  assert.match(result.stderr,/file is empty/);
});

test('rejects malformed manifest JSON',async()=>{
  const result=await runValidator([],{manifestText:'{"version":1,"assets":['});
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/SyntaxError/);
});

test('rejects a non-boolean required flag',async()=>{
  const result=await runValidator([{id:'bad-required',path:'logo.svg',kind:'logo',required:'yes'}]);
  assert.equal(result.status,1);
  assert.match(result.stderr,/required must be a boolean/);
});
