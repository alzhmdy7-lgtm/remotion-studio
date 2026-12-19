import React, {useEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender} from 'remotion';
import * as THREE from 'three';

/**
 * Yemen Discover Film — deterministic, preview-first 3D production.
 * All animation is evaluated from the Remotion frame; no wall-clock animation.
 * Scenes are authored as separate environments and cross-faded with motivated camera moves.
 */

type SceneId = 'map' | 'highlands' | 'shibam' | 'socotra' | 'end';
type SceneWorld = {group: THREE.Group; cameraFrom: THREE.Vector3; cameraTo: THREE.Vector3; targetFrom: THREE.Vector3; targetTo: THREE.Vector3};
const FPS = 30;
const GOLD = '#d9b875';
const NIGHT = '#101a17';
const ease = (v:number) => Easing.bezier(.22,.75,.18,1)(THREE.MathUtils.clamp(v,0,1));
const clamp = (v:number,a:number,b:number) => Math.max(a,Math.min(b,v));
const seeded = (n:number) => {const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x);};
const V = (x:number,y:number,z:number) => new THREE.Vector3(x,y,z);

const sceneInfo: Record<SceneId,{title:string;subtitle:string;eyebrow:string}> = {
  map:{title:'اليمن',subtitle:'أرضٌ تختصر حكايات التاريخ والطبيعة',eyebrow:'اكتشف اليمن'},
  highlands:{title:'جبال اليمن',subtitle:'مدرّجات خضراء تعانق قمم السحاب',eyebrow:'من أعالي الجبال'},
  shibam:{title:'شبام حضرموت',subtitle:'مدينة الطين التي ارتفعت نحو السماء',eyebrow:'عمارة من ذاكرة المكان'},
  socotra:{title:'سقطرى',subtitle:'عالمٌ طبيعيّ لا يشبه أي مكان آخر',eyebrow:'جزيرة العجائب'},
  end:{title:'اليمن',subtitle:'مسار… اكتشف اليمن، حكايةً بعد حكاية',eyebrow:'اكتشف أكثر'},
};

function mat(color:string,roughness=1,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
function box(group:THREE.Group, size:[number,number,number], position:[number,number,number], material:THREE.Material, cast=true){
  const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...position);m.castShadow=cast;m.receiveShadow=true;group.add(m);return m;
}
function addRidge(geometry:THREE.BufferGeometry, palette:string[]){
  const p=geometry.getAttribute('position') as THREE.BufferAttribute;
  const colors:number[]=[];const c=new THREE.Color();
  for(let i=0;i<p.count;i++){
    const h=p.getZ(i);const slope=clamp((h-.1)/8,0,1);
    c.set(palette[0]).lerp(new THREE.Color(palette[1]),slope);
    if(h>5.2)c.lerp(new THREE.Color(palette[2]),clamp((h-5.2)/4,0,.75));
    colors.push(c.r,c.g,c.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
}
function makeHighlandTerrain(){
  const n=190,size=100,positions:number[]=[],indices:number[]=[];
  for(let iz=0;iz<=n;iz++)for(let ix=0;ix<=n;ix++){
    const x=(ix/n-.5)*size,z=(iz/n-.5)*size;
    const ridge= Math.sin(x*.12+Math.sin(z*.07)*1.8)*Math.cos(z*.095);
    const secondary=Math.sin(x*.25+z*.12)*Math.cos(z*.19);
    const massif=5.8*Math.exp(-((x-7)**2/520+(z+8)**2/700));
    const shoulder=3.3*Math.exp(-((x+25)**2/250+(z-10)**2/900));
    const terraces= Math.abs(Math.sin((z+x*.16)*.78))*.16;
    const y=Math.max(.05,1.15+massif+shoulder+Math.abs(ridge)*5.5+secondary*.85+terraces);
    positions.push(x,y,z);
    if(ix<n&&iz<n){const a=iz*(n+1)+ix,b=a+1,c=a+n+1,d=c+1;indices.push(a,c,b,b,c,d);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();addRidge(g,['#243e2a','#718b51','#b4a17b']);
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));mesh.receiveShadow=true;return mesh;
}
function addTerraceBands(group:THREE.Group){
  const stone=mat('#a99a72'), green=mat('#66844b');
  for(let row=0;row<27;row++){
    const z=-31+row*2.35;
    const y=1.6+Math.max(0,4.3*Math.exp(-((z+7)**2)/500));
    const length=30+8*Math.sin(row*.31);
    const wall=box(group,[length,.18,.36],[-5,y,z],stone,false);
    wall.rotation.y=Math.sin(row*.12)*.04;
    const crop=box(group,[length*.92,.08,.62],[-5,y+.14,z-.48],green,false);
    crop.rotation.y=wall.rotation.y;
  }
  // A narrow stone path creates a readable scale cue.
  const path=box(group,[2.1,.12,65],[17,2.05,0],mat('#c5b58d'),false);path.rotation.y=-.18;
}
function makeMapShape(){
  // Generalized outline of mainland Yemen: deliberately hand-controlled to avoid a generic oval.
  const pts=[[-17,-5],[-15,-10],[-10,-13],[-4,-14],[2,-12],[8,-10],[14,-6],[17,-1],[15,4],[11,7],[7,11],[1,12],[-5,10],[-10,8],[-14,3],[-18,0]];
  const shape=new THREE.Shape();shape.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(([x,y])=>shape.lineTo(x,y));shape.closePath();
  return new THREE.ExtrudeGeometry(shape,{depth:1.4,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.25,bevelThickness:.22,curveSegments:4});
}
function addMapScene(group:THREE.Group){
  const plinth=box(group,[42,.8,34],[0,-.15,0],mat('#17251e',.65,.25));
  plinth.position.y=-.3;
  const geo=makeMapShape();
  const land=new THREE.Mesh(geo,mat('#286c4e',.46,.12));land.rotation.x=-Math.PI/2;land.position.set(0,.35,0);land.castShadow=true;land.receiveShadow=true;group.add(land);
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:GOLD,transparent:true,opacity:.95}));
  edge.rotation.x=-Math.PI/2;edge.position.set(0,.38,0);group.add(edge);
  // Thin luminous locator arc and pin, rather than an isolated decorative sphere.
  const pin=new THREE.Group();pin.position.set(-1,1.5,-1);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.08,1.3,12),mat(GOLD,.35,.4));stem.position.y=.55;pin.add(stem);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.24,24,16),new THREE.MeshBasicMaterial({color:'#fff0c7'}));head.position.y=1.28;pin.add(head);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.68,.025,8,64),new THREE.MeshBasicMaterial({color:GOLD,transparent:true,opacity:.85}));ring.rotation.x=Math.PI/2;ring.position.y=.08;pin.add(ring);group.add(pin);
  // Decorative sea-depth contours around the coast.
  for(let i=0;i<3;i++){const ringGeo=new THREE.RingGeometry(18+i*1.7,18.12+i*1.7,96);const r=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:'#5e927d',transparent:true,opacity:.17,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=-.68-i*.01;group.add(r);}
}
function addShibam(group:THREE.Group){
  const mud=[mat('#a96f42'),mat('#bd8653'),mat('#93613e'),mat('#c2935f')],dark=mat('#4a3428'),roof=mat('#d1a06a');
  // Wadi floor and enclosing escarpments establish the real city-in-valley relationship.
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,76),mat('#b69a70'));floor.rotation.x=-Math.PI/2;floor.position.y=-.05;floor.receiveShadow=true;group.add(floor);
  for(let side of [-1,1]){
    const ridge=new THREE.Mesh(new THREE.ConeGeometry(24,16,5,5),mat('#806044'));ridge.position.set(side*25,7,-3);ridge.scale.set(1.2,1,.8);ridge.rotation.z=side*.1;ridge.receiveShadow=true;group.add(ridge);
  }
  // Dense, irregular urban fabric; each tower has a tapered upper profile and readable floors.
  for(let i=0;i<68;i++){
    const col=i%10,row=Math.floor(i/10);
    const x=(col-4.5)*3.15+(seeded(i+4)-.5)*.8;
    const z=(row-3)*3.0+(seeded(i+81)-.5)*.7;
    const h=4.8+seeded(i+120)*8.2,w=1.55+seeded(i+200)*.5,d=1.6+seeded(i+300)*.45;
    const base=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mud[i%mud.length]);base.position.set(x,h/2,z);base.castShadow=true;base.receiveShadow=true;group.add(base);
    const taper=new THREE.Mesh(new THREE.CylinderGeometry(w*.48,w*.64,.55,4),roof);taper.position.set(x,h+.25,z);taper.scale.set(1,1,d/w);taper.castShadow=true;group.add(taper);
    // Recessed dark windows are laid on two visible facades, aligned to floor rhythm.
    const floors=Math.floor(h/1.45);
    for(let f=1;f<floors;f++)for(const side of [-1,1]){
      const win=box(group,[.22,.34,.045],[x+side*.36,f*1.4-.1,z+d/2+.025],dark,false);
      win.position.x=x+side*.36;
      const win2=box(group,[.045,.34,.22],[x+w/2+.025,f*1.4-.1,z+side*.38],dark,false);
      win2.position.z=z+side*.38;
    }
    const parapet=box(group,[w+.12,.28,d+.12],[x,h+.52,z],roof,false);
    parapet.position.y=h+.52;
  }
  // Main lane and a small open square add scale and spatial rhythm.
  box(group,[42,.12,2.5],[0,.07,13],mat('#d5bb8c'),false);
  box(group,[8,.1,7],[-17,.06,10],mat('#c5a477'),false);
}
function addDragonTree(group:THREE.Group,x:number,z:number,scale:number){
  const trunk=mat('#6d5237'),leaf=mat('#456d3e'),tip=mat('#9a5135');
  const h=3.2*scale;
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.16*scale,.3*scale,h,10),trunk);stem.position.set(x,h/2,z);stem.castShadow=true;group.add(stem);
  // Branches radiate from a crown hub, with taper and clustered sword-like leaves.
  for(let b=0;b<7;b++){
    const a=b*Math.PI*2/7,dx=Math.cos(a),dz=Math.sin(a);
    const branch=new THREE.Mesh(new THREE.CylinderGeometry(.045*scale,.13*scale,1.65*scale,8),trunk);
    branch.position.set(x+dx*.68*scale,h+.48*scale,z+dz*.68*scale);
    branch.rotation.z=dx*.85;branch.rotation.x=-dz*.85;branch.castShadow=true;group.add(branch);
    for(let leafIndex=0;leafIndex<5;leafIndex++){
      const t=leafIndex/4,leafMesh=new THREE.Mesh(new THREE.ConeGeometry((.22-t*.13)*scale,.95*scale,7),leaf);
      leafMesh.position.set(x+dx*(.75+t*.85)*scale,h+(.8+t*.45)*scale,z+dz*(.75+t*.85)*scale);
      leafMesh.rotation.z=dx*.75;leafMesh.rotation.x=-dz*.75;leafMesh.castShadow=true;group.add(leafMesh);
    }
  }
  const crown=new THREE.Mesh(new THREE.SphereGeometry(.22*scale,12,10),tip);crown.position.set(x,h+.55*scale,z);group.add(crown);
}
function addSocotra(group:THREE.Group){
  const terrain=makeHighlandTerrain();terrain.scale.set(.88,.25,.88);terrain.position.y=-.2;group.add(terrain);
  // Limestone pinnacles give the island a recognizable rugged silhouette.
  for(let i=0;i<11;i++){
    const x=(seeded(i+600)-.5)*48,z=(seeded(i+630)-.5)*42,h=4+seeded(i+660)*10;
    const rock=new THREE.Mesh(new THREE.ConeGeometry(2+seeded(i+690)*2,h,6,4),mat('#b9a17a'));rock.position.set(x,h*.35,z);rock.rotation.z=(seeded(i+720)-.5)*.18;rock.castShadow=true;group.add(rock);
  }
  const positions=[[-15,-9,1.15],[-8,-13,.9],[0,-9,1.35],[9,-12,1.05],[16,-5,.92],[-13,4,1],[-3,7,1.15],[8,5,1.2],[15,10,.88],[-20,12,.8]];
  positions.forEach(([x,z,s])=>addDragonTree(group,x,z,s));
}
function makeStars(scene:THREE.Scene){
  const arr:number[]=[];for(let i=0;i<800;i++)arr.push((seeded(i*3)-.5)*230,30+seeded(i*3+1)*80,(seeded(i*3+2)-.5)*160);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
  scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#e9ddc4',size:.105,transparent:true,opacity:.55})));
}
function makeWorld(){
  const scene=new THREE.Scene();scene.background=new THREE.Color(NIGHT);scene.fog=new THREE.Fog(NIGHT,105,210);
  const camera=new THREE.PerspectiveCamera(42,16/9,.1,500);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
  renderer.setPixelRatio(1);renderer.setSize(1920,1080,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  scene.add(new THREE.HemisphereLight('#e5e8d8','#493c2d',1.65));
  const sun=new THREE.DirectionalLight('#ffe3b4',3.4);sun.position.set(-28,46,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
  const rim=new THREE.DirectionalLight('#8fb5a2',1.1);rim.position.set(35,18,-35);scene.add(rim);makeStars(scene);
  const specs:Record<SceneId,SceneWorld> = {
    map:{group:new THREE.Group(),cameraFrom:V(0,31,48),cameraTo:V(0,22,35),targetFrom:V(0,0,0),targetTo:V(0,.4,0)},
    highlands:{group:new THREE.Group(),cameraFrom:V(-18,28,40),cameraTo:V(12,15,27),targetFrom:V(0,3,0),targetTo:V(0,4,-4)},
    shibam:{group:new THREE.Group(),cameraFrom:V(-24,23,42),cameraTo:V(9,14,29),targetFrom:V(0,3,0),targetTo:V(0,5,0)},
    socotra:{group:new THREE.Group(),cameraFrom:V(-22,24,42),cameraTo:V(12,14,28),targetFrom:V(0,2,0),targetTo:V(0,3,0)},
    end:{group:new THREE.Group(),cameraFrom:V(0,25,38),cameraTo:V(0,20,31),targetFrom:V(0,0,0),targetTo:V(0,.3,0)},
  };
  Object.values(specs).forEach(s=>scene.add(s.group));
  addMapScene(specs.map.group);addHighlandTerrainTo(specs.highlands.group);addShibam(specs.shibam.group);addSocotra(specs.socotra.group);addMapScene(specs.end.group);
  return {scene,camera,renderer,specs};
}
function addHighlandTerrainTo(group:THREE.Group){group.add(makeHighlandTerrain());addTerraceBands(group);}
function sceneAt(frame:number):{id:SceneId;progress:number;previous?:SceneId;blend:number}{
  const cuts=[0,120,240,360,480,600],ids:SceneId[]=['map','highlands','shibam','socotra','end'];
  const idx=clamp(Math.floor(frame/120),0,4),local=(frame-cuts[idx])/120;
  return {id:ids[idx],progress:clamp(local,0,1),previous:idx>0?ids[idx-1]:undefined,blend:ease((local-.76)/.24)};
}
export const YemenDiscoverFilm:React.FC=()=>{
  const frame=useCurrentFrame();const {width,height,durationInFrames}=useVideoConfig();
  const host=useRef<HTMLDivElement>(null);const world=useRef<ReturnType<typeof makeWorld>|null>(null);
  const [ready,setReady]=useState(false);const [error,setError]=useState('');
  const handle=useMemo(()=>delayRender('Preparing Yemen Discover 3D environments',{timeoutInMilliseconds:120000}),[]);
  useEffect(()=>{
    let cancelled=false;
    try{const w=makeWorld();world.current=w;if(host.current)host.current.appendChild(w.renderer.domElement);if(!cancelled){setReady(true);continueRender(handle);}}
    catch(e){const msg=e instanceof Error?e.message:String(e);setError(msg);cancelRender(handle);}
    return ()=>{cancelled=true;const w=world.current;if(w){w.renderer.dispose();w.scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();if(Array.isArray(m.material))m.material.forEach(v=>v.dispose());else if(m.material)m.material.dispose();});w.renderer.domElement.remove();world.current=null;}};
  },[handle]);
  useEffect(()=>{
    const w=world.current;if(!w||!ready)return;
    const {id,progress,previous,blend}=sceneAt(frame);
    Object.entries(w.specs).forEach(([key,s])=>{s.group.visible=key===id||(key===previous&&blend<1);});
    const current=w.specs[id],prev=previous?w.specs[previous]:undefined;
    const cameraPos=current.cameraFrom.clone().lerp(current.cameraTo,ease(progress));
    const look=current.targetFrom.clone().lerp(current.targetTo,ease(progress));
    if(prev&&blend<1){
      const prevPos=prev.cameraFrom.clone().lerp(prev.cameraTo,1);
      const prevLook=prev.targetTo.clone();
      cameraPos.lerp(prevPos,0);look.lerp(prevLook,0);
    }
    // A continuous, motivated drift; no random shake or arbitrary camera jitter.
    const drift=Math.sin(progress*Math.PI)*.28;
    cameraPos.x+=drift;cameraPos.y+=Math.sin(progress*Math.PI)*.16;
    w.camera.aspect=width/height;w.camera.updateProjectionMatrix();
    w.camera.position.copy(cameraPos);w.camera.lookAt(look);
    w.camera.rotation.z=Math.sin(progress*Math.PI)*.002;
    w.renderer.setSize(width,height,false);w.renderer.render(w.scene,w.camera);
  },[frame,ready,width,height]);
  const {id,progress}=sceneAt(frame);const info=sceneInfo[id];
  const inOut=interpolate(frame,[0,18,108,132,228,252,348,372,468,492,582,599],[0,1,1,0,1,0,1,0,1,0,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const reveal=ease(progress);
  return <AbsoluteFill style={{background:NIGHT,overflow:'hidden'}}>
    <div ref={host} style={{position:'absolute',inset:0}}/>
    <AbsoluteFill style={{pointerEvents:'none',background:'linear-gradient(180deg,rgba(5,15,11,.58),transparent 28%,transparent 57%,rgba(5,15,11,.82))'}}/>
    <div style={{position:'absolute',top:58,left:82,right:82,display:'flex',justifyContent:'space-between',alignItems:'center',opacity:.92}}>
      <div style={{color:'#f4ead9',fontFamily:'Arial,sans-serif',fontSize:24,fontWeight:700,letterSpacing:6}}>MASAR</div>
      <div style={{width:68,height:2,background:GOLD}}/>
      <div style={{color:'#e9d9bc',fontFamily:'Arial,sans-serif',fontSize:15,letterSpacing:2}}>YEMEN · DISCOVER</div>
    </div>
    <div dir="rtl" lang="ar" style={{position:'absolute',left:90,right:90,bottom:82,textAlign:'center',opacity:inOut,transform:`translateY(${(1-reveal)*18}px)`}}>
      <div style={{fontFamily:'Arial,sans-serif',fontSize:23,color:GOLD,marginBottom:13}}>{info.eyebrow}</div>
      <div style={{fontFamily:'Arial,sans-serif',fontWeight:700,fontSize:72,lineHeight:1.2,color:'#fff8ed',textShadow:'0 5px 28px rgba(0,0,0,.75)'}}>{info.title}</div>
      <div style={{fontFamily:'Arial,sans-serif',fontSize:28,color:'#eadfc9',marginTop:13}}>{info.subtitle}</div>
      <div style={{height:2,width:145,background:GOLD,margin:'23px auto 0',transform:`scaleX(${reveal})`}}/>
    </div>
    <div style={{position:'absolute',bottom:23,right:32,color:'rgba(255,249,239,.55)',fontSize:11,fontFamily:'Arial'}}>MASAR · YEMEN</div>
    {!ready&&<div style={{position:'absolute',inset:0,display:'grid',placeItems:'center',color:'#fff8ed',fontFamily:'Arial',fontSize:22}}>{error||'تهيئة المشاهد ثلاثية الأبعاد…'}</div>}
  </AbsoluteFill>;
};
