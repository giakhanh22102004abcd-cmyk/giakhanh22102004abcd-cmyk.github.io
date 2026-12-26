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
let blade,bark,head;
function preload(id){
 const files=[load('vendor/three.min.js?v=1'),load(models[id][0]+'-model.js'+revision)];
 if(id==='health')files.push(
  load('body-motion.js'+revision),
  load('anatomy-kit.js'+revision).then(()=>load('atlas-model.js'+revision)).then(()=>window.atlasModel.load({revision,small:innerWidth<760,muscles:false})).then(data=>{head=data})
 );
 if(id==='leaf')files.push(
  texture('leaf-surface').then(img=>{blade=img}),
  texture('bark').then(img=>{bark=img})
 );
 return Promise.all(files);
}
function makeScene(id){
 const T=window.THREE,camera=new T.PerspectiveCamera(36,1,.1,30),scene=new T.Scene();
 camera.position.z=5.55;
 const model=id==='health'?window[models[id][1]](T,head):window[models[id][1]](T,blade,bark),pivot=new T.Group();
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
  const sky=new T.HemisphereLight(0xfff9ee,id==='m1'?0x668793:0xb9aa9c,id==='m1'?1.27:1.43),key=light(0xfff0d5,2.15,-3,5,4);
  const side=light(0xc4eaff,.8,4,1,2),edge=light(0xffde96,1.7,3,4,-4);
  scene.add(sky);
  if(id==='health'){
   // The painted plates of the head want a softer light than the room of the last step.
   const tick=model.tick;
   model.tick=(t,phase)=>{
    const room=Math.min(1,Math.max(0,(phase-3.02)/.12),Math.max(0,(4-phase)/.06)),mix=(a,b)=>a+(b-a)*room;
    tick(t,phase);sky.intensity=mix(2.0,1.43);key.intensity=mix(1.35,2.15);side.intensity=mix(.3,.8);edge.intensity=mix(.25,1.7);
   };
  }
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

window.openProjectViewer=function(root){
 return window.projectTour.mount(root,preload,makeScene,models[root.dataset.agri][0],revision);
};
})();
