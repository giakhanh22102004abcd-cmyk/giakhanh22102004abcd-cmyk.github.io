/* What the anatomy models share: reading the packed meshes, one material for all tissue, tubes for
   blood and air, and the parts of the throat. atlas-model.js builds the head on it, chest-model.js
   the lungs. Tubes and throat follow landmarks of the BodyParts3D body, which lacks them.
   One unit is 10 cm: x to the body's left, y up, z to the front. */
(()=>{
'use strict';
const {sin,cos,min,max,PI}=Math;

/* The packed meshes: points on a grid, each stored as a step from a guess. */
async function unpack(file){
 const answer=await fetch(file);
 if(!answer.ok)throw Error(file);
 const data=new Uint8Array(await new Response(answer.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
 const length=new DataView(data.buffer).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(data.subarray(4,4+length)));
 let at=4+length;
 const V=head.parts.reduce((n,p)=>n+p[3],0),F=head.parts.reduce((n,p)=>n+p[4],0);
 const wide=n=>{const low=data.subarray(at,at+n),high=data.subarray(at+n,at+2*n);at+=2*n;return i=>low[i]|high[i]<<8};
 const face=wide(3*F),step=[wide(V),wide(V),wide(V)],shade=data.subarray(at,at+V),flag=data.subarray(at+V,at+2*V);
 const signed=n=>n&1?-(n+1)/2:n/2,unit=head.size/((1<<head.bits)-1),parts={};
 let v=0,f=0,light=0;
 for(const [name,kind,,points,triangles] of head.parts){
  const grid=new Int32Array(3*points),index=new Uint32Array(3*triangles),position=new Float32Array(3*points),depth=new Float32Array(points),painted=new Float32Array(points);
  const across=new Map();let next=0,last=-1;
  const guess=(i,j,k,o)=>o>=0?grid[3*i+k]+grid[3*j+k]-grid[3*o+k]:i<0?0:grid[3*i+k];
  for(let t=0;t<triangles;t++){
   const c=[0,0,0];
   for(let n=0;n<3;n++){
    const i=c[n]=next-face(3*(f+t)+n);
    if(i!==next)continue;
    const o=n===2?across.get(c[1]*1048576+c[0])??-1:-1;
    for(let k=0;k<3;k++)grid[3*i+k]=signed(step[k](v+i))+(o>=0?guess(c[0],c[1],k,o):guess(n?c[n-1]:last,0,k,-1));
    last=i;next++;
   }
   index.set(c,3*t);
   across.set(c[0]*1048576+c[1],c[2]);across.set(c[1]*1048576+c[2],c[0]);across.set(c[2]*1048576+c[0],c[1]);
  }
  for(let i=0;i<points;i++){
   for(let k=0;k<3;k++)position[3*i+k]=head.lo[k]+grid[3*i+k]*unit;
   light=light+signed(shade[v+i])&127;depth[i]=light/127;painted[i]=flag[v+i];
  }
  parts[name]={kind,position,index,depth,painted};
  v+=points;f+=triangles;
 }
 return {...head,parts};
}
async function plate(file,size){
 const [w,h=w]=[size].flat();
 return createImageBitmap(await (await fetch(file)).blob(),size?{resizeWidth:w,resizeHeight:h,resizeQuality:'high'}:{});
}
const drawn=T=>image=>{const map=new T.CanvasTexture(image);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map};

/* id: keeps the shaders of two models apart. values: the numbers that steer a model, each of them
   a uniform. glsl: functions of its own, with edge(), which fades the figure out at its border. */
function kit(T,{id,values,glsl}){
 const v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Attribute=new T.PlaneGeometry().attributes.position.constructor;
 function surface(columns,index){
  const g=new T.PlaneGeometry();g.deleteAttribute('uv');g.deleteAttribute('normal');
  for(const [name,list] of Object.entries(columns))g.setAttribute(name,new Attribute(list instanceof Float32Array?list:new Float32Array(list),name==='position'||name==='color'?3:1));
  g.setIndex([...index]);g.computeVertexNormals();
  return g;
 }
 const COLOURS={skin:0xdcab8d,eye:0xf3efe8,muscle:0xb24a38,tendon:0xeadbc6,lip:0xc06a60,cartilage:0xc9dde4,bone:0xecdcb8,tooth:0xf7f2e4,gullet:0xc98774,brain:0xdca898,cerebellum:0xc98f7c,stem:0xe6cfb0,lung:0xd98d84,heart:0x9c3a30,artery:0xb02c22,vein:0x466a9c,spine:0xc8b994,disc:0xb9c4c4,bronchi:0xffffff};
 const tone=new T.Color();
 /* Several parts become one mesh. Where the painted plate does not reach, a point carries the
    colour of its tissue and its own shade. */
 function join(parts,names,number){
  let points=0,corners=0;
  for(const n of names){points+=parts[n].depth.length;corners+=parts[n].index.length}
  const xyz=new Float32Array(3*points),rgb=new Float32Array(3*points),ink=new Float32Array(points),part=new Float32Array(points),index=new Uint32Array(corners);
  let v=0,c=0;
  for(const n of names){
   const p=parts[n],skin=p.kind==='skin';
   tone.setHex(COLOURS[p.kind]);
   xyz.set(p.position,3*v);part.fill(number[n],v,v+p.depth.length);
   for(let i=0;i<p.depth.length;i++){
    const lit=skin?.62+.38*p.depth[i]:.30+.78*p.depth[i],warm=1-lit,q=tone;
    rgb[3*(v+i)]=q.r*lit*(1+.10*warm);rgb[3*(v+i)+1]=q.g*lit*(1-.16*warm);rgb[3*(v+i)+2]=q.b*lit*(1-.20*warm);
    ink[v+i]=p.painted[i]; // on the skin this marks the lips
   }
   for(let i=0;i<p.index.length;i++)index[c+i]=p.index[i]+v;
   v+=p.depth.length;c+=p.index.length;
  }
  return surface({position:xyz,color:rgb,ink,part},index);
 }

 const state={now:v3(-9,-9,0),last:v3(-9,-9,0)}; // the named structure and the one before it: first part, last part, strength
 for(const k in state)state[k]={value:state[k]};
 for(const k in values)state[k]={value:values[k]};
 const uniforms=()=>Object.fromEntries(Object.entries(state).map(([k,v])=>['g'+k[0].toUpperCase()+k.slice(1),v]));
 const NUMBERS=`uniform float ${Object.keys(values).map(k=>'g'+k[0].toUpperCase()+k.slice(1))};\n`;
 const SHARED=`${NUMBERS}uniform vec3 gNow,gLast;
varying vec3 vP;varying float vInk,vPart;
float chosen(vec3 q){return q.z*step(q.x-.5,vPart)*step(vPart,q.y+.5);}
vec3 shine(vec3 c){return mix(c,vec3(1.,.74,.20)*(.42+1.25*dot(c,vec3(.3,.6,.1))),.72*min(1.,chosen(gNow)+chosen(gLast)));}
// Like smoothstep, but the edges may also run downwards, which GLSL leaves undefined.
float ramp(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
${glsl}`;
 /* One material for every layer. gone: a GLSL test for the pieces that are taken away.
    inside: the colour of a cut. move: how the points of a living part shift.
    finish: the last word on the colour. */
 function tissue({map,place='',gone='false',inside=0xc98d6d,look='',move='',finish='',rough=.9,fade=true,glass=false,flat=true}){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:rough,side:T.DoubleSide,transparent:glass});
  const cut=new T.Color(inside).convertLinearToSRGB(); // written after the output stage
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms(),{plateMap:{value:map||null},cutColour:{value:cut}});
   shader.vertexShader='attribute float ink,part;varying vec3 vP;varying float vInk,vPart;\n'+(move?NUMBERS:'')+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vInk=ink;vPart=part;'+move);
   shader.fragmentShader=(map?'uniform sampler2D plateMap;\n':'')+'uniform vec3 cutColour;\n'+SHARED+place+'\n'+shader.fragmentShader
    .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nif(${gone})discard;`)
    .replace('#include <color_fragment>',`#include <color_fragment>\n${map?'diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(plateMap,place(vP)).rgb,ramp(.3,.7,vInk));':''}\n${look}\ndiffuseColor.rgb=shine(diffuseColor.rgb);`)
    .replace('#include <dithering_fragment>',`#include <dithering_fragment>
${flat?'if(!gl_FrontFacing)gl_FragColor.rgb=cutColour;':''}${finish}
${fade?'float rest=edge(vP)*gFade;if(rest<.01)discard;gl_FragColor*=rest;':''}`);
  };
  m.customProgramCacheKey=()=>[id,place.length,gone,look,move,finish,!!map,fade,flat,glass].join('|');
  m.userData.gone=gone;
  return m;
 }

 // A piece that is taken away casts no shadow either. Each mesh gets its material for this while
 // the first shadow is drawn, so the first picture of a scene has to be drawn twice.
 function shadowOf(mesh,gone){
  mesh.onBeforeShadow=(r,o,c,s,g,depth)=>{
   if(mesh.customDepthMaterial)return;
   const m=depth.clone();
   m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms());
    shader.vertexShader='varying vec3 vP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
    shader.fragmentShader=SHARED.replace(/varying float[^;]*;/,'const float vPart=0.;')+'\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nif(${gone})discard;`);
   };
   m.customProgramCacheKey=()=>id+'shadow|'+gone;
   mesh.customDepthMaterial=m;
  };
 }

 /* Tubes for the vessels. along: the way from the heart, for the pulse. */
 function tubes(list,paths,number,sides=9){
  const xyz=[],rgb=[],ink=[],way=[],part=[],ix=[];
  for(const [name,colour,late=0] of list){
   const {p,r}=paths[name],line=new T.CatmullRomCurve3(p.map(q=>v3(...q))),n=max(6,p.length*3),frames=line.computeFrenetFrames(n,false),c=tone.setHex(colour).clone();
   for(let i=0;i<=n;i++){
    const t=i/n,q=line.getPoint(t),radius=r[0]+(r[1]-r[0])*t;
    for(let j=0;j<sides;j++){
     const a=j/sides*2*PI,k=xyz.length/3,w=frames.normals[min(i,n)].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[min(i,n)],sin(a));
     xyz.push(q.x+w.x*radius,q.y+w.y*radius,q.z+w.z*radius);rgb.push(c.r,c.g,c.b);ink.push(0);way.push(t+late);
     if(i){const e=(j===sides-1?1-sides:1);ix.push(k-sides,k-sides+e,k+e,k-sides,k+e,k)}
    }
   }
   // Round ends
   for(const [end,at] of [[0,xyz.length/3-(n+1)*sides],[n,xyz.length/3-sides]]){
    const q=line.getPoint(end/n),k=xyz.length/3;xyz.push(q.x,q.y,q.z);rgb.push(c.r*.55,c.g*.45,c.b*.45);ink.push(0);way.push((end?1:0)+late);
    for(let j=0;j<sides;j++)ix.push(...(end?[k,at+j,at+(j+1)%sides]:[k,at+(j+1)%sides,at+j]));
   }
   while(part.length<way.length)part.push(number[name]);
  }
  return surface({position:xyz,color:rgb,ink,way,part},ix);
 }
 /* The inside of the airway: the middle line from the nostril to the windpipe, with half the
    depth and half the width at every point. The narrowest place is the glottis. */
 const AIRWAY=[[-190.5,1487.5,4.2,8],[-186.5,1494,6.6,9],[-179,1502.5,10.5,9],[-168,1509,15,9],[-154,1512,17.6,9],[-140,1511,16.6,10],[-127,1506,12.2,12],[-116,1499.5,9.6,13],[-109.6,1488,7.4,13],[-108,1474,6.5,13],[-108.5,1461,6.8,13.5],[-110,1450,7.2,13],[-113,1441,7.8,10],[-114.5,1431,8,8],[-114,1421,8,4.4],[-113,1415,7.8,3.2],[-111,1408,7.2,6],[-109,1401,7,7.6],[-108.2,1394,7,7.8],[-104.9,1380,7,7.8],[-100.6,1360,7,7.8],[-95.2,1340,7,7.8],[-89.3,1320,7,7.8]].map(([y,z,a,b])=>[-(y+90)/100,(z-1500)/100,a/100,b/100]);
 function airway(number){
  const line=new T.CatmullRomCurve3(AIRWAY.map(([z,y])=>v3(-.005,y,z))),size=new T.CatmullRomCurve3(AIRWAY.map(([,,a,b])=>v3(a,b,0)));
  const xyz=[],rgb=[],ink=[],way=[],ix=[],n=120,sides=20;
  for(let i=0;i<=n;i++){
   const t=i/n,q=line.getPoint(t),d=line.getTangent(t),s=size.getPoint(t),e=v3(0,-d.z,d.y);
   for(let j=0;j<sides;j++){
    const a=j/sides*2*PI,k=xyz.length/3;
    xyz.push(q.x+s.y*cos(a),q.y+e.y*s.x*sin(a),q.z+e.z*s.x*sin(a));rgb.push(1,1,1);ink.push(0);way.push(t);
    if(i){const f=(j===sides-1?1-sides:1);ix.push(k-sides,k,k+f,k-sides,k+f,k-sides+f)}
   }
  }
  // The nose, the throat, the larynx and the windpipe can be named one by one.
  const part=way.map(t=>number[t<.335?'nasalair':t<.53?'pharynx':t<.81?'larynxair':'tracheaair']);
  return surface({position:xyz,color:rgb,ink,way,part},ix);
 }
 /* The soft parts of the throat, which the data set lacks: tongue, soft palate, epiglottis and
    vocal folds. A middle line with half the thickness and half the width at every point. */
 const THROAT={
  tongue:[0xc4706a,[[-173.5,1471,2.5,5],[-166,1472.5,6.5,10],[-153,1473,10,14.5],[-139,1472.5,12,16.5],[-128,1467.5,11.5,16.5],[-123.6,1457,8.4,14],[-124.6,1448,5.4,10.5],[-126.4,1441.5,2.8,6.5],[-127.6,1438.6,.8,2.4]]],
  palate:[0xd08a80,[[-130,1489.5,1.8,13],[-122.5,1487.5,2.2,12.5],[-116.5,1481,2.3,9],[-114.6,1474.5,2,4],[-114.4,1469.5,1.4,1.8]]],
  fold:[0xf0e2c4,[[-124.6,1415.4,.3,.3],[-123.6,1415.4,1.1,.8],[-116,1415.6,1.25,1.1],[-108.8,1416,1.1,1.2],[-107.8,1416,.3,.4]]],
 epiglottis:[0xe6cf9c,[[-125.8,1423,.9,2.2],[-124.4,1430,1.1,4.6],[-122.4,1438,1.1,8.2],[-119.6,1445.6,1.1,10],[-115.9,1451.6,1,7.6],[-113.6,1453.8,.7,3.4]]]
 };
 function throat(inner,number){
  const xyz=[],rgb=[],ink=[],part=[],ix=[],sides=18,named=name=>{while(part.length<ink.length)part.push(number[name])};
  const loft=(colour,rows,bend=0,aside=()=>0)=>{
   const at=rows.map(([y,z,a,b])=>[-(y+90)/100,(z-1500)/100,a/100,b/100]),line=new T.CatmullRomCurve3(at.map(([z,y])=>v3(-.005,y,z))),size=new T.CatmullRomCurve3(at.map(([,,a,b])=>v3(a,b,0))),n=26,c=tone.setHex(colour).clone(),first=xyz.length/3;
   for(let i=0;i<=n;i++){
    const t=i/n,q=line.getPoint(t),d=line.getTangent(t),s=size.getPoint(t);
    for(let j=0;j<sides;j++){
     const a=j/sides*2*PI,k=xyz.length/3,side=cos(a),lift=s.x*sin(a)-bend*side*side*s.y;
     xyz.push(q.x+aside(t)+s.y*side,q.y-d.z*lift,q.z+d.y*lift);rgb.push(c.r,c.g,c.b);ink.push(0);
     if(i){const f=(j===sides-1?1-sides:1);ix.push(k-sides,k,k+f,k-sides,k+f,k-sides+f)}
    }
   }
   for(const e of [first,xyz.length/3-sides]){const k=xyz.length/3;let m=v3();for(let j=0;j<sides;j++)m.add(v3(xyz[3*(e+j)],xyz[3*(e+j)+1],xyz[3*(e+j)+2]));m.multiplyScalar(1/sides);xyz.push(m.x,m.y,m.z);rgb.push(c.r,c.g,c.b);ink.push(0);for(let j=0;j<sides;j++)ix.push(...(e===first?[k,e+j,e+(j+1)%sides]:[k,e+(j+1)%sides,e+j]))}
  };
  if(!inner){loft(...THROAT.tongue);named('tongue');loft(...THROAT.palate);named('softpalate')}
  else{loft(...THROAT.epiglottis,.3);named('epiglottis')}
  // The vocal folds meet in front and part towards the back.
  if(inner)for(const s of [-1,1])loft(...THROAT.fold,0,t=>s*(.007+.026*t));
  named('vocal');
  return surface({position:xyz,color:rgb,ink,part},ix);
 }
 // Blood and air move along their tubes. ghost: seen through whatever lies in front.
 function flow({look,ghost=0,gone='false',move=''}){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,transparent:ghost>0,opacity:ghost||1,depthTest:!ghost,depthWrite:!ghost,side:T.FrontSide??0});
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms());
   shader.vertexShader='attribute float ink,way,part;varying vec3 vP;varying float vInk,vWay,vPart;\n'+(move?NUMBERS:'')+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vInk=ink;vWay=way;vPart=part;'+move);
   shader.fragmentShader='varying float vWay;\n'+SHARED+'\n'+shader.fragmentShader
    .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nif(${gone})discard;`)
    .replace('#include <color_fragment>',`#include <color_fragment>\n${look}\ndiffuseColor.rgb=shine(diffuseColor.rgb);`)
    .replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat rest=edge(vP)*gFade;if(rest<.01)discard;gl_FragColor*=rest;');
  };
  m.customProgramCacheKey=()=>id+'flow|'+look+ghost+gone+move;
  return m;
 }
 return {v3,tone,surface,join,state,tissue,shadowOf,tubes,airway,throat,flow,painted:drawn(T)};
}
self.anatomyKit={unpack,plate,kit};
})();
