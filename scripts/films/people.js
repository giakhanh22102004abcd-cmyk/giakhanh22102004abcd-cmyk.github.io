/* The people of the films: avatars of the Microsoft Rocketbox library (MIT licence, see assets/people/LICENSE.txt),
   made small for the web. Here a figure gets its skin, its cloth and its bones, and is put into the poses that man.js
   asks for. Metres, x to its left, y up, z to the front. Its hands are those of hands.js. */
const crowd=new Map();
/* The file of a figure: a few numbers about it, then its points, bones and faces, see scripts/people. */
const figureOf=who=>{if(!crowd.has(who))crowd.set(who,(async()=>{
 const at='/assets/people/'+who,b=await(await fetch(at+'.bin')).arrayBuffer(),head=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,new DataView(b).getUint32(0,true)))),from=4+new DataView(b).getUint32(0,true),take=(K,o,n)=>new K(b.slice(from+o,from+o+n*K.BYTES_PER_ELEMENT));
 const picture=async(name,color)=>{const r=await fetch(`${/^h/.test(name)?'/assets/people/'+head.face:at}-${name}.webp`);if(!r.ok)return null;const im=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'flipY'}),m=new T.Texture(im);m.flipY=false;m.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;m.anisotropy=8;m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.needsUpdate=true;return m};
 const kinds=new Set(head.parts.map(p=>p[2])),[body,bodyN,face,faceN,hair,things]=await Promise.all([picture('body',1),picture('body-n'),picture('head',1),picture('head-n'),kinds.has(2)?picture('hair',1):null,kinds.has(3)?picture('things',1):null]);
 return {...head,take,maps:{body,bodyN,face,faceN,hair,things}};
})());return crowd.get(who)};
const turnOf=(x,y,z,order='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,order));
/* A turn that brings one limb into another place: along is its way, pole the side to which it bends. */
const frameOf=(()=>{const x=v3(),z=v3(),m=new T.Matrix4();return (along,pole)=>{const y=along.clone().normalize();z.copy(pole).addScaledVector(y,-pole.dot(y)).normalize();x.crossVectors(y,z);return new T.Quaternion().setFromRotationMatrix(m.makeBasis(x,y,z.clone()))}})();
/* The figures are drawn with few triangles. Here every triangle of cloth and skin becomes four, and the new points in
   the middle of its edges are pushed out to where a round body would have them, half way between the planes that touch
   it at both ends. Both neighbours of an edge get the same point, so nothing opens. */
function rounder(d){
 if(d.fine)return d.fine;const n=d.n,P=d.take(Int16Array,d.at.pos,n*3),N=d.take(Int8Array,d.at.nor,n*4),U=d.take(Uint16Array,d.at.uv,n*2),J=d.take(Uint8Array,d.at.ji,n*4),W=d.take(Uint8Array,d.at.jw,n*4),I=d.take(Uint16Array,d.at.ix,d.t*3);
 const same=new Map(),weld=new Uint16Array(n);for(let i=0;i<n;i++){const k=P[3*i]+','+P[3*i+1]+','+P[3*i+2];if(!same.has(k))same.set(k,i);weld[i]=same.get(k)}
 const round=(a,b)=>{const m=[0,1,2].map(c=>(P[3*a+c]+P[3*b+c])/2),o=[0,0,0];for(const e of [a,b]){const x=N[4*e]/127,y=N[4*e+1]/127,z=N[4*e+2]/127,h=(m[0]-P[3*e])*x+(m[1]-P[3*e+1])*y+(m[2]-P[3*e+2])*z;o[0]-=.5*h*x;o[1]-=.5*h*y;o[2]-=.5*h*z}return o};
 const edges=new Map(),mid=new Map(),at=(a,b)=>a<b?a*65536+b:b*65536+a,from=[],parts=[];let made=n;const index=[];
 for(const [o,c,k] of d.parts)if(k<2)for(let i=o;i<o+c;i+=3)for(let j=0;j<3;j++){const a=I[i+j],b=I[i+(j+1)%3],key=at(weld[a],weld[b]),q=round(a,b),e=edges.get(key)||[0,0,0,0];for(let x=0;x<3;x++)e[x]+=q[x];e[3]++;edges.set(key,e)}
 for(const [o,c,k] of d.parts){const start=index.length;
  if(k>1)for(let i=o;i<o+c;i++)index.push(I[i]);
  else for(let i=o;i<o+c;i+=3){const v=[I[i],I[i+1],I[i+2]],m=v.map((a,j)=>{const b=v[(j+1)%3],key=at(a,b);if(!mid.has(key)){mid.set(key,made++);from.push([a,b,edges.get(at(weld[a],weld[b]))])}return mid.get(key)});index.push(v[0],m[0],m[2],m[0],v[1],m[1],m[2],m[1],v[2],m[0],m[1],m[2])}
  parts.push([start,index.length-start,k])}
 const grow=(A,w,K)=>{const o=new K(made*w);o.set(A);return o},p=grow(P,3,Float32Array),nn=grow(N,4,Float32Array),u=grow(U,2,Uint16Array),ji=grow(J,4,Uint8Array),jw=grow(W,4,Uint8Array),mix2=(a,b)=>{const all=new Map();for(const e of [a,b])for(let x=0;x<4;x++)if(W[4*e+x])all.set(J[4*e+x],(all.get(J[4*e+x])||0)+W[4*e+x]);const l=[...all].sort((x,y)=>y[1]-x[1]).slice(0,4),t=l.reduce((x,y)=>x+y[1],0);return l.map(([j,w])=>[j,Math.round(w*255/t)])};
 from.forEach(([a,b,e],i)=>{const v=n+i;for(let x=0;x<3;x++){p[3*v+x]=(P[3*a+x]+P[3*b+x])/2+.75*e[x]/e[3];nn[4*v+x]=N[4*a+x]+N[4*b+x]}const l=Math.hypot(nn[4*v],nn[4*v+1],nn[4*v+2])||1;for(let x=0;x<3;x++)nn[4*v+x]*=127/l;for(let x=0;x<2;x++)u[2*v+x]=(U[2*a+x]+U[2*b+x])/2;const l2=mix2(a,b);l2.forEach(([j,w],x)=>{ji[4*v+x]=j;jw[4*v+x]=w});jw[4*v]+=255-l2.reduce((x,y)=>x+y[1],0)});
 const morphs=d.morphs.map(([name,a,b,count])=>{const at2=d.take(Uint16Array,a,count),to=d.take(Int16Array,b,count*3),m=new Float32Array(made*3);at2.forEach((v,i)=>{for(let c=0;c<3;c++)m[3*v+c]=to[3*i+c]});from.forEach(([q,r],i)=>{for(let c=0;c<3;c++)m[3*(n+i)+c]=(m[3*q+c]+m[3*r+c])/2});return [name,m]});
 return d.fine={n:made,parts,p,nn,u,ji,jw,index:new Uint16Array(index),morphs};
}
/* The same figure with the triangles it came with, for people who only fill a street. */
const plainer=d=>{const n=d.n;return d.plain||={n,parts:d.parts,p:Float32Array.from(d.take(Int16Array,d.at.pos,n*3)),nn:d.take(Int8Array,d.at.nor,n*4),u:d.take(Uint16Array,d.at.uv,n*2),ji:d.take(Uint8Array,d.at.ji,n*4),jw:d.take(Uint8Array,d.at.jw,n*4),index:d.take(Uint16Array,d.at.ix,d.t*3),morphs:[]}};
/* Loose hair is cut out of a picture. A hard cut leaves single dots along the edge of the head. Here a point at the edge
   covers only a part of its four samples (alpha to coverage), the cut is one point wide, and strands do not get thinner
   further away. The picture itself stays opaque: of its own and the old alpha the greater one is kept. */
// Light runs across hair as a band: it lies where a strand stands at a right angle to the half way between lamp and eye.
// The strands lead away from the crown, or towards the knot of hair that is tied back (pole4).
const gleam=(much,strand,lock)=>`{vec3 along4=cross(normal,vRound4);if(dot(along4,along4)>0.){
 vec3 T4=normalize(along4),V4=normalize(vViewPosition),lit4=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.002)),sky4=reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.002));
 #if NUM_DIR_LIGHTS>0
 vec3 H4=normalize(directionalLights[0].direction+V4),S4=normalize(T4+normal*(.10+.55*${strand}+.40*${lock}));float c4=dot(S4,H4);
 reflectedLight.directSpecular+=${much}*lit4*pow(max(0.,1.-c4*c4),46.)*vec3(.058,.052,.048)*max(0.,1.+1.5*${strand}+1.1*${lock});
 #endif
 vec3 up4=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+V4),R4=normalize(T4+normal*(.06+.4*${strand}+.35*${lock}));float u4=dot(R4,up4);
 reflectedLight.indirectSpecular+=${much}*sky4*pow(max(0.,1.-u4*u4),16.)*vec3(.030,.031,.033)*max(0.,1.+1.4*${strand}+1.2*${lock});}}`;
const rounding=(q,crown,pole)=>{q.uniforms.crown={value:crown};q.uniforms.pole4={value:pole};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRound4;uniform vec3 crown,pole4;').replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>
vRound4=cross(pole4,position-crown);
#ifdef USE_SKINNING
vRound4=(skinMatrix*vec4(vRound4,0.)).xyz;
#endif
vRound4=normalMatrix*vRound4;`)};
const strands=(m,crown,pole)=>{Object.assign(m,{alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendEquation:T.AddEquation,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,blendEquationAlpha:T.MaxEquation});
 m.onBeforeCompile=q=>{rounding(q,crown,pole);q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRound4;float streak=0.;').replace('#include <alphatest_fragment>',`{vec2 tx=vMapUv*vec2(textureSize(map,0)),dx=dFdx(tx),dy=dFdy(tx);diffuseColor.a*=1.+.25*max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));
float wide4=max(fwidth(diffuseColor.a),.0001);diffuseColor.a=clamp((diffuseColor.a-alphaTest)/wide4+.5,0.,1.);if(diffuseColor.a<.02)discard;}`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular*.5,vec3(.022));reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular*.5,vec3(.014));\nstreak=clamp(dot(diffuseColor.rgb,vec3(16.))-.5,-.5,.5);'+gleam('.8','streak','0.'))};m.customProgramCacheKey=()=>'hair4';return m};
// The colour of the hands: that of the neck, a little less yellow.
const toneOf=d=>(d.tone.length?new T.Color(...d.tone):new T.Color(.62,.33,.18)).multiply(new T.Color(1,.99,1.07));
async function figure({who,size=1,tint=null,shade=1,quiet=false}){
 const d=await figureOf(who),fine=quiet?plainer(d):rounder(d),n=fine.n,g=new T.BufferGeometry(),pos=fine.p.map(x=>x/16e3*size);
 const N=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)N[3*i+c]=fine.nn[4*i+c]/127;
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(fine.u,2,true));
 g.setAttribute('skinIndex',new T.BufferAttribute(fine.ji,4));g.setAttribute('skinWeight',new T.BufferAttribute(fine.jw,4,true));
 const ix=fine.index,names=[];
 g.morphTargetsRelative=true;if(!quiet)g.morphAttributes.position=fine.morphs.map(([name,m])=>{names.push(name);return new T.BufferAttribute(m.map(x=>x/16e3*size),3)});
 // The bones lie side by side in the frame of the person; every pose says for each of them where it stands.
 const bones={},list=d.bones.map(([name,m])=>{const b=new T.Bone(),r=new T.Matrix4().set(...m,0,0,0,1),p=v3().setFromMatrixPosition(r).multiplyScalar(size);b.name=name;b.matrixAutoUpdate=false;const q=new T.Quaternion().setFromRotationMatrix(r);bones[name]={b,p,q,at:p.clone(),turn:new T.Quaternion()};return b});
 const root=new T.Group();root.add(...list);const back=list.map(b=>new T.Matrix4().compose(bones[b.name].p,bones[b.name].q,v3(1,1,1)).invert()),skeleton=new T.Skeleton(list,back);
 const {maps}=d,mat=(map,normalMap,o)=>new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(1,1),roughness:.82,metalness:0,side:T.DoubleSide,shadowSide:T.BackSide,...o});
 const cloth=mat(maps.body,maps.bodyN,{color:new T.Color(tint??0xffffff).multiplyScalar(shade)}),skin=mat(maps.face,maps.faceN,{roughness:.56,color:new T.Color(shade,shade,shade)}),crown=v3(bones.Head.p.x,(d.height-.112)*size,bones.Head.p.z+.012*size),pole=/med-female/.test(d.face)?v3(0,.5,-.87).normalize():v3(0,1,0),hair=maps.hair&&strands(mat(maps.hair,null,{roughness:.62,alphaTest:.42,shadowSide:T.DoubleSide}),crown,pole),things=maps.things&&mat(maps.things,null,{roughness:.3,...(d.clear?{transparent:true,depthWrite:false}:{side:T.FrontSide})});
 skin.emissive.set(0x3a1408).multiplyScalar(.16);
 /* Short hair is only painted on the skull. It gets strands that run down from the crown, and loses the shine of skin.
    Where it is: the dark parts of the picture above the brows and behind the ears. */
 skin.onBeforeCompile=q=>{rounding(q,crown,pole);q.uniforms.side4={value:.055*size};q.uniforms.part4={value:/male-09/.test(d.face)?1/size:0};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHead;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHead=position;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vHead,vRound4;uniform vec3 crown,pole4;uniform float side4,part4;float hairy=0.,strand=0.,lock4=0.;
float hh(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float hn(vec2 x,float n){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=mod(i.x,n),b=mod(i.x+1.,n);return mix(mix(hh(vec2(a,i.y)),hh(vec2(b,i.y)),f.x),mix(hh(vec2(a,i.y+1.)),hh(vec2(b,i.y+1.)),f.x),f.y);}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
float far4=clamp(1.6-length(fwidth(vHead))*900.,0.,1.);
hairy=(1.-smoothstep(.030,.085,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))))*smoothstep(0.,.02,max(max(vHead.y-crown.y,crown.z-vHead.z),min((abs(vHead.x-crown.x)-side4)*2.,vHead.y-crown.y+.09)));
float part=smoothstep(.058,.072,(vHead.y-crown.y)*part4);diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.36,.32),(1.-hairy)*part);hairy=max(hairy,.86*part); // a parting is narrow and lies in the shade of the hair
if(hairy>.01){vec3 o=vHead-crown,w4=normalize(cross(vec3(1.,0.,0.),pole4));float along=dot(o,pole4),a=atan(o.x,dot(o,w4))/6.2831853+.5;
 // single strands from close by, locks as wide as a finger from further away
 strand=(.6*hn(vec2(a*170.,along*34.),170.)+.4*hn(vec2(a*420.+3.,along*60.),420.)-.5)*far4;lock4=(.6*hn(vec2(a*46.+7.,along*9.),46.)+.4*hn(vec2(a*92.,along*16.),92.)-.5)*clamp(1.8-length(fwidth(vHead))*260.,0.,1.);
 diffuseColor.rgb=mix(diffuseColor.rgb,(diffuseColor.rgb*.13+vec3(.0072,.0060,.0054))*(1.+1.9*strand+.9*lock4),hairy);}`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-hairy;')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.74-.30*strand,hairy);')
   // Hair does not shine like skin: a dull gleam that breaks up along the strands.
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
vec3 dull=vec3(.012+.055*max(0.,strand));reflectedLight.directSpecular=mix(reflectedLight.directSpecular,min(reflectedLight.directSpecular*.5,dull),hairy);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,min(reflectedLight.indirectSpecular*.5,dull),hairy);
if(hairy>.01)${gleam('hairy','strand','lock4')}`)};skin.customProgramCacheKey=()=>'head5'
 // The place of every point round the two forearms and along them, in metres from the wrist.
 const arm=new Float32Array(n*3);for(let i=0;i<n;i++)arm[3*i+2]=-9;
 if(d.bare||d.sleeves)for(const q of ['L_','R_']){const at=v3(),H=bones[q+'Hand'].p,ax=H.clone().sub(bones[q+'Forearm'].p).normalize(),e1=v3(0,0,1).addScaledVector(ax,-ax.z).normalize(),e2=ax.clone().cross(e1),own=d.bones.map(([name])=>name===q+'Hand'||name===q+'Forearm');for(let i=0;i<n;i++){let w=0;for(let k=0;k<4;k++)if(own[fine.ji[4*i+k]])w+=fine.jw[4*i+k];if(w>127){at.fromArray(pos,3*i).sub(H).divideScalar(size);arm[3*i]=at.dot(e1);arm[3*i+1]=at.dot(e2);arm[3*i+2]=at.dot(ax)}}}
 if(d.sleeves){ // From close by the cloth of a sleeve shows its threads: ribs of a good millimetre that run aslant round the arm.
  g.setAttribute('arm',new T.BufferAttribute(arm,3));cloth.onBeforeCompile=q=>{q.uniforms.own={value:new T.Color(...d.cloth)};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 arm;varying vec3 vArm;').replace('#include <begin_vertex>','#include <begin_vertex>\nvArm=arm;');
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vArm;uniform vec3 own;float ribs=0.;').replace('#include <map_fragment>',`#include <map_fragment>
// The pictures of the library are darker on the inside of the arm: the sleeve gets one tone all round.
{float on=smoothstep(-.21,-.13,vArm.z);if(on>0.){float low=dot(textureLod(map,vMapUv,5.).rgb,vec3(.2126,.7152,.0722)),want=dot(own,vec3(.2126,.7152,.0722));diffuseColor.rgb*=mix(1.,clamp(want/max(low,.004),.75,2.4),on*.85);}}
{float near2=(1.-smoothstep(.35,.95,length(fwidth(vArm))*1000.))*smoothstep(-.18,-.14,vArm.z);if(near2>.01){float a=atan(vArm.y,vArm.x)*170.,b=vArm.z*5200.;ribs=near2*sin(a+b)*(.72+.28*sin(a-b));diffuseColor.rgb*=1.+.085*ribs;}}`)
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 sp=-vViewPosition,sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);if(dt!=0.)normal=normalize(abs(dt)*normal-sign(dt)*3e-5*(dFdx(ribs)*r1+dFdy(ribs)*r2));}')};cloth.customProgramCacheKey=()=>'sleeve'}
 if(d.bare){ // A bare forearm takes on the colour of the hand towards the wrist, and ends where the hand has taken over.
  const along=new Float32Array(n);for(let i=0;i<n;i++)along[i]=arm[3*i+2];
  g.setAttribute('wrist',new T.BufferAttribute(along,1));const flesh={value:toneOf(d)};
  cloth.onBeforeCompile=q=>{q.uniforms.flesh=flesh;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float wrist;varying float vWrist;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWrist=wrist;');
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 flesh;varying float vWrist;').replace('#include <map_fragment>','#include <map_fragment>\nif(vWrist>-.034)discard;diffuseColor.rgb=mix(diffuseColor.rgb,flesh*vec3(.98,.87,.79),smoothstep(-.215,-.056,vWrist));')};cloth.customProgramCacheKey=()=>'bare arm'}
 const mesh=(kinds,parent)=>{const q=g.clone();q.morphAttributes=g.morphAttributes;q.morphTargetsRelative=true;q.setIndex(new T.BufferAttribute(ix,1));const mats=[];for(const [a,c,k] of fine.parts)if(kinds.includes(k)&&[cloth,skin,hair,things][k]){q.addGroup(a,c,mats.length);mats.push([cloth,skin,hair,things][k])}if(!mats.length)return null;const m=new T.SkinnedMesh(q,mats);m.frustumCulled=false;m.boundingSphere=new T.Sphere(v3(0,.9,0),2.6);m.castShadow=m.receiveShadow=true;m.bind(skeleton,new T.Matrix4());parent.add(m);return m};
 const skull=new T.Group();root.add(skull);const trunk=mesh([0],root),things2=mesh([3],root),face=mesh([1,2],skull);
 // The library gives its women short arms: with these factors the wrist hangs where it does on a person of that height.
 const long=d.woman?1.09:1.03,B=bones,put2=(name,at,turn)=>{const o=B[name];o.at.copy(at);o.turn.copy(turn);o.b.matrix.compose(at,o.q.clone().premultiply(turn),v3(/arm/i.test(name)?long:1,1,1))},after=(parent,name)=>B[name].p.clone().sub(B[parent].p).applyQuaternion(B[parent].turn).add(B[parent].at);
 const dist=(a,b)=>B[a].p.distanceTo(B[b].p),I=new T.Quaternion();
 // The limbs at rest: their lengths, and the side to which each bends.
 const limb=(s,a,b,c)=>{const [p,q,r]=[a,b,c].map(x=>B[s+x].p),way=r.clone().sub(p).normalize(),pole=q.clone().sub(p);pole.addScaledVector(way,-pole.dot(way));const f=b==='Forearm'?long:1;return {l1:p.distanceTo(q)*f,l2:q.distanceTo(r)*f,pole,f1:frameOf(q.clone().sub(p),pole).invert(),f2:frameOf(r.clone().sub(q),pole).invert()}};
 const arms={L:limb('L_','UpperArm','Forearm','Hand'),R:limb('R_','UpperArm','Forearm','Hand')},legs={L:limb('L_','Thigh','Calf','Foot'),R:limb('R_','Thigh','Calf','Foot')};
 const bent=(a,b,{l1,l2},pole)=>{const w=b.clone().sub(a),len=min(w.length(),(l1+l2)*.999);w.normalize();b.copy(a).addScaledVector(w,len);const x=(l1*l1-l2*l2+len*len)/(2*len);pole.addScaledVector(w,-pole.dot(w)).normalize();return a.clone().addScaledVector(w,x).addScaledVector(pole,sqrt(max(0,l1*l1-x*x)))};
 return {d,root,skull,trunk,face,things:things2,bones:B,put:put2,after,arms,legs,bent,dist,names,I,tone:toneOf(d),height:d.height*size,skin,cloth};
}
/* A closed hand of a few pieces, in the frame that hands.js uses, for the same people. */
const fistOf=(s,m)=>{const g=new T.Group(),lump=(x,y,z,a,b,c)=>put(ball3(1,12),m,-s*x,y,z,g).scale.set(a,b,c);lump(.004,-.046,.002,.021,.052,.041);lump(.030,-.072,.000,.022,.026,.040);lump(.014,-.040,.036,.013,.034,.014);lump(.034,-.064,.034,.012,.018,.012);g.shape=()=>{};return g};
/* A figure that acts. It understands the same poses as man() in man.js and gives back the same tools.
   seat: how much higher it sits than its hips say. smile: how friendly it looks when nothing else is said. quiet: somebody whom nobody sees
   from close by, with fewer triangles and without the many shapes of a face. */
async function actor({who,size=1,hat=null,smile=.22,seat=.02,glove=null,tint=null,shade=1,quiet=false}={}){
 const f=await figure({who,size,tint,shade,quiet}),{bones:B,put,after,arms,legs,bent}=f,woman=f.d.woman,root=new T.Group(),id=self.people.length;root.add(f.root);await HAND.load();
 const flesh=HAND.alive(new T.MeshStandardMaterial({color:glove??f.tone,vertexColors:true,roughness:.60}),0,f.d.bare?0:f.d.cut??26);flesh.emissive.copy(flesh.color).multiply(new T.Color(.07,.03,.02));
 const limbs=[1,-1].map(s=>{const hand=new T.Group(),palm=quiet?fistOf(s,new T.MeshStandardMaterial({color:glove??f.tone,roughness:.7})):HAND.hand(s,flesh,1,!f.d.bare),n=s>0?'L_':'R_',ax=i=>v3(i===0?1:0,i===1?1:0,i===2?1:0).applyQuaternion(B[n+'Hand'].q);palm.scale.setScalar((woman?.93:1)*size);hand.add(palm);f.root.add(hand);
  // How the hand of the figure lies at rest, in the frame that hands.js uses: fingers down -y, the thumb to z, the palm to -s x.
  const rest=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(ax(1).multiplyScalar(-s),ax(0).negate(),ax(2).multiplyScalar(-s))).invert(),thumb=ax(2).multiplyScalar(-s);
  const toe=B[n+'Toe0'].p.clone().sub(B[n+'Foot'].p);return {s,n,k:s>0?'L':'R',hand,palm,rest,thumb,yaw:Math.atan2(toe.x,toe.z),ball:Math.hypot(toe.x,toe.z),ankle:B[n+'Foot'].p.y}});
 if(hat){hat.position.y-=hat.userData.sinks||0;f.skull.add(hat)}
 const base=[0,0],skullTurn=new T.Quaternion(),torso=new T.Group(),axis=v3(0,-1,0),upright=v3(0,1,0),Q=()=>new T.Quaternion();let last='',trunk=Q(),gaze=[0,0];torso.scale.setScalar((B.L_UpperArm.p.y-B.Pelvis.p.y)/.735);f.root.add(torso); // its units are those of the figure in body-motion.js
 // The neck takes a part of what the head turns.
 function neck(){
  const h=trunk.clone().multiply(skullTurn.setFromEuler(f.skull.rotation2||(f.skull.rotation2=new T.Euler(0,0,0,'ZXY'))));
  put('Neck',after('Spine2','Neck'),trunk.clone().multiply(Q().slerp(skullTurn,.42)));put('Head',after('Neck','Head'),h);
  for(const e of ['LEye','REye'])put(e,after('Head',e),h.clone().multiply(turnOf(gaze[1],gaze[0]+(e[0]==='L'?-.02:.02),0)));
  f.skull.position.copy(B.Head.at);f.skull.quaternion.copy(h);
 }
 // For reach.mjs: a hand or a foot that is sent farther than the limb is long.
 const tooFar=(what,goal,got)=>{const d=goal.distanceTo(got);if(self.strain&&root.visible&&d>.004)self.strain.push([who+' '+what,d])};
 function pose(say={},sink=0){
  const same=JSON.stringify(say);if(!sink&&same===last&&!self.strain)return;last=same;let deep=0;
  const {side=say.feet||(say.down||0)>.2?0:-.014,fore=0,bow=0,twist=0,turn=0,nod=0,grip=.36}=say,sits=(say.down||0)>.2,high=sits?.940-say.down+seat:B.Pelvis.p.y-(say.down||0)-sink;
  const hips=turnOf(sits?-.10:.02,twist*.35,0,'ZYX');trunk=turnOf(bow,twist,0,'ZYX');const part=k=>hips.clone().slerp(trunk,k);
  put('Pelvis',v3(side,high,fore).add(v3(B.Pelvis.p.x,0,B.Pelvis.p.z)),hips);put('Spine',after('Pelvis','Spine'),part(.34));put('Spine1',after('Spine','Spine1'),part(.70));put('Spine2',after('Spine1','Spine2'),trunk);
  torso.position.copy(B.Pelvis.at);torso.quaternion.copy(trunk);base[0]=nod-bow*.6;base[1]=turn-twist*.5;(f.skull.rotation2||=new T.Euler(0,0,0,'ZXY')).set(...base,0,'ZXY');neck();
  for(const L of limbs){
   const {s,k,n}=L,q=say.feet?.[k]||(s>0?[.112,.050,0,0,.10]:[-.100,-.006,0,0,-.04]),toe=q[3]||0,hip=after('Pelvis',n+'Thigh'),up=max(0,toe),heel=max(0,-toe);
   // The foot rolls over its ball when the heel comes up, and over the heel when it is put down.
   const ankle=v3(q[0],L.ankle*cos(toe)+(q[2]||0)+L.ball*sin(up)+.045*sin(heel),q[1]+(up?L.ankle*sin(up)+L.ball*(1-cos(up)):0)),pole=v3(s*.1,0,1),step=ankle.clone(),knee=bent(hip,ankle,legs[k],pole);if(sink||sits)tooFar(k+' foot',step,ankle);
   // A long step takes the hips down as far as the leg needs it.
   {const far=(legs[k].l1+legs[k].l2)*.996,flat=Math.hypot(step.x-hip.x,step.z-hip.z);if(!sits&&flat<far)deep=max(deep,hip.y-step.y-sqrt(far*far-flat*flat))}
   put(n+'Thigh',hip,frameOf(knee.clone().sub(hip),pole).multiply(legs[k].f1));put(n+'Calf',knee,frameOf(ankle.clone().sub(knee),pole).multiply(legs[k].f2));
   const yaw=turnOf(0,s*.1+(q[4]||0)-L.yaw,0),wide=v3(cos(L.yaw),0,-sin(L.yaw));put(n+'Foot',ankle,yaw.clone().multiply(Q().setFromAxisAngle(wide,toe)));put(n+'Toe0',after(n+'Foot',n+'Toe0'),yaw.clone().multiply(Q().setFromAxisAngle(wide,toe>0?toe*.12:toe)));
   const h=say.hands?.[k],{l1,l2}=arms[k];let wrist,fingers,turned=null,elbowPole;
   if(h?.up){turned=basis(s,h.face,h.up,h.along);if(h.hold?.[3])turned.multiply(Q().setFromAxisAngle(v3(1,0,0),-h.hold[3]))}
   if(h){wrist=v3(...h.at);if(h.hold)wrist.sub(v3(-s*h.hold[2],-h.hold[0],h.hold[1]).applyQuaternion(turned));elbowPole=v3(...(h.pole||[s*.45,-1,-.4]))}
   // The shoulder goes along when the arm is lifted or reaches far forward.
   const at0=after('Spine2',n+'Clavicle'),rest0=after('Spine2',n+'UpperArm'),lift=wrist?clamp((wrist.y-rest0.y+.30)/.55):0,reach=wrist?clamp((wrist.clone().sub(rest0).applyQuaternion(trunk.clone().invert()).z-.18)/.40):0;
   if(!sink&&deep>5e-4&&L===limbs[1])return pose(say,deep);
   put(n+'Clavicle',at0,trunk.clone().multiply(turnOf(0,-s*.20*reach,s*.24*lift)));const shoulder=after(n+'Clavicle',n+'UpperArm');let elbow;
   if(h){const goal=wrist.clone();elbow=bent(shoulder,wrist,arms[k],elbowPole);tooFar(k+' hand',goal,wrist);fingers=h.point?v3(...h.point).normalize():wrist.clone().sub(elbow).normalize()}
   else{const w=say.swing?.[k]||0,flex=.20+.42*S(-.10,.42,w);elbow=shoulder.clone().addScaledVector(v3(s*.13,-cos(w-.07),sin(w-.07)).normalize(),l1);wrist=elbow.clone().addScaledVector(v3(s*mix(.01,-.13,S(0,.4,w)),-cos(w+flex),sin(w+flex)).normalize(),l2);fingers=wrist.clone().sub(elbow).normalize();
    elbowPole=elbow.clone().sub(shoulder.clone().add(wrist).multiplyScalar(.5));if(elbowPole.lengthSq()<1e-6)elbowPole.set(0,0,-1)}
   const way=wrist.clone().sub(elbow).normalize();L.hand.position.copy(wrist);L.hand.quaternion.setFromUnitVectors(axis,fingers);L.hand.rotateY(h?.roll??-s*.28);if(turned)L.hand.quaternion.copy(turned);
   put(n+'UpperArm',shoulder,frameOf(elbow.clone().sub(shoulder),elbowPole).multiply(arms[k].f1));
   // The forearm turns with the hand: most of the way in the arm itself, the rest at the wrist.
   const fore1=frameOf(way,elbowPole).multiply(arms[k].f2),a=L.thumb.clone().applyQuaternion(fore1),b=v3(0,0,1).applyQuaternion(L.hand.quaternion);a.addScaledVector(way,-a.dot(way)).normalize();b.addScaledVector(way,-b.dot(way)).normalize();
   const angle=Math.atan2(v3().crossVectors(a,b).dot(way),clamp(a.dot(b),-1,1));put(n+'Forearm',elbow,Q().setFromAxisAngle(way,angle*.62).multiply(fore1));put(n+'Hand',wrist,L.hand.quaternion.clone().multiply(L.rest));
   const r=way.clone().applyQuaternion(L.hand.quaternion.clone().invert());L.palm.shape(h?.grip??grip,[-r.y,r.z,-s*r.x],f.d.bare?angle*(self.SPIN??.38):0);
  }
 }
 /* What a living face does by itself: it blinks, looks about a little and never stands quite still.
    mood: smile, worry, open; talk: 0..1. */
 let mood={},talk=0;const feel=(o={},t=0)=>{mood=o;talk=t},want=(name,x)=>{const i=f.names.indexOf(name);if(i>=0)f.face.morphTargetInfluences[i]=x};
 function live(t){
  if(!root.visible)return;const p=id*1.37+.6,cycle=3.3+.37*(id%4),u=((t+p)%cycle)/.17,blink=u<1?1-abs(2*u-1)**2:0,look=floor((t+p*2)/1.9),r=k=>{const q=sin((look+id*7)*12.9898+k*78.233)*43758.5453;return q-floor(q)-.5};
  const open=max(mood.open||0,talk*(.10+.34*abs(sin(t*8.6+p))*(.55+.45*sin(t*2.9+p*3)))),happy=mood.smile??smile,worry=mood.worry||0;gaze=[.13*r(1),.07*r(2)];
  want('blinkL',blink);want('blinkR',blink);want('smileL',happy);want('smileR',happy);want('squintL',.3*happy);want('squintR',.3*happy);want('brow',.9*worry);want('frownL',.55*worry);want('frownR',.55*worry);want('jaw',.55*open);want('round',.25*talk*abs(sin(t*5.3+p)));
  f.skull.rotation2.set(base[0]+.012*sin(t*1.1+p)+.02*talk*sin(t*4.1+p),base[1]+.018*sin(t*.77+p*2),.010*sin(t*.9+p*1.6),'ZXY');neck();
 }
 const hang=(()=>{const a=B.L_UpperArm.p,{l1,l2}=arms.L;return [a.x+.05*l1,a.y-(l1+l2)*.985,a.z+.05]})();
 pose();self.people.push({live,skull:f.skull});live(0);
 return {...waysOf({root,tall:f.height/1.72,hang,closer:max(0,.584-arms.L.l1-arms.L.l2)}),feel,root,pose,walk,skull:f.skull,torso,limbs,K:1,hand:k=>limbs.find(q=>q.k===k).hand,height:f.height,figure:f};
}
