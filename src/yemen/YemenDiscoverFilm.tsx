import React, {useEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender} from 'remotion';

declare global { interface Window { Cesium?: any; CESIUM_BASE_URL?: string; } }

const stops = [
  {name:'اليمن', sub:'حكايةٌ تُكتشف', lon:47.2, lat:15.4, altitude:1450000, heading:0.12},
  {name:'جبال اليمن', sub:'تضاريس تنحتها القرون', lon:44.15, lat:15.45, altitude:17500, heading:0.35},
  {name:'شبام حضرموت', sub:'عمارة طينية شاهقة وسط الوادي', lon:48.63, lat:15.93, altitude:9200, heading:0.1},
  {name:'سقطرى', sub:'طبيعةٌ لا تشبه مكانًا آخر', lon:53.9, lat:12.5, altitude:24000, heading:0.65},
  {name:'اليمن', sub:'مسار… اكتشف اليمن، حكايةً بعد حكاية', lon:47.2, lat:15.4, altitude:1450000, heading:0.12},
];

// Camera transitions follow a small set of real Yemen geographic anchors.
const ease = (v:number) => Easing.bezier(0.16,1,0.3,1)(v);

export const YemenDiscoverFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<any>(null);
  const [ready,setReady] = useState(false);
  const [failed,setFailed] = useState('');
  const handle = useMemo(()=>delayRender('Loading real Yemen terrain and satellite imagery'),[]);
  // Public MapTiler browser key, intentionally committed per project owner's request.
const key = 'JspIIE1nC6sLZ3kr2glh';
  const seconds = frame/fps;
  const segment = Math.min(stops.length-2,Math.floor(seconds/4));
  const local = ease(Math.max(0,Math.min(1,(seconds-segment*4)/4)));
  const a=stops[segment], b=stops[segment+1];
  const camera = {
    lon:interpolate(local,[0,1],[a.lon,b.lon]),
    lat:interpolate(local,[0,1],[a.lat,b.lat]),
    altitude:interpolate(local,[0,1],[a.altitude,b.altitude]),
    heading:interpolate(local,[0,1],[a.heading,b.heading]),
  };
  const active = seconds < 4 ? stops[0] : stops[Math.min(4,Math.floor(seconds/4)+1)];

  useEffect(()=>{
    let cancelled=false;
    const fail=(message:string)=>{if(!cancelled){setFailed(message);cancelRender(handle);}};
    if(!key){fail('MAPTILER_API_KEY is missing from GitHub Actions secrets.');return;}
    const boot=async()=>{
      try{
        window.CESIUM_BASE_URL='https://cesium.com/downloads/cesiumjs/releases/1.123/Build/Cesium/';
        if(!window.Cesium){
          await new Promise<void>((resolve,reject)=>{
            const old=document.querySelector('script[data-cesium-loader]') as HTMLScriptElement|null;
            if(old){old.addEventListener('load',()=>resolve(),{once:true});old.addEventListener('error',()=>reject(new Error('Cesium CDN failed')),{once:true});return;}
            const script=document.createElement('script');script.dataset.cesiumLoader='true';script.src=window.CESIUM_BASE_URL+'Cesium.js';script.onload=()=>resolve();script.onerror=()=>reject(new Error('Cesium CDN failed'));document.head.appendChild(script);
          });
        }
        if(cancelled||!host.current)return;
        const C=window.Cesium;
        const v=new C.Viewer(host.current,{baseLayer:false,baseLayerPicker:false,geocoder:false,homeButton:false,sceneModePicker:false,navigationHelpButton:false,animation:false,timeline:false,fullscreenButton:false,infoBox:false,selectionIndicator:false,shouldAnimate:false,requestRenderMode:false,contextOptions:{webgl:{preserveDrawingBuffer:true,alpha:false}}});
        viewer.current=v;
        v.scene.globe.show=true;
        v.scene.globe.enableLighting=true;
        v.scene.globe.depthTestAgainstTerrain=true;
        v.scene.verticalExaggeration=1.12;
        v.imageryLayers.addImageryProvider(new C.UrlTemplateImageryProvider({url:'https://api.maptiler.com/tiles/satellite-v2/{z}/{x}/{y}.jpg?key='+encodeURIComponent(key),maximumLevel:20,credit:'© MapTiler © OpenStreetMap contributors'}));
        const terrain=await C.CesiumTerrainProvider.fromUrl('https://api.maptiler.com/tiles/terrain-quantized-mesh-v2/?key='+encodeURIComponent(key),{requestVertexNormals:true});
        if(cancelled){v.destroy();return;}
        v.terrainProvider=terrain;
        v.camera.setView({destination:C.Cartesian3.fromDegrees(stops[0].lon,stops[0].lat,stops[0].altitude),orientation:{heading:stops[0].heading,pitch:C.Math.toRadians(-58),roll:0}});
        v.scene.requestRender();
        await new Promise(r=>setTimeout(r,1800));
        if(!cancelled){setReady(true);continueRender(handle);}
      }catch(e){fail(e instanceof Error?e.message:String(e));}
    };
    boot();
    return ()=>{cancelled=true;if(viewer.current&&!viewer.current.isDestroyed())viewer.current.destroy();viewer.current=null;};
  },[handle,key]);

  useEffect(()=>{
    const v=viewer.current;if(!v||!ready)return;
    const C=window.Cesium;
    v.camera.setView({destination:C.Cartesian3.fromDegrees(camera.lon,camera.lat,camera.altitude),orientation:{heading:camera.heading,pitch:C.Math.toRadians(camera.altitude>300000?-65:-48),roll:0}});
    v.scene.requestRender();
  },[frame,ready,camera.lon,camera.lat,camera.altitude,camera.heading]);

  const fade=interpolate(frame,[0,22,durationInFrames-35,durationInFrames-1],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{backgroundColor:'#071713',overflow:'hidden'}}>
    <div ref={host} style={{position:'absolute',inset:0}} />
    <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(3,17,14,.54) 0%,transparent 38%,transparent 55%,rgba(3,17,14,.72) 100%)',pointerEvents:'none'}}/>
    <div style={{position:'absolute',top:70,left:88,right:88,display:'flex',justifyContent:'space-between',alignItems:'center',opacity:fade}}>
      <div style={{color:'#F4EBDD',fontFamily:'Arial',fontSize:24,letterSpacing:5}}>MASAR</div>
      <div style={{width:72,height:2,background:'#C9A56A'}}/>
      <div style={{color:'#E8D9BE',fontFamily:'Arial',fontSize:18,letterSpacing:2}}>YEMEN · DISCOVER</div>
    </div>
    <div style={{position:'absolute',left:100,right:100,bottom:100,textAlign:'center',opacity:fade}}>
      <div style={{fontFamily:'Arial,sans-serif',fontSize:26,color:'#D8B77C',letterSpacing:3,marginBottom:18}}>اكتشف اليمن</div>
      <div style={{fontFamily:'Arial,sans-serif',fontWeight:700,fontSize:76,color:'#FFF9EF',textShadow:'0 5px 28px rgba(0,0,0,.45)'}}>{active.name}</div>
      <div style={{fontFamily:'Arial,sans-serif',fontSize:30,color:'#E9DFC9',marginTop:18}}>{active.sub}</div>
      <div style={{height:2,width:170,background:'#C9A56A',margin:'28px auto 0'}}/>
    </div>
    {!ready && <div style={{position:'absolute',inset:0,display:'grid',placeItems:'center',color:'#F4EBDD',fontFamily:'Arial',fontSize:24}}>{failed||'جارٍ تحميل تضاريس اليمن وصور الأقمار الصناعية…'}</div>}
    <div style={{position:'absolute',bottom:24,right:34,color:'rgba(255,249,239,.65)',fontSize:12,fontFamily:'Arial'}}>Terrain & satellite imagery © MapTiler · © OpenStreetMap contributors</div>
  </AbsoluteFill>;
};
