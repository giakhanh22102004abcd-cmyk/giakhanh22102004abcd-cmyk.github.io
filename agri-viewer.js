// Shared viewer for the illustrations in the four featured research projects.
(()=>{
'use strict';
const revision=new URL(document.currentScript.src).search;
const files=new Map();
function load(src){
 if(!files.has(src))files.set(src,new Promise((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src=src;tag.onload=resolve;tag.onerror=()=>{files.delete(src);reject(new Error(src))};
  document.head.append(tag);
 }));
 return files.get(src);
}
const models={
 health:['stroke','buildStrokeJourney'],
 m1:['practice','buildPracticeModel'],
 leaf:['durian','buildDurianModel'],
 hive:['hive','buildHiveModel']
};
// Decode the macro textures only when the leaf viewer is requested.
const surfaces=new Map();
function texture(file){
 if(!surfaces.has(file)){
  const image=new Image();image.src='assets/'+file+'.webp';
  surfaces.set(file,image.decode().then(()=>image,()=>null));
 }
 return surfaces.get(file);
}
let blade,bark;
function preload(id){
 const files=[load('vendor/three.min.js?v=1'),load(models[id][0]+'-model.js'+revision)];
 if(id==='health')files.push(load('body-motion.js'+revision));
 if(id==='leaf')files.push(
  texture('leaf-surface').then(img=>{blade=img}),
  texture('orchard-surfaces').then(img=>{bark=img})
 );
 return Promise.all(files);
}
function makeScene(id){
 const T=window.THREE,camera=new T.PerspectiveCamera(36,1,.1,30),scene=new T.Scene();
 camera.position.z=5.55;
 const model=window[models[id][1]](T,blade,bark),pivot=new T.Group();
 pivot.add(model.group);
 scene.add(pivot);
 function light(rgb,n,x,y,z){
  const l=new T.DirectionalLight(rgb,n);l.position.set(x,y,z);scene.add(l);return l;
 }
 // The sun and sky match the illumination baked into the short previews.
 if(id==='leaf'){
  scene.add(new T.HemisphereLight(0xd6edff,0x9ea371,1.18));
  const sun=light(0xffe2ae,3.44,-5.5,5.55,3.4);
  light(0xe1f4ff,1.02,2,3,4);
  const edge=light(0xffe4ad,3.86,-3,3,-4);
  sun.castShadow=true;sun.shadow.mapSize.set(512,512);
  sun.shadow.normalBias=.008;sun.shadow.bias=-.00018;
  Object.assign(sun.shadow.camera,{left:-2.12,right:2.12,bottom:-2.12,top:2.12,near:.2,far:19});
  sun.shadow.camera.updateProjectionMatrix();
  model.group.traverse(o=>{if(o.isMesh&&o.material.vertexColors)o.receiveShadow=o.castShadow=true});
  const tick=model.tick;
  model.tick=(t,phase)=>{
   tick(t,phase);
   const shift=phase*Math.PI*2/3;
   const zoom=Math.max(0,Math.min(1,(phase-.89)/.73,(3-phase)/.38));
   model.group.rotation.set(-.032*Math.cos(shift)-.026*Math.sin(shift*2),.092*Math.sin(shift+.1),0);
   sun.intensity=3.42-.43*zoom+.24*Math.cos(shift);
   sun.position.z=3.4+.45*Math.sin(shift*2);
   edge.intensity=4.35-2.45*zoom;
  };
 }else if(id==='hive'){
  scene.add(new T.HemisphereLight(0xfffae9,0x7b987c,1.3));
  light(0xffe0b0,2.56,-3,5,2.3);light(0xbadcf5,.78,3,2,4);light(0xffda89,2.23,3,3,-4);
 }else{
  scene.add(new T.HemisphereLight(0xfff9ee,0x668793,id==='m1'?1.27:1.43));
  const key=light(0xfff0d5,2.15,-3,5,4);
  light(0xc4eaff,.8,4,1,2);light(0xffde96,1.7,3,4,-4);
  if(id==='m1'){
   key.castShadow=true;
   key.shadow.mapSize.set(512,512);
   Object.assign(key.shadow.camera,{near:1,far:12,left:-2.2,right:2.2,top:2.2,bottom:-2.2});
   key.shadow.camera.updateProjectionMatrix();
   key.shadow.normalBias=.014;key.shadow.bias=-.0003;key.shadow.radius=2;
  }
 }
 // Cross-fade the room only during the illustrated motor symptoms.
 function backdrop(canvas,phase){
  if(id!=='health')return;
  const coverage=Math.min(1,Math.max(0,(phase-3.02)/.12),Math.max(0,(4-phase)/.06));
  const opacity=(1-coverage*coverage*(3-2*coverage)).toFixed(3);
  if(canvas.style.getPropertyValue('--scan')!==opacity)canvas.style.setProperty('--scan',opacity);
 }
 return {camera,scene,model,pivot,backdrop};
}

// Tiny loops rendered from the same meshes keep all four cards moving on phones.
// A single WebGL canvas follows the pointer for live parallax on the active card.
function previews(root){
 const videos=[...root.querySelectorAll('video')],scenes=new Map();
 let run=false,renderer,active=null,t=0,dx=0,dy=0,angle=0,tilt=0,slowFrames=0;
 const play=video=>{
  if(!run||!video)return;
  video.muted=true;
  if(!video.src)video.src=video.dataset.src+revision;
  video.play().catch(error=>{
   if(error.name!=='AbortError')video.classList.remove('playing');
  });
 };
 function leave(){
  if(!active)return;
  const video=active.querySelector('video');
  if(renderer?.domElement.isConnected&&video.duration&&video.seekable.length&&video.seekable.end(0)>0)
   video.currentTime=t%video.duration;
  active=null;
  renderer?.domElement.remove();
  play(video);
 }
 function draw(){
  if(!renderer||!active||!renderer.domElement.isConnected)return;
  const {model,pivot,scene,camera,backdrop}=scenes.get(active.dataset.detail);
  angle+=(dx-angle)*.16;tilt+=(dy-tilt)*.16;
  const id=active.dataset.detail;
  pivot.rotation.set(tilt,angle+(['health','m1'].includes(id) ? .12*Math.sin(t*Math.PI/(id==='health'?6:4.5)) : 0),0,'YXZ');
  if(id==='health'){
   const u=t%12,phase=u<6?u/2:3+(u-6)/6;
   model.tick(t,phase);backdrop(renderer.domElement,phase);
  }else model.tick(t,(t%9)/3);
  renderer.render(scene,camera);
 }
 for(const video of videos){
  const card=video.closest('button'),id=card.dataset.detail;
  video.addEventListener('playing',()=>video.classList.toggle('playing',run));
  video.addEventListener('error',()=>video.classList.remove('playing'));
  card.addEventListener('pointermove',e=>{
   if(active!==card)return;
   const rect=card.getBoundingClientRect();
   dx=((e.clientX-rect.left)/rect.width-.5)*.56;
   dy=.32*((e.clientY-rect.top)/rect.height-.5);
  });
  card.addEventListener('pointerenter',async e=>{
   if(!run||id==='m1'||e.pointerType!=='mouse')return;
   leave();active=card;dx=dy=tilt=0;
   try{
    await preload(id);
    if(!run||active!==card)return;
    if(!renderer){
     const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
     if(!gl)return leave();
     renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
     renderer.shadowMap.type=THREE.PCFSoftShadowMap;
     canvas.classList.add('playing');
     canvas.addEventListener('webglcontextlost',()=>{leave();renderer=null},{once:true});
    }
    if(!scenes.has(id))scenes.set(id,makeScene(id));
    const size=Math.min(400,Math.max(224,Math.round(video.parentElement.clientWidth*devicePixelRatio)));
    renderer.setSize(size,size,false);
    renderer.shadowMap.enabled=id==='m1'||id==='leaf';
    t=video.currentTime;angle=0;slowFrames=0;
    video.parentElement.append(renderer.domElement);
    video.pause();video.classList.remove('playing');draw();
   }catch{leave()}
  });
  card.addEventListener('pointerleave',()=>{if(active===card)leave()});
 }
 portfolioFX.watch(root,(visible,level)=>{
  run=visible&&level>1;
  if(!run)leave();
  for(const video of videos){
   if(active?.contains(video)&&renderer?.domElement.isConnected)continue;
   if(run)play(video);
   else {video.pause();if(level===1)video.classList.remove('playing')}
  }
 },(dt,level)=>{
  if(!active||!renderer?.domElement.isConnected)return 8;
  // Prefer the pre-rendered 30 fps loop if live parallax starts to stutter.
  slowFrames=dt>.074?slowFrames+1:Math.max(0,slowFrames-1);
  if(slowFrames>=5){leave();return 8}
  t+=dt;draw();return level===3?60:30;
 });
}
const cards=document.querySelector('.field-projects');
if(cards)previews(cards);

window.openProjectViewer=function(root){
 return window.projectTour.mount(root,preload,makeScene,models[root.dataset.agri][0],revision);
};
})();
