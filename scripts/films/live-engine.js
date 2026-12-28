/* The scene of a project film, drawn while the visitor looks at it and turned as he likes. It is the stage of the
   film itself: the same models, the same light and the same second. live.js on the page sends the moment and
   the view, and gets a picture back. */
importScripts('engine.js'+self.location.search);
// While the scene is built the page learns how far it is. Nobody knows beforehand how many files a scene needs: each one brings it a part of the rest of the way.
{let far=0;self.told=to=>{if(far>=1)return;far=Math.max(far,to??far+(.74-far)*.09*(far<.74));postMessage({type:'progress',far})}}
let at=t=>t,things=null;
/* On the first screen the scene stands beside the words and runs at its own pace, see opening-plan.js. The page
   always learns where the things are that it puts a name on. */
function begin({name,shape,things:named}){
 if(!shape){things=named||null;return open({name,W:1280,H:800}).then(async info=>{await self.ready?.();return info})}
 importScripts('/scripts/films/opening-plan.js');const {views,pace,sizes,warp,names}=self.openingPlan,[W,H]=sizes[shape];
 orbit.part=[W,H,0,0];things=names[name].map(([thing])=>thing);
 return open({name,W,H,view:views[name][shape]}).then(info=>{at=warp(info.steps,pace[name]);return info});
}
const placeOf=thing=>{const find=self.anchors?.[thing];if(!find)return null;const p=v3();find(p);p.project(camera);return p.z<1?[(p.x+1)/2,(1-p.y)/2]:null};
/* Whoever presses a thing is brought to it, and stays with it while the scene runs on, until the next step of the film.
   A press beside it leads back to the whole scene. here and next are the two ends of the way, null is the whole
   scene. trip counts the ways, so that a late message of the page does not belong to the wrong one. */
const visit=(()=>{
let here=null,next=null,trip=0;
const ray=new T.Raycaster(),seen=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true},wrap=a=>a-2*PI*Math.round(a/(2*PI));
// What cannot be pressed: light, glass, shadows, the blurred pictures behind a scene, and things as large as a room.
const solid=o=>{const m=[].concat(o.material)[0];return !(m.transparent&&(m.opacity<.35||m.blending===T.AdditiveBlending)||m.type==='ShadowMaterial'||curtains.includes(o)||veils.has(o))};
function sizeOf(o){const g=o.isInstancedMesh?(o.boundingSphere||o.computeBoundingSphere(),o):(o.geometry.boundingSphere||o.geometry.computeBoundingSphere(),o.geometry),s=o.getWorldScale(v3());return {r:g.boundingSphere.radius*max(s.x,s.y,s.z),middle:g.boundingSphere.center.clone()}}
const under=(x,y)=>{ray.camera=camera;ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),camera);const list=[];scene.traverseVisible(o=>{if(o.isMesh&&solid(o))list.push(o)});return ray.intersectObjects(list,false)[0]};
// A thing that does something when it is pressed: self.touch(hit) of the film names it. among(list) looks only at some things.
const touch=({x,y})=>{if(!self.touch||shot?.soft)return;const hit=under(x,y);return hit&&self.touch(hit,list=>ray.intersectObjects(list,true)[0])};
function find(x,y){
 const hit=under(x,y);if(!hit)return null;
 const o=hit.object,{r,middle}=sizeOf(o);if(r>2.3)return null;
 // A small thing comes to the middle as a whole, of a large one the place that was pressed.
 const p=r<.3&&!o.isInstancedMesh?middle:o.worldToLocal(hit.point.clone()),lens=(shot.lens||self.film.lens||26)/2*PI/180;
 return {o,p,step:kept.i,far:clamp(1.35*r/Math.tan(lens),.55,max(.6,.62*hit.distance)),point:()=>o.localToWorld(p.clone())};
}
// A thing that has a name can be reached by its name, too.
function named(n){const where=self.anchors?.[things?.[n]];if(!where)return null;const point=()=>{const p=v3();where(p);return p};return {step:kept.i,far:clamp(.45*camera.position.distanceTo(point()),.6,3.2),point}}
function pick({x,y,n,back,now}){
 if(shot?.soft&&!back)return {trip,zoom:true}; // through someone's eyes there is one thing to look at: nearer, and back
 const thing=back?null:n!==undefined?named(n):find(x,y);if(!thing&&!next&&!now)return {trip,none:true};
 here=now?null:next;next=thing;trip++;if(!thing)return {trip,home:true};
 // The visitor goes on seeing the thing from the side from which he pressed it.
 const p=thing.point(),d=camera.position.clone().sub(p),arm=kept.eye.clone().sub(p);
 return {trip,turn:wrap(Math.atan2(d.x,d.z)-Math.atan2(arm.x,arm.z)),tilt:Math.asin(d.y/d.length())-Math.asin(arm.y/arm.length())};
}
return {pick,touch,
 aim:d=>here||next?{a:here,b:next,e:d.trip===trip?d.way:0}:null,
 lost:d=>!!next&&d.trip===trip&&(next.step!==kept.i||!!next.o&&!seen(next.o))};
})();
/* What the visitor tries out: a film that offers something has self.act(key). It gives back from which second of the
   film to which, how many seconds that takes and what to say. self.clock counts from the press. null: the film again.
   second(clock), where there is one, says which second of the film is shown: it can leave out a part. */
const tried=async key=>{const r=await self.act?.(key);kept=null;self.trial=key===null?null:r||self.trial;if(key===null)return;if(!r){postMessage({type:'acted',none:true});return}const {second,...rest}=r;postMessage({type:'acted',key,...rest,from:back(r.from),to:back(r.to??r.from)})};
// On the first screen the scene runs at its own pace: the second of the page for a second of the film.
const back=s=>{if(!self.openingPlan)return s;let a=0,b=60;for(let i=0;i<40;i++){const m=(a+b)/2;if(at(m)<s)a=m;else b=m}return a};
onmessage=async({data:d})=>{
 try{
  if(d.type==='open'){orbit={turn:0,tilt:0,near:1,room:null};await begin(d);self.rests=d.rests?.map(at);self.told=null;postMessage({type:'ready'});return}
  if(d.type==='act'){await tried(d.key);return}
  if(d.type==='pick'){const key=d.back||d.n!==undefined?undefined:visit.touch(d);if(key!==undefined)await tried(key);else postMessage({type:'picked',...visit.pick(d)});return}
  if(canvas.width!==d.W||canvas.height!==d.H){renderer.setSize(d.W,d.H,false);sheetOf.width=d.W;sheetOf.height=d.H}
  // part: how large the whole film would be in this frame, and where its cut-out begins.
  Object.assign(orbit,{turn:d.turn,tilt:d.tilt,near:d.near,aim:visit.aim(d)});if(d.part)orbit.part=[d.part[0]*d.W,d.part[1]*d.H,d.part[2]*d.W,d.part[3]*d.H];
  self.clock=d.clock||0;self.rich=!!d.rich;let now=clamp(self.trial?.second?self.trial.second(self.clock):at(d.t),0,total-.001),rest;
  if(d.still&&!self.trial){const u=clearOf(now);if(u!==now){now=u;rest=back(u)}}frame(now);
  // Seen from the side or from behind, a thing may stand behind others. Then it goes without its name. false: whoever steps out
  // of somebody's view sees that person, and no name or card stands before the face.
  const far=abs(((d.turn+PI)%(2*PI)+2*PI)%(2*PI)-PI),round=far>1.1,aside=!!shot?.soft&&far>.34,lost=visit.lost(d);
  const picture=(direct?canvas:sheetOf).transferToImageBitmap();postMessage({type:'picture',picture,t:d.t,rest,room:orbit.room,lost,places:things?.map(thing=>aside?false:round?null:placeOf(thing))},[picture]);
 }catch(error){postMessage({type:'failed',reason:String(error?.stack||error)})}
};
