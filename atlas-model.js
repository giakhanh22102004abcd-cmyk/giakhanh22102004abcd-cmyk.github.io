/* The anatomy model: a head and neck that can be taken apart layer by layer. Bones, muscles
   and brain come from BodyParts3D, (c) The Database Center for Life Science, licensed under
   CC Attribution-Share Alike 2.1 Japan. They were simplified, painted and packed into
   assets/atlas for this page, and those files keep the same licence. Vessels, tongue and airway
   were added along landmarks of the same body.
   Three scenes share it: the plates (atlas-world.js), the hero (stage-world.js) and the
   stroke journey of the project viewer (stroke-model.js).
   The tools and the unit of length come from anatomy-kit.js. */
(()=>{
'use strict';
const {min,max}=Math,{unpack,plate,kit}=anatomyKit;
const MIDDLE='-0.005'; // the section that parts the two halves

/* Fetches the meshes and the painted plates once. muscles: whether that layer is needed. */
let fetched;
function load({revision='',small=false,muscles=true}={}){
 const picture=name=>plate('assets/atlas/'+name+'.avif'+revision,small?1024:0);
 return fetched??=Promise.all([unpack('assets/atlas/head.bin'+revision),muscles?picture('muscle'):null,picture('bone'),picture('brain')]).then(([data,...pictures])=>({...data,pictures}));
}

function make(T,data,{muscles=true}={}){
 // How far each layer has been taken away, from 0 to 1, and the state of the two stories.
 const {v3,surface,join,state,tissue,shadowOf,tubes,airway,throat,flow,painted}=kit(T,{id:'head',values:{skin:0,muscle:0,cap:0,glass:0,stroke:0,area:0,time:0,air:0,calm:0,fade:1},glsl:`float wave(vec3 p){return .018*sin(p.z*31.+p.x*17.)+.012*sin(p.z*57.-p.y*9.);}
// The saw cut that opens the skull, given as a height for every depth.
float saw(float z){
 float h=mix(.41,.38,ramp(-1.1,-.6,z));
 h=mix(h,.29,ramp(-.6,-.05,z));h=mix(h,.35,ramp(.3,.45,z));
 h=mix(h,.47,ramp(.45,.60,z));return mix(h,.61,ramp(.60,.82,z));
}
// What does not matter now steps back, like a pencil drawing.
vec3 hush(vec3 c){return mix(c,vec3(.80,.78,.71)*(.40+.72*dot(c,vec3(.3,.55,.15))),.74*gCalm);}
// Everything fades out towards the shoulders, like the edge of a drawing.
float edge(vec3 p){float wide=abs(p.x);return ramp(-1.74,-1.40,p.y-.42*ramp(.80,1.22,wide))*(1.-ramp(.88,1.24,wide));}`});
 const CAPSULE=`vec2 place(vec3 p){
 float up=max(p.y-.6,0.),flat_=length(vec2(p.x,p.z+.05)),yaw=degrees(atan(p.x,p.z+.05));
 if(yaw<-160.)yaw+=360.;
 float v=up>0.?.6+.8*atan(up,flat_):p.y;
 return vec2((yaw+40.)/240.,(1.86-v)/3.61);
}`;
 const AZIMUTH=`vec2 place(vec3 p){
 vec3 d=normalize(p-vec3(.06,.60,-.02));float a=acos(clamp(d.x,-1.,1.))/radians(122.),k=a/max(length(d.yz),1e-5);
 return vec2(.5-.5*d.z*k,.5-.5*d.y*k);
}`;
 // The pores of spongy bone: soft noise from a grid of random numbers.
 const PORES=`float speck(vec2 q){
 vec2 i=floor(q),f=q-i;f*=f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5);
 return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
}`;
 /* The cut along the middle of the body, as flat bands: the skin with its fat, the roof of the
    skull, and the falx, the sheet of dura that hangs between the two halves of the brain. */
 function section(number){
  const {skin,bone,mid}=data.section,xyz=[],rgb=[],ink=[],part=[],ix=[],x=-.0045;
  const band=(rows,first,name,tint)=>{ // tint: for the grains of the hero, the plates are coloured in the shader
   for(let i=1;i<rows.length;i++){
    const [a,b]=[rows[i-1],rows[i]],k=xyz.length/3;
    xyz.push(x,a[1],a[0],x,a[3],a[2],x,b[1],b[0],x,b[3],b[2]);ink.push(first,first+1,first,first+1);
    for(let n=0;n<4;n++){rgb.push(...tint);part.push(number[name(b)])}
    ix.push(k,k+1,k+2,k+1,k+3,k+2);
   }
  };
  band(skin,0,()=>'skin',[.82,.56,.34]);
  band(bone,2,([z,y])=>z>.3?'frontal':y<.88?'occipital':'parietalR',[.74,.54,.40]);
  band(bone.map(([,,z,y])=>[z,y,z+.4*(mid[0]-z),y+.4*(mid[1]-y)]),4,()=>'falx',[.62,.51,.44]);
  return surface({position:xyz,color:rgb,ink,part},ix);
 }

 const ARTERY=0xc2281f,VEIN=0x46709f;
 const CORTEX=['orbitofrontal','prefrontal','precentral','central','anteriorparietal','posteriorparietal','angular','temporooccipital','posteriortemporal','middletemporal','anteriortemporal','temporopolar'];
 const NAMED={neck:['common','internal','external','facial','vertebral','maxillary','temporalstump'],face:['facial','sta','frontalbranch','parietalbranch'],veins:['jugular','jugulartop'],faceveins:['facialvein','temporalvein'],cortex:CORTEX,deep:['siphon','mca']};
 function build(){
  const {parts,vessels}=data,muscle=muscles&&painted(data.pictures[0]),bone=painted(data.pictures[1]),brain=painted(data.pictures[2]),root=new T.Group(),has=names=>names.filter(n=>parts[n]);
  const number=Object.fromEntries([...Object.keys(parts),...Object.keys(vessels),'nasalair','pharynx','larynxair','tracheaair','tongue','softpalate','epiglottis','vocal','falx'].map((n,i)=>[n,i]));
  const solid=[],add=(names,material,options={})=>{const m=new T.Mesh(join(parts,has(names),number),material);m.castShadow=m.receiveShadow=options.shadow!==false;if(options.order)m.renderOrder=options.order;shadowOf(m,material.userData.gone);root.add(m);solid.push(m);return m};
  const left=`vP.x>${MIDDLE}`,sweep=(name,span='3.55')=>`vP.y+wave(vP)>1.62-${span}*${name}`;
  const layers={},quiet='diffuseColor.rgb=hush(diffuseColor.rgb);';
  // Skin: the left half slides away from the top. Its cut edge shows the fat below.
  layers.skin=add(['skin'],tissue({gone:`${left}&&${sweep('gSkin')}||!gl_FrontFacing&&gSkin<.01`,rough:.8,flat:false,look:`
  float rosy=exp(-dot(vec3(abs(vP.x)-.36,vP.y+.06,vP.z-.62)/vec3(.2,.17,.3),vec3(abs(vP.x)-.36,vP.y+.06,vP.z-.62)/vec3(.2,.17,.3)))+.8*exp(-dot((vP-vec3(0.,.0,1.18))/vec3(.16,.12,.12),(vP-vec3(0.,.0,1.18))/vec3(.16,.12,.12)));
  diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.86,.84),.5*rosy);diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.46,.46),ramp(.2,.9,vInk));
  float b=abs(vP.x),arch=.497+.045*sin(clamp((b-.08)/.42,0.,1.)*2.5)-.03*ramp(.36,.54,b),hair=ramp(.034,.012,abs(vP.y-arch)-.010*ramp(.4,.1,b))*ramp(.07,.13,b)*ramp(.55,.40,b)*step(.5,vP.z);
  vec2 strand=vec2(b*52.-(vP.y-arch)*46.,(vP.y-arch)*9.+b*5.);float lash=fract(sin(dot(floor(strand),vec2(12.99,78.23)))*43758.55),fine=ramp(.5,.12,abs(fract(strand.x)-.5));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.058,.036),hair*(.34+.50*fine*lash));
  if(!gl_FrontFacing)diffuseColor.rgb=vec3(.86,.66,.52);diffuseColor.rgb=hush(diffuseColor.rgb);`}));
  // The cut edge appears with the way of the skin and of the saw. Between the two tables of the skull lies spongy bone.
  layers.section=new T.Mesh(section(number),tissue({place:PORES,flat:false,rough:.85,gone:`(vInk<1.5?vP.y+wave(vP)<1.62-3.55*gSkin:vP.y<mix(1.75,saw(vP.z),gCap))`,look:`
  float pore=ramp(.60,.36,.6*speck(vP.zy*58.)+.4*speck(vP.zy*127.+9.));
  vec3 rind=mix(vec3(.58,.28,.17),vec3(.91,.67,.38),ramp(.26,.38,vInk)),roof=mix(vec3(.89,.79,.60),mix(vec3(.76,.50,.33),vec3(.44,.19,.11),pore),ramp(2.14,2.24,vInk)*ramp(2.88,2.78,vInk));
  diffuseColor.rgb=hush(vInk<1.5?rind:vInk<3.5?roof:vec3(.62,.51,.44));`}));
  layers.section.receiveShadow=true;root.add(layers.section);
  layers.earR=add(['earR'],tissue({rough:.8,look:quiet}));layers.earL=add(['earL'],tissue({rough:.8,gone:sweep('gMuscle')}));
  const other=['muscle','tendon','lip'],flesh=Object.keys(parts).filter(n=>other.includes(parts[n].kind)||n==='nose');
  // Muscles fill the room under the skin, so the section between the halves stays clean.
  if(muscles)layers.muscle=add(flesh,tissue({map:muscle,place:CAPSULE,gone:`vP.x<${MIDDLE}-.02||${sweep('gMuscle')}`,inside:0x9c3527}));
  const glassy=['jaw','teethJ','larynx','cricoid','trachea'],brains=['brain','cerebellum','stem'];
  const bones=Object.keys(parts).filter(n=>['bone','tooth','cartilage','gullet'].includes(parts[n].kind)&&n!=='nose'&&!glassy.includes(n));
  // The saw follows the middle a little to the right of the seam, where the bone gives a clean cut.
  // The oesophagus starts at the lower edge of the cricoid cartilage.
  const open=`vP.x>-.075&&vP.y>mix(1.75,saw(vP.z),gCap)||abs(vPart-${number.gullet}.)<.5&&vP.y>-1.005`;
  layers.bone=add(bones,tissue({map:bone,place:CAPSULE,gone:open,inside:0xd8b48c,look:quiet}));
  const clear='diffuseColor.a*=1.-.72*gGlass;'+quiet;
  layers.jaw=add(['jaw','teethJ'],tissue({map:bone,place:CAPSULE,inside:0xc98f6a,glass:true,look:clear}),{order:4});
  layers.larynx=add(['larynx','cricoid','trachea'],tissue({map:bone,place:CAPSULE,inside:0xa9c4cf,glass:true,look:'diffuseColor.a*=1.-.52*gGlass;'+quiet}),{order:5});
  // What the middle cerebral artery feeds on the outer side: a radius for every direction, fitted to
  // the gyri. The strip along the top (anterior cerebral artery), the back and the lowest gyrus of
  // the temporal lobe (posterior cerebral artery) stay outside.
  const region=`
  vec2 q=vP.zy-vec2(-.02,.80);float a=atan(q.y,q.x);
  float reach=.546+.010*cos(a)-.022*sin(a)+.159*cos(2.*a)+.030*sin(2.*a)-.011*cos(3.*a)-.043*sin(3.*a)+.006*cos(4.*a)+.015*sin(4.*a)+.014*sin(9.*a+1.)+.009*sin(17.*a);
  float area=ramp(0.,.06,reach-length(q))*ramp(.05,.14,vP.x),grey=dot(diffuseColor.rgb,vec3(.3,.55,.15));
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(grey),vec3(.36,.30,.46),.55)*1.05,.86*area*gArea);`;
  layers.brain=add(Object.keys(parts).filter(n=>brains.includes(parts[n].kind)),tissue({map:brain,place:AZIMUTH,inside:0xa86a5c,look:region,rough:.66}));
  // Eyes: the iris is drawn, so it stays round at any size.
  for(const [i,n] of ['eyeL','eyeR'].entries()){
   const [x,y,z,r]=data.eyes[i],m=tissue({gone:i?'false':sweep('gMuscle'),inside:0xe9e2d6,rough:.2,look:`
   vec3 e=(vP-vec3(${x},${y},${z}))/${r};float a=length(e.xy-vec2(${i?.03:-.03},-.02)),ring=ramp(.50,.47,a);
   vec3 iris=mix(vec3(.17,.09,.045),vec3(.36,.21,.10),ramp(.2,.46,a)*(.7+.3*sin(atan(e.y,e.x)*40.)));
   diffuseColor.rgb=mix(vec3(.90,.87,.82)*(.62+.38*ramp(-.9,.2,e.z-abs(e.y))),iris*ramp(.52,.44,a),ring);diffuseColor.rgb*=1.-ramp(.215,.195,a);
   diffuseColor.rgb+=.8*ramp(.10,.06,length(e.xy-vec2(-.16,.17)));`});
   layers[n]=add([n],m);
  }
  // Vessels. The pulse runs from the heart. Behind the clot the blood stands still.
  const deep=Object.keys(vessels).filter(n=>vessels[n].deep),cortex=CORTEX;
  const beat='float hit=pow(.5+.5*sin(vWay*5.-gTime*4.6),10.);diffuseColor.rgb*=1.+.75*hit;';
  const still=`float shut=gStroke;float hit=pow(.5+.5*sin(vWay*5.-gTime*4.6),10.)*(1.-shut);diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.75*hit),vec3(.20,.115,.17),.88*shut);`;
  const tube=(list,material,order=0)=>{const m=new T.Mesh(tubes(list,vessels,number),material);m.renderOrder=order;m.castShadow=m.receiveShadow=!order;root.add(m);return m};
  // The vessels of the face lie on the muscles: they show once the skin is off and leave with the muscles.
  const bared=`!(${sweep('gSkin')})||${sweep('gMuscle')}`;
  const neck=[['common',ARTERY],['internal',ARTERY,1],['external',ARTERY,1],['facial',ARTERY,1.4],['vertebral',ARTERY,.4]];
  layers.neck=tube([...neck,['maxillary',ARTERY,2],['temporalstump',ARTERY,2]],flow({look:beat}));
  if(muscles)layers.face=tube([['facial',ARTERY,1.4],['sta',ARTERY,2],['frontalbranch',ARTERY,3],['parietalbranch',ARTERY,3]],flow({look:beat,gone:bared}));
  layers.veins=tube([['jugular',VEIN],['jugulartop',VEIN]],flow({look:quiet}));
  if(muscles)layers.faceveins=tube([['facialvein',VEIN],['temporalvein',VEIN]],flow({look:'',gone:bared}));
  layers.cortex=tube(cortex.map(n=>[n,ARTERY,4]),flow({look:still}));
  const inside=deep.map(n=>[n,ARTERY,n==='siphon'?2:n==='mca'?3:3.6]);
  layers.deep=tube(inside.filter(q=>q[0]==='siphon'||q[0]==='mca'),flow({look:beat}));
  layers.deepGhost=tube(inside.filter(q=>q[0]==='siphon'||q[0]==='mca'),flow({look:beat,ghost:.62}),8);
  layers.twigs=tube(inside.filter(q=>q[0]!=='siphon'&&q[0]!=='mca'),flow({look:still}));
  layers.twigsGhost=tube(inside.filter(q=>q[0]!=='siphon'&&q[0]!=='mca'),flow({look:still,ghost:.42}),7);
  // The clot sits in the first part of the middle cerebral artery.
  const clot=new T.Mesh(new T.RoundedBoxGeometry(.066,.044,.044,4,.021),new T.MeshStandardMaterial({color:0x3a0f12,roughness:.5,depthTest:false,transparent:true}));
  clot.position.set(...data.marks.clot.slice(0,3));clot.rotation.y=.1;clot.renderOrder=9;root.add(clot);layers.clot=clot;
  // The airway and the object that blocks it, just above the vocal cords.
  layers.throat=new T.Mesh(throat(false,number),tissue({flat:false,rough:.7}));root.add(layers.throat);
  // The epiglottis and the vocal folds lie inside the airway, so they are drawn after it.
  const inner=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,transparent:true,side:T.DoubleSide});
  layers.valve=new T.Mesh(throat(true,number),inner);layers.valve.renderOrder=7;layers.valve.onBeforeRender=r=>{r.state.buffers.depth.setMask(true);r.clearDepth()};root.add(layers.valve);
  const breath=`float gone=ramp(.578,.592,vWay)*gAir,run=fract(vWay*7.-gTime*.62),band=ramp(.0,.35,run)*ramp(.9,.5,run)*(1.-gAir*ramp(.40,.57,vWay));
  float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);
  diffuseColor.rgb=mix(mix(vec3(.07,.36,.62),vec3(.55,.86,1.),band),vec3(.40,.43,.48),gone);diffuseColor.a*=mix(.40+.35*band,.34,gone)+.55*rim;`;
  const pipe=airway(number);
  layers.air=new T.Mesh(pipe,flow({look:breath,ghost:.8}));layers.air.renderOrder=6;
  const thing=new T.Mesh(new T.RoundedBoxGeometry(.142,.135,.146,6,.062),new T.MeshStandardMaterial({color:0xd8752c,roughness:.32,transparent:true,depthTest:false}));
  thing.position.set(-.005,-.69,.245);thing.renderOrder=8;layers.thing=thing;root.add(layers.air,thing);
  return {root,layers,number,bones,flesh,glassy,brains};
 }
 const model=build(),{layers:o}=model;
 // The colours are painted, so neither the film curve nor the reflections of a scene may change them.
 model.root.traverse(q=>{if(q.isMesh){q.material.toneMapped=false;q.material.envMapIntensity=0}});
 /* Sets the layers and draws only what can be seen. side: how far the viewer stands on the
    open side of the body, from -1 to 1. */
 function pose({time=0,skin=0,muscle=0,cap=0,glass=0,stroke=0,air=0,area=max(0,(stroke-.3)/.7),calm=0,fade=1},side=1){
  const to={time,skin,muscle,cap,glass,stroke:min(1,stroke*1.6),area,air,calm,fade};
  for(const k in to)state[k].value=to[k];
  const flesh=skin>.002&&muscle<.998;
  if(muscles)o.muscle.visible=o.face.visible=o.faceveins.visible=flesh;
  o.section.visible=o.bone.visible=o.jaw.visible=o.larynx.visible=o.throat.visible=skin>.002;
  o.jaw.material.transparent=o.larynx.material.transparent=glass>.01;
  o.eyeL.visible=o.earL.visible=muscle<.998;o.brain.visible=cap>.002;
  o.neck.visible=o.veins.visible=(muscle>.002||flesh)&&glass<.5;
  for(const n of ['cortex','deep','deepGhost','twigs','twigsGhost'])o[n].visible=cap>.6;
  // What is drawn through other tissue is meant for the open side, not for the back of the head.
  const near=max(0,min(1,(side+.22)/.34)),hidden=near<=0,seen=max(0,(cap-.6)/.4);
  o.deepGhost.visible&&=!hidden;o.twigsGhost.visible&&=!hidden;
  o.deepGhost.material.opacity=.62*near*seen;o.twigsGhost.material.opacity=.42*near*seen;
  o.clot.visible=stroke>.02&&cap>.6;o.clot.material.opacity=min(1,2*stroke)*fade;
  o.valve.visible=glass>.02&&!hidden;o.valve.material.opacity=.96*glass*fade;
  o.air.visible=glass>.02;o.air.material.opacity=.8*glass;
  o.thing.visible=air>.02&&glass>.02;o.thing.material.opacity=min(1,1.6*air)*fade;o.thing.position.y=-.69+.30*(1-min(1,air));
  o.air.material.depthTest=o.thing.material.depthTest=o.clot.material.depthTest=hidden;
 }
 /* Whether a point of a layer has been cut away: the open half of the skin and the roof of the skull. */
 const sawn=z=>{const step=(a,b)=>{const t=max(0,min(1,(z-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;let h=mix(.41,.38,step(-1.1,-.6));h=mix(h,.29,step(-.6,-.05));h=mix(h,.35,step(.3,.45));h=mix(h,.47,step(.45,.60));return mix(h,.61,step(.60,.82))};
 const gone=(layer,x,y,z)=>layer===o.skin?x>-.005&&state.skin.value>.5:layer===o.bone&&state.cap.value>.5&&x>-.075&&y>sawn(z);
 /* The name of what a ray meets first. */
 function pick({start,ray,strike,near}){
  const {number,bones,flesh,glassy,brains}=model,{parts,vessels}=data,on=k=>state[k].value>.5,named=(mesh,face)=>{const g=mesh.geometry;return Object.keys(number)[Math.round(g.attributes.part.array[g.index.array[face]])]};
  const strikeMesh=mesh=>strike(mesh.geometry.attributes.position.array,mesh.geometry.index.array);
  // The object and the clot are drawn over everything else.
  if(o.thing.visible&&near(o.thing.position,.085))return 'thing';
  if(o.clot.visible&&near(o.clot.position,.05))return 'clot';
  if(on('glass'))for(const mesh of [o.valve,o.air]){const [,face]=strikeMesh(mesh);if(face>=0)return named(mesh,face)}
  const list=[['skin',(a,b,c)=>gone(o.skin,a,b,c)],['earR'],['eyeR']];
  if(!on('muscle'))list.push(['earL'],['eyeL']);
  if(on('skin')){
   if(!on('muscle'))for(const n of flesh)list.push([n,a=>a<-.025]);
   for(const n of bones)list.push([n,(a,b,c)=>gone(o.bone,a,b,c)]);
   for(const n of glassy)list.push([n]);
   if(on('cap'))for(const n in parts)if(brains.includes(parts[n].kind))list.push([n]);
  }
  let best=1e9,name='';
  for(const [n,cut] of list){if(!parts[n])continue;const [t]=strike(parts[n].position,parts[n].index,cut);if(t<best){best=t;name=n}}
  if(on('skin'))for(const mesh of [o.throat,o.section]){const [t,face]=strikeMesh(mesh);if(t<best){best=t;name=named(mesh,face)}}
  // Vessels are thin, so a near miss counts.
  for(const [mesh,names] of Object.entries(NAMED)){
   if(!o[mesh].visible)continue;
   for(const n of names)for(const p of vessels[n].p){
    const t=(p[0]-start.x)*ray.x+(p[1]-start.y)*ray.y+(p[2]-start.z)*ray.z;
    if(t>best+.03)continue;
    const d=Math.hypot(start.x+t*ray.x-p[0],start.y+t*ray.y-p[1],start.z+t*ray.z-p[2]);
    if(d<max(.022,1.25*vessels[n].r[0]))return n;
   }
  }
  return best<1e9&&start.y+best*ray.y>-1.62&&Math.abs(start.x+best*ray.x)<1.25?name:'';
 }
 const light={sky:0xffffff,ground:0xd2c0ae,power:2.05,sun:[0xfff4e6,1.25],fill:[0xdfe9f5,.3]};
 return {...model,state,pose,gone,pick,light,marks:data.marks,parts:data.parts,vessels:data.vessels,reach:[3.4,1.9]};
}
self.atlasModel={load,make};
})();
