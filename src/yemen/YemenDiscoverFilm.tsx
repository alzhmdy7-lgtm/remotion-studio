import React, {useEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender} from 'remotion';
import * as THREE from 'three';

type Landmark = {name:string; sub:string; start:number; end:number};
const landmarks:Landmark[] = [
  {name:'اليمن',sub:'حكاية أرضٍ تنبض بالجمال',start:0,end:150},
  {name:'جبال اليمن',sub:'قمم شاهقة ومدرّجات خضراء',start:150,end:270},
  {name:'شبام حضرموت',sub:'ناطحات السحاب الطينية في قلب الوادي',start:270,end:390},
  {name:'سقطرى',sub:'غابات دم الأخوين وطبيعة استثنائية',start:390,end:510},
  {name:'اليمن',sub:'مسار… اكتشف اليمن، حكايةً بعد حكاية',start:510,end:600},
];
const smooth=(v:number)=>Easing.bezier(.18,.82,.22,1)(Math.max(0,Math.min(1,v)));
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;

function terrainHeight(x:number,z:number,kind:'highlands'|'valley'|'island'){
  const ridge=Math.sin(x*.72+Math.sin(z*.35))*Math.cos(z*.46);
  const folds=Math.sin(x*1.7+z*.65)*Math.cos(z*1.25);
  const peaks=Math.pow(Math.max(0,Math.sin(x*.43+z*.27)*Math.cos(z*.38)),2);
  if(kind==='highlands'){
    const massif=2.2*Math.exp(-((x-.2)**2/18+(z+.3)**2/12));
    return .48+massif+1.15*Math.abs(ridge)+.34*folds+.8*peaks;
  }
  if(kind==='valley'){
    const valley=-.75*Math.exp(-(z*z)/5);
    const escarpment=1.1*Math.exp(-((Math.abs(z)-4.4)**2)/2.2);
    return .28+valley+escarpment+.23*Math.abs(ridge);
  }
  const plateau=.65*Math.exp(-((x*x+z*z)/30));
  return .22+plateau+.36*Math.abs(ridge)+.16*folds;
}
function makeTerrain(kind:'highlands'|'valley'|'island'){
  const size=112, divisions=150, positions:number[]=[], colors:number[]=[], indices:number[]=[];
  const color=new THREE.Color();
  for(let iz=0;iz<=divisions;iz++) for(let ix=0;ix<=divisions;ix++){
    const x=(ix/divisions-.5)*size, z=(iz/divisions-.5)*size;
    let h=terrainHeight(x/5,z/5,kind)* (kind==='highlands'?2.15:kind==='valley'?1.4:1.25);
    // Terraced contours are physically stepped on the highland slopes.
    if(kind==='highlands' && Math.abs(z)<28 && x>-38 && x<38) h=Math.round(h*3.2)/3.2;
    positions.push(x,h,z);
    const slope=clamp(h/5,0,1);
    if(kind==='highlands'){
      color.setRGB(.13+slope*.12,.25+slope*.25,.13+slope*.06);
      if(h>3.2) color.lerp(new THREE.Color('#9a8b70'),clamp((h-3.2)/2,0,.7));
    }else if(kind==='valley'){
      color.setRGB(.43+slope*.12,.30+slope*.08,.18+slope*.04);
      if(Math.abs(z)<5) color.lerp(new THREE.Color('#c6a66c'),.45);
    }else{
      color.setRGB(.48+slope*.1,.36+slope*.05,.2);
      color.lerp(new THREE.Color('#d2c39c'),clamp((h-1.2)/2,0,.4));
    }
    colors.push(color.r,color.g,color.b);
    if(ix<divisions&&iz<divisions){
      const a=iz*(divisions+1)+ix,b=a+1,c=a+divisions+1,d=c+1;
      indices.push(a,c,b,b,c,d);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0}));
  mesh.receiveShadow=true;return mesh;
}
function addTerraces(group:THREE.Group){
  const mat=new THREE.MeshStandardMaterial({color:'#78965a',roughness:1});
  for(let i=0;i<19;i++){
    const z=-24+i*2.65, width=34+Math.sin(i*.42)*12;
    const y=terrainHeight(0,z/5,'highlands')*2.15+.06;
    const line=new THREE.Mesh(new THREE.BoxGeometry(width,.09,.32),mat);
    line.position.set(-3,y,z);line.receiveShadow=true;group.add(line);
  }
}
function addShibam(group:THREE.Group){
  const mud=new THREE.MeshStandardMaterial({color:'#b9824c',roughness:.95});
  const dark=new THREE.MeshStandardMaterial({color:'#765238',roughness:1});
  const roofs=new THREE.MeshStandardMaterial({color:'#d3a36b',roughness:.9});
  const towers=[[-10,-4,5.8],[-6,-2,8.2],[-2,-5,6.7],[2,-2,9.4],[6,-5,7.4],[10,-1,6.1],[-8,3,7.2],[-3,4,8.8],[2,3,6.9],[7,4,8.1],[11,5,5.8],[-12,1,4.9]];
  for(let i=0;i<towers.length;i++){
    const [x,z,h]=towers[i];const w=1.55+(i%3)*.18;
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),mud);b.position.set(x,h/2+.7,z);b.castShadow=true;b.receiveShadow=true;group.add(b);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.12,.22,w+.12),roofs);roof.position.set(x,h+.81,z);group.add(roof);
    for(let f=1;f<Math.floor(h/1.5);f++){
      for(const side of [-1,1]){
        const win=new THREE.Mesh(new THREE.BoxGeometry(.16,.28,.035),dark);
        win.position.set(x+side*.43,f*1.35+.9,z+w/2+.025);group.add(win);
      }
    }
  }
  const wall=new THREE.Mesh(new THREE.BoxGeometry(31,.65,22),mud);wall.position.set(0,.72,0);wall.receiveShadow=true;group.add(wall);
  const road=new THREE.Mesh(new THREE.BoxGeometry(42,.08,4),new THREE.MeshStandardMaterial({color:'#d4bd91'}));road.position.set(0,.18,12);group.add(road);
}
function addDragonTrees(group:THREE.Group){
  const trunk=new THREE.MeshStandardMaterial({color:'#6f5940',roughness:1});
  const canopy=new THREE.MeshStandardMaterial({color:'#547b42',roughness:.9});
  const red=new THREE.MeshStandardMaterial({color:'#a64e32',roughness:.9});
  const spots=[[-13,-7],[-7,-11],[0,-8],[8,-10],[14,-4],[-11,5],[-2,7],[7,5],[13,9]];
  for(const [x,z] of spots){
    const h=2.6+(Math.abs(x+z)%4)*.3;
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,h,9),trunk);stem.position.set(x,h/2+.7,z);stem.castShadow=true;group.add(stem);
    for(let a=0;a<7;a++){
      const angle=a*Math.PI*2/7;
      const branch=new THREE.Mesh(new THREE.CylinderGeometry(.08,.16,2.3,7),trunk);
      branch.position.set(x+Math.cos(angle)*.85,h+.65,z+Math.sin(angle)*.85);
      branch.rotation.z=Math.cos(angle)*.85;branch.rotation.x=Math.sin(angle)*.85;group.add(branch);
      const crown=new THREE.Mesh(new THREE.SphereGeometry(.95,10,8),canopy);
      crown.scale.set(1.15,.34,1.15);crown.position.set(x+Math.cos(angle)*1.55,h+1.5,z+Math.sin(angle)*1.55);crown.castShadow=true;group.add(crown);
    }
    const resin=new THREE.Mesh(new THREE.SphereGeometry(.28,8,8),red);resin.position.set(x,h+.25,z);group.add(resin);
  }
}
function addYemenMap(group:THREE.Group){
  const points=[[-13,-6],[-10,-10],[-5,-12],[1,-11],[8,-9],[13,-5],[15,0],[12,5],[8,9],[2,11],[-4,10],[-9,7],[-13,3],[-15,-1]];
  const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);points.slice(1).forEach(p=>shape.lineTo(p[0],p[1]));shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:1.2,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.22,bevelThickness:.22});
  const map=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#1e7652',metalness:.24,roughness:.38}));
  map.rotation.x=-Math.PI/2;map.position.y=1.2;map.castShadow=true;map.receiveShadow=true;group.add(map);
  const rim=new THREE.LineSegments(new THREE.EdgesGeometry(geometry),new THREE.LineBasicMaterial({color:'#d9b66e',transparent:true,opacity:.9}));
  rim.rotation.x=-Math.PI/2;rim.position.y=1.22;group.add(rim);
  const pin=new THREE.Mesh(new THREE.SphereGeometry(.34,24,16),new THREE.MeshBasicMaterial({color:'#e4bd70'}));pin.position.set(-.5,3.1,-.5);group.add(pin);
}
function seeded(index:number){const v=Math.sin(index*127.1+311.7)*43758.5453;return v-Math.floor(v);}
function addStars(scene:THREE.Scene){
  const geo=new THREE.BufferGeometry(),arr:number[]=[];
  for(let i=0;i<650;i++){arr.push((seeded(i*3)-.5)*220,(seeded(i*3+1)-.5)*110+30,(seeded(i*3+2)-.5)*180);}
  geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
  scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:'#d8c49c',size:.12,transparent:true,opacity:.7})));
}
function createWorld(){
  const scene=new THREE.Scene();scene.background=new THREE.Color('#07130f');scene.fog=new THREE.Fog('#07130f',95,190);
  const camera=new THREE.PerspectiveCamera(42,16/9,.1,500);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
  renderer.setPixelRatio(1);renderer.setSize(1920,1080,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  scene.add(new THREE.HemisphereLight('#dce9d9','#443b2c',2.1));
  const sun=new THREE.DirectionalLight('#ffe2b2',3.2);sun.position.set(-30,55,24);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
  addStars(scene);
  const mapGroup=new THREE.Group();scene.add(mapGroup);addYemenMap(mapGroup);
  const high=new THREE.Group();high.position.set(0,-.2,0);scene.add(high);high.add(makeTerrain('highlands'));addTerraces(high);
  const shibam=new THREE.Group();shibam.position.set(0,-.3,0);scene.add(shibam);shibam.add(makeTerrain('valley'));addShibam(shibam);
  const socotra=new THREE.Group();socotra.position.set(0,-.25,0);scene.add(socotra);socotra.add(makeTerrain('island'));addDragonTrees(socotra);
  const clouds=new THREE.Group();scene.add(clouds);
  for(let i=0;i<13;i++){const cloud=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshStandardMaterial({color:'#e5e5d7',transparent:true,opacity:.12,roughness:1}));cloud.scale.set(5+seeded(i*4)*5,.35,1.7);cloud.position.set((seeded(i*4+1)-.5)*90,8+seeded(i*4+2)*10,(seeded(i*4+3)-.5)*75);clouds.add(cloud);}
  return {scene,camera,renderer,mapGroup,high,shibam,socotra,clouds};
}
export const YemenDiscoverFilm:React.FC=()=>{
  const frame=useCurrentFrame();const {durationInFrames}=useVideoConfig();
  const canvasHost=useRef<HTMLDivElement>(null);const world=useRef<ReturnType<typeof createWorld>|null>(null);
  const [ready,setReady]=useState(false);const [error,setError]=useState('');
  const handle=useMemo(()=>delayRender('Building deterministic 3D Yemen environments'),[]);
  useEffect(()=>{
    let cancelled=false;
    try{
      const w=createWorld();world.current=w;
      if(canvasHost.current){canvasHost.current.appendChild(w.renderer.domElement);}
      if(!cancelled){setReady(true);continueRender(handle);}
    }catch(e){const msg=e instanceof Error?e.message:String(e);setError(msg);cancelRender(handle);}
    return ()=>{cancelled=true;const w=world.current;if(w){w.renderer.dispose();w.scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();if(Array.isArray(m.material))m.material.forEach(x=>x.dispose());else if(m.material)m.material.dispose();});w.renderer.domElement.remove();world.current=null;}};
  },[handle]);
  useEffect(()=>{
    const w=world.current;if(!w||!ready)return;
    const t=frame/30, fade=(a:number,b:number)=>smooth((t-a)/(b-a));
    const stage=frame<150?0:frame<270?1:frame<390?2:frame<510?3:4;
    const blend=stage===0?fade(0,150):stage===1?fade(150,270):stage===2?fade(270,390):stage===3?fade(390,510):fade(510,600);
    w.mapGroup.visible=frame<150||frame>=510;
    w.high.visible=frame>=115&&frame<285;
    w.shibam.visible=frame>=235&&frame<405;
    w.socotra.visible=frame>=355&&frame<525;
    w.clouds.visible=frame>100&&frame<550;
    let target=new THREE.Vector3(0,0,0),pos=new THREE.Vector3(0,0,0),look=new THREE.Vector3(0,0,0);
    if(stage===0||stage===4){
      const p=stage===0?fade(0,150):fade(510,600);
      pos.set(mix(0,0,p),mix(33,24,p),mix(46,32,p));look.set(0,0,0);
    }else if(stage===1){
      const p=fade(150,270);pos.set(mix(0,3,p),mix(30,17,p),mix(42,26,p));look.set(0,1,0);
    }else if(stage===2){
      const p=fade(270,390);pos.set(mix(0,0,p),mix(24,16,p),mix(34,27,p));look.set(0,2,0);
    }else{
      const p=fade(390,510);pos.set(mix(0,1,p),mix(23,15,p),mix(36,27,p));look.set(0,1,0);
    }
    const transitionIn=frame<150?fade(30,150):frame<270?fade(150,270):frame<390?fade(270,390):frame<510?fade(390,510):fade(510,600);
    w.camera.position.copy(pos);w.camera.lookAt(look);
    w.camera.rotation.z=Math.sin(frame*.012)*.004;
    w.scene.fog=new THREE.Fog('#07130f',95,190);
    w.renderer.render(w.scene,w.camera);
  },[frame,ready]);
  const active=landmarks.find(x=>frame>=x.start&&frame<x.end)||landmarks[4];
  const titleOpacity=interpolate(frame,[0,25,landmarks[0].end-15,landmarks[1].start+15,landmarks[1].end-15,landmarks[2].start+15,landmarks[2].end-15,landmarks[3].start+15,landmarks[3].end-15,landmarks[4].start+15,durationInFrames-1],[0,1,1,0,1,0,1,0,1,0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:'#07130f',overflow:'hidden'}}>
    <div ref={canvasHost} style={{position:'absolute',inset:0}}/>
    <AbsoluteFill style={{pointerEvents:'none',background:'linear-gradient(180deg,rgba(3,15,11,.55),transparent 35%,transparent 58%,rgba(3,15,11,.78))'}}/>
    <div style={{position:'absolute',top:65,left:90,right:90,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <div style={{color:'#f4ead9',fontFamily:'Arial',fontSize:26,letterSpacing:7}}>MASAR</div>
      <div style={{height:2,width:78,background:'#d8b36d'}}/>
      <div style={{color:'#e9d9bc',fontFamily:'Arial',fontSize:17,letterSpacing:3}}>YEMEN · DISCOVER</div>
    </div>
    <div style={{position:'absolute',left:100,right:100,bottom:94,textAlign:'center',opacity:titleOpacity}}>
      <div style={{fontFamily:'Arial,sans-serif',fontSize:26,color:'#d8b36d',letterSpacing:3,marginBottom:14}}>اكتشف اليمن</div>
      <div style={{fontFamily:'Arial,sans-serif',fontWeight:700,fontSize:76,color:'#fff8ed',textShadow:'0 5px 28px rgba(0,0,0,.7)'}}>{active.name}</div>
      <div style={{fontFamily:'Arial,sans-serif',fontSize:30,color:'#eadfc9',marginTop:16}}>{active.sub}</div>
      <div style={{height:2,width:160,background:'#d8b36d',margin:'25px auto 0'}}/>
    </div>
    {!ready&&<div style={{position:'absolute',inset:0,display:'grid',placeItems:'center',color:'#fff8ed',fontFamily:'Arial',fontSize:24}}>{error||'تهيئة المشاهد ثلاثية الأبعاد…'}</div>}
    <div style={{position:'absolute',bottom:24,right:34,color:'rgba(255,249,239,.62)',fontSize:12,fontFamily:'Arial'}}>MASAR · YEMEN</div>
  </AbsoluteFill>;
};
