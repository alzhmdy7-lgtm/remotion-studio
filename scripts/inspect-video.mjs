import {spawnSync} from 'node:child_process';

const args=process.argv.slice(2);
const file=args.find((arg)=>!arg.startsWith('--'));
const options=Object.fromEntries(args.filter((arg)=>arg.startsWith('--')).map((arg)=>{
  const [key,...value]=arg.slice(2).split('=');
  return [key,value.join('=')];
}));
if (!file) throw new Error('Usage: npm run inspect -- <video-file> [--width=1920 --height=1080 --fps=30 --duration=180]');

const result=spawnSync('ffprobe',[
  '-v','error',
  '-show_entries','format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,duration',
  '-of','json',file,
],{encoding:'utf8'});
if (result.error?.code==='ENOENT') throw new Error('ffprobe was not found. Install FFmpeg and add its bin folder to PATH.');
if (result.error) throw result.error;
if (result.status!==0) throw new Error(result.stderr || 'ffprobe inspection failed.');

const data=JSON.parse(result.stdout);
const video=data.streams?.find((stream)=>stream.codec_type==='video');
const audio=data.streams?.find((stream)=>stream.codec_type==='audio');
if (!video) throw new Error('No video stream was found in the supplied file.');

const parseRate=(rate)=>{
  const [numerator,denominator='1']=String(rate||'0/1').split('/');
  return Number(denominator)===0?0:Number(numerator)/Number(denominator);
};
const durationSeconds=Number(data.format?.duration||video.duration||0);
const fps=parseRate(video.r_frame_rate);
const report={
  file,
  durationSeconds,
  video:{codec:video.codec_name,width:video.width,height:video.height,fps:Number(fps.toFixed(3))},
  audio:audio?{codec:audio.codec_name,durationSeconds:Number(audio.duration||0)}:null,
  warnings:[],
};
const expectedWidth=options.width===undefined?undefined:Number(options.width);
const expectedHeight=options.height===undefined?undefined:Number(options.height);
const expectedFps=options.fps===undefined?undefined:Number(options.fps);
const expectedDuration=options.duration===undefined?undefined:Number(options.duration);
if (expectedWidth!==undefined && video.width!==expectedWidth) report.warnings.push(`Width differs: expected ${expectedWidth}, got ${video.width}`);
if (expectedHeight!==undefined && video.height!==expectedHeight) report.warnings.push(`Height differs: expected ${expectedHeight}, got ${video.height}`);
if (expectedFps!==undefined && Math.abs(fps-expectedFps)>0.01) report.warnings.push(`FPS differs: expected ${expectedFps}, got ${fps.toFixed(3)}`);
if (expectedDuration!==undefined && Math.abs(durationSeconds-expectedDuration)>1/Math.max(fps,1)) {
  report.warnings.push(`Duration differs: expected about ${expectedDuration} seconds, got ${durationSeconds.toFixed(3)} seconds`);
}
console.log(JSON.stringify(report,null,2));
if (report.warnings.length) console.warn(`Inspection completed with ${report.warnings.length} warning(s).`);
