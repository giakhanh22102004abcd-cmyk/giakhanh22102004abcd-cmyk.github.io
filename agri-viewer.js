// Load local geometry only after opening one of the two projects.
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
window.openAgriViewer=function(root){
 const isBee=root.dataset.agri==='hive',canvas=root.querySelector('canvas'),controls=root.querySelector('.agri-controls');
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
  status.textContent=label('Ảnh minh họa · 3D không khả dụng','Illustration · 3D unavailable');
  dispose();
 }
 async function mount(){
  await Promise.all([load('vendor/three.min.js?v=1'),load(isBee?'hive-model.js?v=orchard1':'durian-model.js?v=orchard1')]);
  if(!active())return;
  const T=window.THREE,gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return fallback();
  camera=new T.PerspectiveCamera(36,1,.1,30);
  camera.position.set(0,0,5.25);
  scene=new T.Scene();
  model=(isBee?window.buildHiveModel:window.buildDurianModel)(T);
  pivot=new T.Group();pivot.add(model.group);
  scene.add(pivot,new T.HemisphereLight(0xfff9ee,0x668793,1.43));
  function light(rgb,n,x,y,z){
   const l=new T.DirectionalLight(rgb,n);l.position.set(x,y,z);scene.add(l);
  }
  light(0xfff0d5,2.15,-3,5,4);light(0xc4eaff,.8,4,1,2);light(0xffde96,1.7,3,4,-4);
  renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
  function fit(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   camera.aspect=w/h;camera.position.z=5.25*Math.max(1,1.13/camera.aspect);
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
 return dispose;
};
})();
