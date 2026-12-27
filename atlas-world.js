/* The anatomy figures, drawn in a worker: one worker for each figure. atlas-model.js holds the
   head, chest-model.js the lungs, atlas.js the text, the labels and the way from one view to the
   next. This file keeps the camera and the light, and finds the name under the pointer. */
'use strict';
const revision=new URL(self.location.href).search;
importScripts('world-kit.js'+revision,'anatomy-kit.js'+revision);

let renderer,scene,camera,width=0,height=0,model;
async function open({canvas,anyGPU,level,body}){
 importScripts((body==='chest'?'chest':'atlas')+'-model.js'+revision);
 renderer=makeRenderer(canvas,anyGPU,1);renderer.toneMapping=0;
 scene=new T.Scene();camera=new T.PerspectiveCamera(22,1,.3,60);
 const source=body==='chest'?chestModel:atlasModel;
 model=source.make(T,await source.load({revision,small:level<3}));scene.add(model.root);
 // Soft daylight from the upper left of the picture. It turns with the viewer.
 const {light:q,reach:[,wide]}=model,lamp=([colour,power])=>{const l=new T.DirectionalLight(colour,power);scene.add(l,l.target);return l};
 scene.add(new T.HemisphereLight(q.sky,q.ground,q.power));
 const sun=lamp(q.sun),fill=lamp(q.fill);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(level>2?2048:1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=4;
 Object.assign(sun.shadow.camera,{left:-wide,right:wide,top:wide,bottom:-wide,near:.5,far:14});
 Object.assign(model,{sun,fill});
 await prepare(renderer,scene,camera);
}
const spot=v3(),aim=v3(),out=v3(),right=v3(),up=v3();
/* The name of what lies under a point of the picture: the first surface that a ray meets. */
const start=v3(),ray=v3();
function strike(position,index,gone){
 const [ox,oy,oz]=[start.x,start.y,start.z],[dx,dy,dz]=[ray.x,ray.y,ray.z];let best=1e9,face=-1;
 for(let i=0;i<index.length;i+=3){
  const a=3*index[i],b=3*index[i+1],c=3*index[i+2],ax=position[a],ay=position[a+1],az=position[a+2];
  const ux=position[b]-ax,uy=position[b+1]-ay,uz=position[b+2]-az,vx=position[c]-ax,vy=position[c+1]-ay,vz=position[c+2]-az;
  const px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,det=ux*px+uy*py+uz*pz;
  if(abs(det)<1e-12)continue;
  const sx=ox-ax,sy=oy-ay,sz=oz-az,u=(sx*px+sy*py+sz*pz)/det;
  if(u<0||u>1)continue;
  const qx=sy*uz-sz*uy,qy=sz*ux-sx*uz,qz=sx*uy-sy*ux,v=(dx*qx+dy*qy+dz*qz)/det;
  if(v<0||u+v>1)continue;
  const t=(vx*qx+vy*qy+vz*qz)/det;
  if(t<=0||t>=best||gone?.(ox+t*dx,oy+t*dy,oz+t*dz))continue;
  best=t;face=i;
 }
 return [best,face];
}
function pick(x,y){
 start.copy(camera.position);ray.set(x,y,.5).unproject(camera).sub(start).normalize();
 const near=(p,r)=>{const t=(spot.copy(p).sub(start)).dot(ray);return spot.copy(start).addScaledVector(ray,t).distanceTo(p)<r};
 return model.pick({start,ray,strike,near});
}
// Lights one structure, given by its first and last part.
function light(names){
 const n=names?.map(q=>model.number[q]).filter(q=>q!==undefined)??[],to=model.state.now.value;
 if(n.length&&to.x===min(...n)&&to.y===max(...n)&&!model.dim)return;
 model.state.last.value.copy(to);model.dim=!n.length;
 if(n.length)to.set(min(...n),max(...n),0);else to.z=0;
}
let clock=0;
function draw({time,turn,tilt,far,at,shift,rise,step,names,w,h}){
 const dt=max(0,min(.1,time-clock));clock=time;
 if(!model.dim)model.state.now.value.z+=(1-model.state.now.value.z)*(1-Math.exp(-9*dt));
 model.state.last.value.z*=Math.exp(-7*dt);
 if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false)}
 aim.set(...at);out.set(sin(turn)*cos(tilt),sin(tilt),cos(turn)*cos(tilt));
 camera.position.copy(out).multiplyScalar(far).add(aim);camera.lookAt(aim);camera.aspect=w/h;camera.near=max(.1,far-model.reach[0]);camera.far=far+4;
 camera.setViewOffset(w,h,-shift*w,rise*h,w,h);camera.updateProjectionMatrix();
 right.set(cos(turn),0,-sin(turn));up.crossVectors(out,right);
 const place=(l,a,b,c)=>{l.position.copy(aim).addScaledVector(right,a).addScaledVector(up,b).addScaledVector(out,c);l.target.position.copy(aim);l.target.updateMatrixWorld()};
 place(model.sun,-3.4,4.2,3.6);place(model.fill,4,-.6,3);
 model.pose({...step,time},out.x);
 scene.updateMatrixWorld(true);
 if(!model.shaded){model.shaded=true;renderer.render(scene,camera)}
 renderer.render(scene,camera);
 return names.map(name=>{
  const m=model.marks[name];
  spot.set(m[0],m[1],m[2]).project(camera);return [spot.x,spot.y];
 });
}
onmessage=async({data})=>{
 try{
  if(data.type==='open'){await open(data);postMessage({type:'ready',marks:model.marks})}
  else if(data.type==='light')light(data.names);
  else if(data.type==='pick')postMessage({type:'picked',id:data.id,name:pick(data.x,data.y)});
  else if(data.type==='draw'){
   const marks=draw(data),answer=()=>postMessage({type:'drawn',names:data.names,marks});
   await shown(renderer.getContext(),data.sure);
   if(self.requestAnimationFrame)requestAnimationFrame(answer);else answer();
  }
 }catch(error){postMessage({type:'failed',reason:String(error?.stack||error)})}
};
