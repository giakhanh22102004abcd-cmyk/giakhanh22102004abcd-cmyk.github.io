/* The stroke journey of the project viewer, in four beats: blood reaches the brain, a clot
   blocks the middle cerebral artery, the tissue behind it runs short of blood, and a person
   loses balance. The head is the anatomy model of atlas-model.js, whose data agri-viewer.js
   loads first. The six-second beats are a storyboard, not a physiological time scale, and no
   scan or survey participant is shown. */
window.buildStrokeModel=function(T,data){
 'use strict';
 const model=window.atlasModel.make(T,data,{muscles:false}),group=new T.Group(),focus=new T.Vector3(),eye=new T.Vector3();
 const {root,marks}=model;
 // The body's left side faces the viewer, with the brain near the middle of the view.
 root.rotation.y=-1.4;root.scale.setScalar(.98);root.position.set(.05,.02,0);group.add(root);root.updateMatrix();
 const step=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
 let side=1,opacity=1;
 model.layers.skin.onBeforeRender=(renderer,scene,camera)=>{root.worldToLocal(eye.copy(camera.position));side=eye.x/eye.length()};
 function tick(seconds,phase=2.5){
  model.pose({time:seconds,skin:1,muscle:1,cap:1,stroke:step(.985,1.3,phase),area:step(1.96,2.4,phase),fade:opacity},side);
  // The label moves from the carotid artery to the clot and then to the area behind it.
  focus.set(...marks[phase<1?'internal':phase<2?'clot':'stroke'].slice(0,3)).applyMatrix4(root.matrix);
 }
 tick(0);
 return {group,tick,focus,fade(value){opacity=value;group.visible=value>0}};
};

// Moves from the head to a possible outward symptom.
window.buildStrokeJourney=function(T,data){
 const group=new T.Group(),flow=window.buildStrokeModel(T,data),body=window.buildBodyMotion(T);
 const focus=new T.Vector3(),anchor=new T.Vector3(),inset=new T.Vector3();
 group.add(flow.group,body.group);
 function smooth(a,b,x){
  const u=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return u*u*(3-2*u);
 }
 // Retain per-material transparencies.
 function fadeable(obj){
  const materials=new Map();
  obj.traverse(o=>{
   if(!o.material)return;
   for(const m of [].concat(o.material))materials.set(m,{alpha:m.opacity,transparent:m.transparent});
  });
  let prev=1;
  return opacity=>{
   obj.visible=opacity>0;
   if(!obj.visible||opacity===prev)return;
   for(const [mat,initial] of materials){
    mat.opacity=initial.alpha*opacity;
    const transparent=initial.transparent||opacity<1;
    if(mat.transparent!==transparent){mat.transparent=transparent;mat.needsUpdate=true}
   }
   prev=opacity;
  };
 }
 const fadeBody=fadeable(body.group);
 function tick(seconds,stage=seconds/6%4){
  const reveal=smooth(2.97,3.17,stage);
  const reset=smooth(3.94,4,stage);
  const p=Math.max(0,Math.min(1,(stage-3.12)/.83));
  flow.fade(reset>0?reset:1-smooth(.46,.94,reveal));
  fadeBody(smooth(.26,.78,reveal)*(1-reset));
  if(reveal>0)body.tick(p);
  if(reveal<1||reset>0)flow.tick(seconds,reset>0?0:Math.min(2.97,stage));
  const mix=reset>0?0:reveal;
  if(mix>0){
   anchor.set(0,.46,0).lerp(body.head,mix);
   // Zoom around the head rather than the body's centre of mass.
   body.group.scale.setScalar(1+2.2*(1-mix)**2);
   body.group.position.copy(anchor).addScaledVector(body.head,-body.group.scale.x);
   flow.group.scale.setScalar(1-.86*mix);
   flow.group.position.copy(anchor);
   flow.group.position.y-=.46*flow.group.scale.x;
  }else{
   flow.group.scale.setScalar(1);
   flow.group.position.set(0,0,0);
  }
  flow.group.updateMatrix();body.group.updateMatrix();
  focus.copy(flow.focus).applyMatrix4(flow.group.matrix);
  if(reveal>0){
   inset.copy(body.focus).applyMatrix4(body.group.matrix);
   focus.lerp(inset,smooth(.42,.85,reveal)*(1-reset));
  }
 }
 tick(0,0);
 return {group,focus,tick};
};
