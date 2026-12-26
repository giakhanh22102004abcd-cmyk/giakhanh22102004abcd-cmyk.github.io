/* The live 3D scene of the hero, drawn by a dedicated worker with studio light and soft
   shadows. stage.js owns the state (which model, how far a change has gone, the camera
   angle) and sends one message per frame. While one model turns into the next, points
   sampled from both surfaces carry the shape across. */
'use strict';
const revision=new URL(self.location.href).search;
importScripts('world-kit.js'+revision);

/* Splits every triangle in four and lifts the new points onto the curve that the vertex
   normals describe, so the outline of a coarse mesh turns round. */
function smoother(source){
 const p=source.attributes.position,n=source.attributes.normal,index=source.index;
 const xyz=[...p.array],norm=[...n.array],ix=[],middle=new Map();
 const half=(i,j)=>{
  const key=min(i,j)*p.count+max(i,j);
  if(!middle.has(key)){
   const m=[0,1,2].map(k=>(xyz[3*i+k]+xyz[3*j+k])/2),lift=[0,0,0],bent=[0,0,0];
   for(const e of [i,j]){
    let d=0;for(let k=0;k<3;k++)d+=(m[k]-xyz[3*e+k])*norm[3*e+k];
    for(let k=0;k<3;k++){lift[k]-=.5*d*norm[3*e+k];bent[k]+=norm[3*e+k]}
   }
   const l=Math.hypot(...bent)||1;middle.set(key,xyz.length/3);
   for(let k=0;k<3;k++){xyz.push(m[k]+.75*lift[k]);norm.push(bent[k]/l)}
  }
  return middle.get(key);
 };
 for(let i=0;i<index.count;i+=3){
  const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2),d=half(a,b),e=half(b,c),f=half(c,a);
  ix.push(a,d,f,d,b,e,f,e,c,d,e,f);
 }
 const g=new T.PlaneGeometry();g.deleteAttribute('uv');
 g.setAttribute('position',new Attribute(new Float32Array(xyz),3));g.setAttribute('normal',new Attribute(new Float32Array(norm),3));
 g.setIndex(ix);return g;
}

/* Every builder returns: root, frame (scale and centre that fit the model to the view),
   play(seconds) for the idle motion and mark(), the landmark under the label. */
let orchard;
const durian=async()=>orchard??=await durianModel();
/* The two biomedical figures: a head whose brain lacks blood, a chest whose lungs lack air. */
let phone=false;
async function anatomy({source,options={},turn,step,spot,centre,size,light,floor}){
 const m=source.make(T,await source.load({revision,small:phone,...options}),options),root=new T.Group();
 root.add(m.root);m.root.rotation.y=-turn;
 return {root,twice:true,centre,size,light,
  play(t,yaw=0){m.pose({...step,time:t},sin(turn-yaw))},
  mark:out=>m.root.localToWorld(out.set(...m.marks[spot].slice(0,3))),
  gone:(o,p)=>{m.root.worldToLocal(p);return p.y<floor||m.gone(o,p.x,p.y,p.z)}};
}
const builders={
 async tree(){
  const m=await durian(),[grove,...finder]=m.group.children,[leaf,canopy]=grove.children;
  self.singleLeaf??=leaf.clone();
  finder.forEach(o=>{o.visible=false});
  leaf.children.forEach((o,i)=>{o.visible=i===0||i===2||i===3});
  addFruit(canopy);
  const ground=meadow(1.22,{blades:1900,height:.15,bright:.74});ground.position.set(-.16,-2.12,-.2);grove.add(ground);
  const stem=PETIOLE.clone().multiplyScalar(leaf.scale.x).applyQuaternion(leaf.quaternion).add(leaf.position);
  const spot=onLeaf(leaf,.73,.585).add(onLeaf(leaf,.27,.6)).multiplyScalar(.5),turn=leaf.rotation.z,at=v3(),SIZE=.235;
  return {root:m.group,centre:[-.02,-.52,0],size:.505,light:{sun:4.1,sky:2.3,fill:2.9,rim:3},
   play(t,yaw=0){
    m.tick(t,-t*.3);
    grove.position.set(0,0,0);grove.rotation.set(0,-.15,0);grove.scale.setScalar(1);
    // While the tree sways, the leaf with the brown spots keeps its face to the viewer.
    leaf.scale.setScalar(SIZE);leaf.rotation.set(.1+.05*sin(t*.9),.42+.05*sin(t*.7)-.9*max(-.8,min(.8,yaw)),turn+.03*sin(t*1.1));
    leaf.position.copy(stem).sub(at.copy(PETIOLE).multiplyScalar(SIZE).applyQuaternion(leaf.quaternion));
   },
   mark:out=>leaf.localToWorld(out.copy(spot))};
 },
 async leaf(){
  await shape('tree');
  const root=new T.Group(),leaf=self.singleLeaf;
  root.add(leaf);leaf.children.forEach((o,i)=>{o.visible=i!==1&&i!==11});
  leaf.position.set(0,0,0);leaf.scale.setScalar(1);
  const spot=onLeaf(leaf,.73,.585);
  return {root,centre:[-.08,.09,.05],size:.615,light:{sun:3.2,sky:1.45,fill:1.2,rim:2.2},
   play(t){leaf.rotation.set(-.12+.05*sin(t*.8),.05*sin(t*.63),-.95+.02*sin(t*.9))},
   mark:out=>leaf.localToWorld(out.copy(spot))};
 },
 async hive(){
  const m=self.buildHiveModel(T),box=m.group.children[0],parts=[...box.children];
  const root=new T.Group();root.add(box);
  m.group.children.slice(1).forEach(o=>{o.visible=false});
  parts[22].visible=false;
  const ground=meadow(1.22,{blades:1800,height:.17});ground.position.set(.02,-1.30,.06);box.add(ground);
  // Bees fly loops round the box. The flat landing shadows of the original scene stay hidden.
  const bee=parts[25];parts[26].visible=parts[27].visible=false;
  parts.slice(28).forEach(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&abs(o.position.y+.68)<.02)o.scale.setScalar(0)});
  const swarm=Array.from({length:7},(_,i)=>{const b=i?bee.clone():bee;if(i)box.add(b);return {b,wings:b.children.slice(0,2),k:i}});
  let recorder,last=-1;
  box.traverse(o=>{if(o.geometry?.parameters?.width===1.302)recorder=o}); // the screen of the recorder
  return {root,centre:[0,-.4,.05],size:.62,light:{sun:3.1,sky:1.3,fill:1.2,rim:1.9},
   play(t){
    // The recorder redraws its waveform 15 times a second.
    if(abs(t-last)>.066){last=t;m.tick(t,.33+.2*sin(t*.55))}
    box.visible=true;box.position.set(0,0,0);box.rotation.set(0,0,0);box.scale.setScalar(1);
    for(const {b,wings,k} of swarm){
     const s=k%2?1:-1,q=t*(.42+.07*k)*s+k*2.4,r=1.18+.13*(k%3);
     b.visible=true;
     b.position.set(r*cos(q),.05+.24*(k%4)-.02*k+.09*sin(q*2.6+k),r*sin(q)*.96);
     b.rotation.set(.14*sin(t*2+k),Math.atan2(cos(q)*s,sin(q)*s),.09*sin(t*3+k),'YXZ');
     b.scale.setScalar(.115);
     wings.forEach((w,j)=>{w.rotation.x=(j?1:-1)*(.55+.8*sin(t*62+k));w.rotation.z=.05+.2*cos(t*62+k)});
    }
   },
   mark:out=>recorder.getWorldPosition(out)};
 },
 head:()=>anatomy({source:self.atlasModel,options:{muscles:false},turn:1.4,step:{skin:1,muscle:1,cap:1,stroke:1},spot:'clot',centre:[0,.03,0],size:.6,floor:-1.55,
  light:{sun:1.35,sky:1.95,fill:.3,rim:.5,above:0xffffff,below:0xcdb9a6}}),
 airway:()=>anatomy({source:self.chestModel,turn:.26,step:{open:1,calm:1,air:1},spot:'thing',centre:[0,-1.60,0],size:.355,floor:-4.1,
  light:{sun:1.6,sky:1.7,fill:.45,rim:.4,above:0xe6f6ff,below:0x24414f}})
};
const files={tree:['durian-model'],leaf:['durian-model'],hive:['hive-model'],head:['anatomy-kit','atlas-model'],airway:['anatomy-kit','chest-model']};
const fetched=new Set(),ready={},waiting={};
function shape(name){
 return waiting[name]??=(async()=>{
  for(const file of files[name])if(!fetched.has(file)){fetched.add(file);importScripts(file+'.js'+revision)}
  const made=await builders[name](),pivot=new T.Group(),holder=new T.Group();
  holder.add(made.root);pivot.add(holder);
  holder.scale.setScalar(made.size);
  holder.position.set(...made.centre).multiplyScalar(-made.size);
  soften(made.root);
  made.play(0);pivot.updateMatrixWorld(true);
  ready[name]={...made,pivot,points:sample(pivot,made.gone)};
  return ready[name];
 })();
}

/* Points spread evenly over the surfaces, with the colour of the material under them. */
const COUNT=22000;
function sample(pivot,gone){
 const shades=new Map(),parts=[];let area=0;
 const texels=map=>{
  if(!map?.image?.getContext)return null;
  if(!shades.has(map)){const {width,height}=map.image;try{shades.set(map,{width,height,data:map.image.getContext('2d').getImageData(0,0,width,height).data})}catch{shades.set(map,null)}}
  return shades.get(map);
 };
 pivot.traverse(o=>{
  if(!o.isMesh)return;
  for(let q=o;q&&q!==pivot;q=q.parent)if(!q.visible)return;
  const g=o.geometry,p=g.attributes.position,ix=g.index,world=[],a=v3(),b=v3(),c=v3();
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);world.push(a.x,a.y,a.z)}
  // A box can carry a material for each side.
  const sides=Array.isArray(o.material)?g.groups.map(r=>[o.material[r.materialIndex],r.start/3,r.count/3]):[[o.material,0,(ix?ix.count:p.count)/3]];
  for(const [m,first,count] of sides){
   // Shadows and light patterns are see-through pictures laid over the model. They have no body.
   if(!m?.color||m.transparent&&(m.isMeshBasicMaterial||m.opacity<.2))continue;
   const sums=new Float32Array(count);let own=0;
   for(let i=0;i<count;i++){
    const [i0,i1,i2]=[0,1,2].map(k=>{const at=3*(first+i)+k;return 3*(ix?ix.getX(at):at)});
    a.set(world[i0],world[i0+1],world[i0+2]);b.set(world[i1]-a.x,world[i1+1]-a.y,world[i1+2]-a.z);c.set(world[i2]-a.x,world[i2+1]-a.y,world[i2+2]-a.z);
    const size=b.cross(c).length()/2;
    // What has been cut away carries no points.
    if(!gone?.(o,a.set(world[i0]+world[i1]+world[i2],world[i0+1]+world[i1+1]+world[i2+1],world[i0+2]+world[i1+2]+world[i2+2]).multiplyScalar(1/3)))own+=size;
    sums[i]=own;
   }
   if(own>0){parts.push({o,g,m,first,world,sums,own,from:area});area+=own}
  }
 });
 const data=new Float32Array(COUNT*6),tone=new T.Color();
 let part=0;
 for(let n=0;n<COUNT;n++){
  const goal=(n+random())/COUNT*area;
  while(part<parts.length-1&&goal>parts[part].from+parts[part].own)part++;
  const {o,g,m,first,world,sums,from}=parts[part],left=goal-from;
  let lo=0,hi=sums.length-1;
  while(lo<hi){const mid=(lo+hi)>>1;if(sums[mid]<left)lo=mid+1;else hi=mid}
  const id=[0,1,2].map(k=>{const at=3*(first+lo)+k;return g.index?g.index.getX(at):at}),s=sqrt(random()),t=random(),w=[1-s,s*(1-t),s*t];
  for(let k=0;k<3;k++)data[6*n+k]=id.reduce((sum,i,j)=>sum+w[j]*world[3*i+k],0);
  tone.copy(m.color);
  if(m.vertexColors&&g.attributes.color){const c=g.attributes.color;tone.r*=id.reduce((sum,i,j)=>sum+w[j]*c.getX(i),0);tone.g*=id.reduce((sum,i,j)=>sum+w[j]*c.getY(i),0);tone.b*=id.reduce((sum,i,j)=>sum+w[j]*c.getZ(i),0)}
  const map=texels(m.map),uv=g.attributes.uv;
  if(map&&uv){
   const x=id.reduce((sum,i,j)=>sum+w[j]*uv.getX(i),0),y=id.reduce((sum,i,j)=>sum+w[j]*uv.getY(i),0);
   const k=4*(min(map.height-1,floor((1-(y-floor(y)))*map.height))*map.width+min(map.width-1,floor((x-floor(x))*map.width)));
   tone.r*=(map.data[k]/255)**2.2;tone.g*=(map.data[k+1]/255)**2.2;tone.b*=(map.data[k+2]/255)**2.2;
  }
  data.set([sqrt(tone.r),sqrt(tone.g),sqrt(tone.b)],6*n+3);
 }
 // Shuffle, so that a point on one model flies to an unrelated place on the next.
 for(let n=COUNT-1;n>0;n--){const k=floor(random()*(n+1));for(let q=0;q<6;q++){const x=data[6*n+q];data[6*n+q]=data[6*k+q];data[6*k+q]=x}}
 return data;
}

let renderer,gl,scene,camera,lights,sparks,veil,vaos={},width=0,height=0;
const dotVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 a;layout(location=1) in vec3 ca;layout(location=2) in vec3 b;layout(location=3) in vec3 cb;
uniform mat4 turn,lens;uniform float morph,size,fade;out vec4 tint;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){
 float id=float(gl_VertexID),t=clamp(morph*1.6-.45*hash(id*.37)-.15*(a.y*.5+.5),0.,1.);
 t=t*t*t*(t*(t*6.-15.)+10.);
 float mid=sin(3.14159265*t),w=mid*(1.1+1.5*hash(id*1.31)),c=cos(w),s=sin(w);
 vec3 p=mix(a,b,t);
 p.xz=mat2(c,s,-s,c)*p.xz;p*=1.+mid*(.1+.5*hash(id*2.17));p.y+=mid*.22*(hash(id*4.7)-.35);
 vec4 q=lens*turn*vec4(p,1.);
 q.z-=.0015*q.w;gl_Position=q;
 gl_PointSize=max(1.,size*(.7+.8*hash(id*5.1))*(1.+.35*mid)/q.w);
 tint=vec4(mix(ca,cb,t)*(1.+.12*mid)+mid*vec3(.0,.07,.07),fade);
}`;
const dotFragment=`#version 300 es
precision mediump float;in vec4 tint;out vec4 colour;
void main(){
 vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;
 float a=tint.a*(1.-smoothstep(.35,1.,r));colour=vec4(tint.rgb*a,a*.82);
}`;
// Wipes the finished picture away in small grains. It scales the colour and alpha already there.
const veilVertex=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;
const veilFragment=`#version 300 es
precision highp float;uniform vec2 area;uniform float cut;out vec4 keep;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 p=gl_FragCoord.xy/area.y;float n=.5*grain(p*26.)+.3*grain(p*70.)+.2*(1.-p.y);
 keep=vec4(smoothstep(cut*1.25-.12,cut*1.25,n+.02));
}`;
function program(vertex,fragment,names){
 const p=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(p,s);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 return {p,at:Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]))};
}
function open({canvas,anyGPU,shadow}){
 phone=shadow<2048;
 renderer=makeRenderer(canvas,anyGPU,1.12);gl=renderer.getContext();
 scene=new T.Scene();camera=new T.PerspectiveCamera(30,1,.5,12);camera.position.z=4.4;
 scene.environment=studio(renderer);
 const lamp=(color,x,y,z)=>{const l=new T.DirectionalLight(color,1);l.position.set(x,y,z);scene.add(l);return l};
 const sun=lamp(0xffe7c4,-2.6,3.6,3.4),sky=new T.HemisphereLight(0xcfe7ff,0x3a4a2e,1);scene.add(sky);
 lights={sun,sky,fill:lamp(0xd9ecff,3.2,1.2,3.4),rim:lamp(0x8fceff,3.4,2.2,-3.2)};
 sun.castShadow=true;sun.shadow.mapSize.set(shadow,shadow);
 Object.assign(sun.shadow.camera,{left:-1.25,right:1.25,top:1.25,bottom:-1.25,near:2,far:9});
 sun.shadow.bias=-.0004;sun.shadow.normalBias=.008;sun.shadow.radius=3;
 sparks=program(dotVertex,dotFragment,['turn','lens','morph','size','fade']);
 veil=program(veilVertex,veilFragment,['area','cut']);
}
function buffer(name){
 const own=ready[name];
 if(!own.buffer){own.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,own.buffer);gl.bufferData(gl.ARRAY_BUFFER,own.points,gl.STATIC_DRAW);own.points=null}
 return own.buffer;
}
function link(from,to){
 const key=from+' '+to;
 if(!vaos[key]){
  const vao=vaos[key]=gl.createVertexArray();gl.bindVertexArray(vao);
  [from,to].forEach((name,i)=>{
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer(name));
   for(const k of [0,1]){gl.enableVertexAttribArray(2*i+k);gl.vertexAttribPointer(2*i+k,3,gl.FLOAT,false,24,12*k)}
  });
 }
 gl.bindVertexArray(vaos[key]);
}
const spot=v3();
/* One frame. morph runs from 0 (all of `from`) to 1 (all of `to`). */
function draw({from,to,morph,time,yaw,pitch,w,h}){
 if(!ready[from]||!ready[to])return null;
 if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false)}
 const aspect=w/h,focal=4.05*min(1,aspect);
 camera.fov=2*Math.atan(1/focal)*180/PI;camera.aspect=aspect;camera.updateProjectionMatrix();
 const flying=morph<1,name=morph<.5?from:to,cut=!flying?0:morph<.5?min(1,morph/.34):min(1,(1-morph)/.3);
 const own=ready[name];
 for(const child of [...scene.children])if(child.isGroup&&child!==own.pivot)scene.remove(child);
 if(own.pivot.parent!==scene)scene.add(own.pivot);
 own.pivot.rotation.set(pitch,yaw,0);
 for(const key in lights)lights[key].intensity=own.light[key];
 lights.sky.color.setHex(own.light.above??0xcfe7ff);lights.sky.groundColor.setHex(own.light.below??0x3a4a2e);
 own.pivot.visible=cut<1;
 if(cut<1)own.play(time,yaw);
 scene.updateMatrixWorld(true);
 if(own.twice){own.twice=false;renderer.render(scene,camera)} // see shadowOf in anatomy-kit.js
 renderer.render(scene,camera);
 if(flying){
  gl.enable(gl.BLEND);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.colorMask(true,true,true,true);
  if(cut>0&&cut<1){
   gl.useProgram(veil.p);gl.bindVertexArray(vaos.none??=gl.createVertexArray());
   gl.disable(gl.DEPTH_TEST);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ZERO,gl.SRC_ALPHA);
   gl.uniform2f(veil.at.area,w,h);gl.uniform1f(veil.at.cut,cut);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  gl.useProgram(sparks.p);link(from,to);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.uniformMatrix4fv(sparks.at.turn,false,own.pivot.matrixWorld.elements.map((x,i)=>x));
  const eye=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
  gl.uniformMatrix4fv(sparks.at.lens,false,eye.elements);
  gl.uniform1f(sparks.at.morph,max(0,min(1,(morph-.06)/.84)));
  gl.uniform1f(sparks.at.size,.029*h);
  gl.uniform1f(sparks.at.fade,min(1,morph/.1)*min(1,(1-morph)/.16));
  gl.drawArrays(gl.POINTS,0,COUNT);
  gl.bindVertexArray(null);gl.depthMask(true);
  renderer.resetState();
 }
 own.mark(spot).project(camera);
 return [spot.x,spot.y];
}
onmessage=async({data})=>{
 try{
  if(data.type==='open'){open(data);await shape(data.name);postMessage({type:'ready',name:data.name})}
  else if(data.type==='load'){await shape(data.name);postMessage({type:'ready',name:data.name})}
  else if(data.type==='draw'){
   const began=performance.now(),mark=draw(data);
   const answer=()=>postMessage({type:'drawn',mark,cost:performance.now()-began});
   if(self.requestAnimationFrame)requestAnimationFrame(answer);else answer();
  }
 }catch(error){postMessage({type:'failed',name:data.type==='load'?data.name:'',reason:String(error?.stack||error)})}
};
