// Shared viewer for the illustrations in the four featured research projects.
(()=>{
'use strict';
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
 health:['stroke','buildStrokeModel'],
 m1:['practice','buildPracticeModel'],
 leaf:['durian','buildDurianModel'],
 hive:['hive','buildHiveModel']
};
function preload(id){
 return Promise.all([load('vendor/three.min.js?v=1'),load(models[id][0]+'-model.js?v=fields3')]);
}
function makeScene(id){
 const T=window.THREE,camera=new T.PerspectiveCamera(36,1,.1,30),scene=new T.Scene();
 camera.position.z=5.48;
 const model=window[models[id][1]](T),pivot=new T.Group();
 pivot.add(model.group);
 scene.add(pivot,new T.HemisphereLight(0xfff9ee,0x668793,1.43));
 function light(rgb,n,x,y,z){
  const l=new T.DirectionalLight(rgb,n);l.position.set(x,y,z);scene.add(l);
 }
 light(0xfff0d5,2.15,-3,5,4);light(0xc4eaff,.8,4,1,2);light(0xffde96,1.7,3,4,-4);
 return {camera,scene,model,pivot};
}

// Tiny loops rendered from the same meshes keep all four cards moving on phones.
// A single WebGL canvas follows the pointer for live parallax on the active card.
function previews(root){
 const videos=[...root.querySelectorAll('video')],scenes=new Map();
 let run=false,renderer,active=null,t=0,dx=0,dy=0,angle=0,tilt=0;
 const play=video=>{
  if(!run||!video)return;
  video.muted=true;
  if(!video.src)video.src=video.dataset.src;
  video.play().catch(()=>video.classList.remove('playing'));
 };
 function leave(){
  if(!active)return;
  const video=active.querySelector('video');
  active=null;
  renderer?.domElement.remove();
  play(video);
 }
 function draw(){
  if(!renderer||!active||!renderer.domElement.isConnected)return;
  const {model,pivot,scene,camera}=scenes.get(active.dataset.detail);
  angle+=(dx-angle)*.16;tilt+=(dy-tilt)*.16;
  pivot.rotation.set(tilt,angle+.12*Math.sin(t*1.2),0,'YXZ');
  model.tick(t);
  renderer.render(scene,camera);
 }
 for(const video of videos){
  const card=video.closest('button'),id=card.dataset.detail;
  video.addEventListener('playing',()=>video.classList.toggle('playing',run));
  video.addEventListener('error',()=>video.classList.remove('playing'));
  card.addEventListener('pointermove',e=>{
   if(active!==card)return;
   const rect=card.getBoundingClientRect();
   dx=(e.clientX-rect.left)/rect.width-.5;
   dy=.48*((e.clientY-rect.top)/rect.height-.5);
  });
  card.addEventListener('pointerenter',async e=>{
   if(!run||e.pointerType!=='mouse')return;
   leave();active=card;dx=dy=tilt=0;
   try{
    await preload(id);
    if(!run||active!==card)return;
    if(!renderer){
     const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
     if(!gl)return leave();
     renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
     renderer.setSize(232,232,false);canvas.classList.add('playing');
     canvas.addEventListener('webglcontextlost',()=>{leave();renderer=null},{once:true});
    }
    if(!scenes.has(id))scenes.set(id,makeScene(id));
    t=video.currentTime;angle=.32*Math.sin(t*Math.PI/3);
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
   if(run)play(video);
   else {video.pause();if(level===1)video.classList.remove('playing')}
  }
 },(dt,level)=>{
  if(!active)return 8;
  t+=dt;draw();return level===3?24:15;
 });
}
const cards=document.querySelector('.field-projects');
if(cards)previews(cards);

window.openProjectViewer=function(root){
 const id=root.dataset.agri,canvas=root.querySelector('canvas'),controls=root.querySelector('.agri-controls');
 const toggle=root.querySelector('[data-preview]'),status=root.querySelector('.agri-status');
 const label=(vi,en)=>tr(vi,en);
 let stopped=false,photo=false,visible=true,drag=null,auto=document.documentElement.dataset.fx!=='1',t=0,prev=0,frame;
 let yaw=0,pitch=0,pivot,model,renderer,scene,camera,watch,resize;
 const active=()=>!stopped&&root.isConnected&&root.closest('dialog')?.open;
 function paint(){
  if(!renderer||stopped||photo)return;
  pivot.rotation.set(pitch,yaw+(auto ? .23*Math.sin(t*.75) : 0),0,'YXZ');
  model.tick(t);renderer.render(scene,camera);
 }
 function loop(now){
  frame=0;
  if(!visible||!active()||photo||!auto||document.hidden)return;
  if(now-prev>=42){
   t+=Math.min(.085,(now-prev)*.001);prev=now;paint();
  }
  start();
 }
 function start(){
  if(!frame&&visible&&renderer&&auto&&!photo&&active()&&!document.hidden)frame=requestAnimationFrame(loop);
 }
 const spin=root.querySelector('[data-turn="auto"]');
 function setAuto(flag){
  if(auto&&!flag)yaw+=.23*Math.sin(t*.75);
  auto=flag;
  spin.textContent=auto?label('Tạm dừng','Pause'):label('Tự xoay','Auto rotate');
  spin.setAttribute('aria-pressed',String(auto));start();
 }
 function turn(action){
  if(action==='auto')return setAuto(!auto);
  setAuto(false);
  if(action==='reset'){yaw=0;pitch=0;t=0}
  else yaw+=(action==='right'?1:-1)*Math.PI/7;
  paint();
 }
 function dispose(){
  if(stopped)return;
  stopped=true;
  cancelAnimationFrame(frame);watch?.disconnect();resize?.disconnect();
  document.removeEventListener('visibilitychange',start);
  const resources=new Set();
  model?.group.traverse(obj=>{
   if(obj.geometry)resources.add(obj.geometry);
   if(obj.material)for(const mat of [].concat(obj.material)){
    if(mat.map)resources.add(mat.map);
    resources.add(mat);
   }
  });
  for(const res of resources)res.dispose();
  renderer?.dispose();renderer?.forceContextLoss();
 }
 function fallback(){
  if(!active())return;
  canvas.hidden=controls.hidden=toggle.hidden=true;
  status.textContent=label('Ảnh minh họa','Illustration');
  dispose();
  if(!auto)return;
  const clip=document.createElement('video');
  clip.muted=true;clip.playsInline=true;clip.loop=true;clip.disablePictureInPicture=true;
  clip.src='assets/'+models[id][0]+'.mp4';
  clip.hidden=true;clip.setAttribute('aria-hidden','true');
  canvas.after(clip);
  clip.play().then(()=>{
   if(!root.isConnected){clip.pause();return}
   clip.hidden=toggle.hidden=false;
   status.textContent=label('Minh họa 3D','3D illustration');
   toggle.textContent=label('Tạm dừng','Pause');
   toggle.onclick=()=>{
    if(clip.paused){clip.play().catch(()=>{});toggle.textContent=label('Tạm dừng','Pause')}
    else{clip.pause();toggle.textContent=label('Tiếp tục','Play')}
   };
  }).catch(()=>clip.remove());
 }
 async function mount(){
  await preload(id);
  if(!active())return;
  const T=window.THREE,gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return fallback();
  ({camera,scene,model,pivot}=makeScene(id));
  renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
  function fit(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   camera.aspect=w/h;camera.position.z=5.40*Math.max(1,1.13/camera.aspect);
   camera.updateProjectionMatrix();renderer.setSize(w,h,false);paint();
  }
  canvas.hidden=controls.hidden=toggle.hidden=false;
  fit();
  canvas.addEventListener('webglcontextlost',fallback,{once:true});
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   setAuto(false);canvas.setPointerCapture(e.pointerId);
   drag={x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onpointermove=e=>{
   if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
   yaw=drag.yaw+(e.clientX-drag.x)*.014;
   pitch=Math.max(-.82,Math.min(.82,drag.pitch+(e.clientY-drag.y)*.012));paint();
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
   const action={ArrowLeft:'left',ArrowRight:'right',Home:'reset',' ':'auto'}[e.key];
   if(action){e.preventDefault();turn(action)}
  };
  controls.onclick=e=>{const b=e.target.closest('[data-turn]');if(b)turn(b.dataset.turn)};
  toggle.onclick=()=>{
   photo=!photo;canvas.hidden=controls.hidden=photo;
   toggle.textContent=photo?label('Xem 3D','View 3D'):label('Xem ảnh','View image');
   status.textContent=photo?label('Ảnh minh họa','Illustration'):label('Kéo để xoay','Drag to rotate');
   if(!photo){fit();start()}
  };
  status.textContent=label('Kéo để xoay','Drag to rotate');
  resize=new ResizeObserver(fit);resize.observe(root);
  watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()});
  watch.observe(root);document.addEventListener('visibilitychange',start);
  setAuto(auto);
 }
 mount().catch(error=>{console.warn('3D',error);fallback()});
 return ()=>{root.querySelector("video")?.pause();dispose()};
};
})();
