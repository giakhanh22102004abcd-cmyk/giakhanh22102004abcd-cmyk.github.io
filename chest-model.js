/* The breathing model: a glass body, seen from the front, with the way that air takes from the
   nose to the lungs. Lungs, bronchi, heart, rib cage and skin come from BodyParts3D,
   (c) The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan.
   They were simplified, painted and packed into assets/atlas for this page, and those files keep
   the same licence. The upper airway and the branches of the aortic arch were added along
   landmarks of the same body.
   The plates (atlas-world.js) show it.
   The tools and the unit of length come from anatomy-kit.js. */
(()=>{
'use strict';
const {sin,min}=Math,{unpack,plate,kit}=anatomyKit;
const LUNGS=['rul','rml','rll','lul','lll'],COLLAR=['clavR','clavL'],HEART=['heart','aorta','cava','pulmtrunk'],PIPE=['hyoid','larynx','cricoid','trachea'];
const CYCLE=4.4; // seconds for one breath, a calm adult

let fetched;
function load({revision='',small=false}={}){
 return fetched??=Promise.all([unpack('assets/atlas/chest.bin'+revision),plate('assets/atlas/chest.avif'+revision,small?[1152,768]:0)]).then(([data,picture])=>({...data,picture}));
}

function make(T,data){
 /* open: the rib cage is taken away. glass: the lungs turn clear. air: the object falls and
    closes the airway. starve: the lungs get nothing. calm: what does not matter now steps back.
    stop: how far down the upper airway the object lies. right, left, half, deep: it lies in one main bronchus, and
    only the lung on that side of the body gets nothing. */
 const {v3,surface,join,state,tissue,shadowOf,tubes,airway,flow,painted}=kit(T,{id:'chest',values:{open:0,glass:0,air:0,starve:0,calm:0,breath:0,time:0,fade:1,right:1,left:1,half:0,stop:.587,deep:-1},glsl:`
float wave(vec3 p){return .035*sin(p.x*8.+p.z*5.)+.02*sin(p.x*19.-p.z*7.);}
// The figure fades out at the upper arms and below the lungs.
float edge(vec3 p){return ramp(-4.36,-3.92,p.y)*(1.-ramp(1.92,2.36,abs(p.x)));}
vec3 hush(vec3 c){return mix(c,dot(c,vec3(.3,.55,.15))*vec3(.40,.60,.70)+vec3(.010,.030,.042),.74*gCalm);}`});
 // Two pictures side by side: the lungs with the collar bones, and what lies between them.
 const FRONT=`vec2 place(vec3 p){float v=(-.45-p.y)/3.5;return vPart<6.5?vec2((p.x+1.5)/4.5,v):vec2(2./3.+(p.x+.68)/4.5,v);}`;
 // Breathing in, the lungs widen a little and follow the diaphragm down.
 const SIDE='(vP.x<-.005?gRight:gLeft)',SWELL=`
 float lungful=mix(gBreath,.1,gHalf*(position.x<-.005?gRight:gLeft)*smoothstep(0.,.7,gAir));
 transformed.x+=sign(position.x)*.05*lungful*smoothstep(.2,1.2,abs(position.x));
 transformed.z+=.055*lungful*smoothstep(-.2,.9,position.z);
 transformed.y-=.15*lungful*(1.-smoothstep(-3.7,-2.,position.y));`;
 const {parts,vessels}=data,map=painted(data.picture),root=new T.Group(),layers={};
 const ribs=Object.keys(parts).filter(n=>/^rib/.test(n)),cage=[...ribs,'manubrium','sternum','xiphoid','cartR','cartL'],spine=Object.keys(parts).filter(n=>/^[ct]\d/.test(n)).concat('disc');
 const number=Object.fromEntries([...Object.keys(parts),...Object.keys(vessels),'nasalair','pharynx','larynxair','tracheaair'].map((n,i)=>[n,i]));
 const add=(names,material,order=0,shadow=true)=>{const m=new T.Mesh(join(parts,names,number),material);m.renderOrder=order;m.castShadow=m.receiveShadow=shadow;if(shadow)shadowOf(m,material.userData.gone);root.add(m);return m};
 const painting={map,place:FRONT,rough:.72,flat:false},quiet='diffuseColor.rgb=hush(diffuseColor.rgb);';
 // The neck bones fade out towards the skull, which this figure leaves out.
 layers.spine=add(spine,tissue({...painting,look:quiet,finish:'gl_FragColor*=1.-ramp(-.86,-.44,vP.y);'}));
 layers.heart=add(HEART,tissue({...painting,rough:.5,look:quiet}));
 layers.collar=add(COLLAR,tissue({rough:.8,flat:false,look:quiet}));
 layers.pipe=add(PIPE,tissue({...painting,look:'diffuseColor.rgb*=mix(1.,1.12,gCalm);'}));
 layers.arch=new T.Mesh(tubes(Object.keys(vessels).map(n=>[n,0xc2281f]),vessels,number),flow({look:quiet}));layers.arch.castShadow=layers.arch.receiveShadow=true;root.add(layers.arch);
 layers.cage=add(cage,tissue({rough:.8,flat:false,gone:'vP.y+wave(vP)>.2-5.1*gOpen'}));
 // The bronchi, first as they are, then as light seen through the lungs.
 const twigs=parts.bronchi,count=twigs.depth.length,fill=(...c)=>{const a=new Float32Array(count*c.length);for(let i=0;i<count;i++)a.set(c,i*c.length);return a};
 const tree=()=>surface({position:twigs.position,color:fill(.80,.70,.58),ink:fill(0),way:Float32Array.from(twigs.depth),part:fill(number.bronchi)},twigs.index);
 layers.bronchi=new T.Mesh(tree(),flow({look:''}));layers.bronchi.renderOrder=1;root.add(layers.bronchi);
 // Clear lungs are drawn in two rounds, so that no inner face shines through.
 const veil=tissue({move:SWELL});veil.colorWrite=false;
 layers.veil=add(LUNGS,veil,2,false);
 layers.lungs=add(LUNGS,tissue({...painting,rough:.62,glass:true,move:SWELL,look:`
 float lum=dot(diffuseColor.rgb,vec3(.3,.55,.15));
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.10*gBreath),lum*vec3(.62,.66,.86)+vec3(.0,.004,.014),.86*gStarve*${SIDE});
 diffuseColor.a*=1.-.80*gGlass;`}),3);
 /* Air: light that runs down while the lungs fill and up while they empty. Below the object the
    way stays dark. far: decimetres from the nostrils. */
 const breeze=(far,shut)=>`
 float far=${far},run=fract(far*1.5-gBreath*2.3),band=ramp(0.,.4,run)*ramp(1.,.55,run),shut=${shut};
 float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.5);
 diffuseColor.rgb=mix(mix(vec3(.0,.27,.62),vec3(.22,.86,1.),band),vec3(.10,.15,.19),shut);
 diffuseColor.a*=mix(.42+.55*band+.30*rim,.10+.18*rim,shut)*mix(.30,1.,ramp(.75,1.35,far));`;
 layers.air=new T.Mesh(airway(number),flow({look:breeze('vWay*3.','ramp(gStop-.009,gStop+.009,vWay)*gAir'),ghost:.92}));layers.air.renderOrder=6;
 layers.breath=new T.Mesh(tree(),flow({look:breeze('3.+vWay*2.7','gAir*'+SIDE+'*ramp(gDeep-.02,gDeep+.02,vWay)'),ghost:.9,move:SWELL}));layers.breath.renderOrder=5;
 // The object falls through the throat and stops above the vocal folds, as in the head model.
 const thing=new T.Mesh(new T.RoundedBoxGeometry(.150,.142,.150,6,.066),new T.MeshStandardMaterial({color:0xe8761e,roughness:.35,transparent:true,depthTest:false,emissive:0x7a2c00,emissiveIntensity:.5}));
 thing.renderOrder=8;layers.thing=thing;
 const path=new T.CatmullRomCurve3([v3(-.005,-.245,.80),v3(-.005,-.235,.56),v3(-.005,-.225,.36),v3(-.005,-.34,.205),v3(-.005,-.52,.20),v3(-.005,-.69,.245)]);
 // The body as glass: its outline shines, its surface is almost clear.
 const glass=tissue({glass:true,fade:false,flat:false,look:'',finish:`
 float rim=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),rest=edge(vP)*gFade;
 if(rest<.01)discard;
 gl_FragColor=vec4(mix(vec3(.42,.74,.86),vec3(.82,.97,1.),rim),(.035+.62*pow(rim,2.3))*rest);`});
 glass.depthWrite=false;glass.side=T.FrontSide??0;
 layers.skin=add(['skin','earL','earR'].filter(n=>parts[n]),glass,9,false);
 root.add(layers.air,layers.breath,thing);
 // The colours are painted, so neither the film curve nor the reflections of a scene may change them.
 root.traverse(q=>{if(q.isMesh){q.material.toneMapped=false;q.material.envMapIntensity=0}});

 const ease=t=>t*t*(3-2*t);
 function pose({time=0,open=0,glass=0,air=0,starve=0,calm=0,fade=1,right=1,left=1,stop=.587,deep=-1,spot=null}){
  // In for two fifths of the time, out for the rest. With a closed airway nothing moves.
  const p=time/CYCLE%1,breath=p<.42?ease(p/.42):1-ease((p-.42)/.58),half=right*left<1?1:0,held=half?0:ease(min(1,air*1.4));
  const to={time,open,glass,air,starve,calm,fade,right,left,half,stop,deep,breath:breath*(1-held)+.1*held};
  for(const k in to)state[k].value=to[k];
  layers.cage.visible=open<.999;layers.arch.visible=calm<.6&&glass<.5;
  layers.veil.visible=glass>.01;layers.lungs.material.depthWrite=glass<=.01;
  layers.heart.visible=glass<.98;layers.bronchi.visible=glass>.02;
  layers.air.visible=layers.breath.visible=open>.5;layers.breath.material.opacity=.9*Math.max(0,open*2-1)*(1-.75*glass);layers.air.material.opacity=.92*Math.max(0,open*2-1)*(1-.55*glass*(1-calm));
  thing.visible=air>.02;thing.material.opacity=min(1,air*3)*fade;path.getPoint(ease(min(1,air)),thing.position);
  thing.rotation.set(2.2*(1-air),1.4*(1-air),.3);
  if(spot){thing.visible=true;thing.material.opacity=fade;thing.position.copy(spot)}
 }
 // Whether a point of the rib cage has been taken away.
 const taken=(x,y,z)=>y+.035*sin(x*8+z*5)+.02*sin(x*19-z*7)>.2-5.1*state.open.value;
 // For the hero: glass and air carry no points.
 const gone=(o,x,y,z)=>[layers.skin,layers.veil,layers.air,layers.breath].includes(o)||o===layers.cage&&taken(x,y,z);
 /* The name of what a ray meets first. */
 function pick({start,ray,strike,near}){
  if(thing.visible&&near(thing.position,.09))return 'thing';
  const list=[],on=k=>state[k].value>.5;
  if(!on('open'))for(const n of cage)list.push([n,taken]);
  if(!on('glass'))for(const n of [...LUNGS,...HEART])list.push([n]);else list.push(['bronchi']);
  for(const n of [...COLLAR,...PIPE,...spine])list.push([n]);
  let best=1e9,name='';
  for(const [n,cut] of list){const [t]=strike(parts[n].position,parts[n].index,cut);if(t<best){best=t;name=n}}
  if(layers.arch.visible){const g=layers.arch.geometry,[t,face]=strike(g.attributes.position.array,g.index.array);if(t<best){best=t;name=Object.keys(number)[Math.round(g.attributes.part.array[g.index.array[face]])]}}
  return name&&start.y+best*ray.y>-4.1?name:'';
 }
 const light={sky:0xe6f6ff,ground:0x24414f,power:1.55,sun:[0xfff3e2,1.65],fill:[0x9fd8f2,.55]};
 return {root,layers,number,state,pose,pick,gone,light,marks:data.marks,parts,vessels,reach:[2.8,3.1]};
}
self.chestModel={load,make};
})();
