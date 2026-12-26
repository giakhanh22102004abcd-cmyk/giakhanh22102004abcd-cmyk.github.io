/* The person of the site's own stroke tour (body-motion.js), given new clothes and new poses for the
   project films. A pose says where the feet stand, where the hands go and where the eyes look, in
   metres and in the frame of the person: x to his left, y up, z to the front. */
importScripts('/scripts/films/wear.js','/scripts/films/face.js');
self.people=[];
let tailor;
async function man({shirt=0x85a0af,trousers=0x2f3c4a,skin=0xc08a66,hair=0x1d1715,hat=null,size=1,...look}={}){
 if(!tailor){
  let text=await(await fetch('/body-motion.js')).text();
  const swap=(a,b)=>{if(!text.includes(a))throw Error('body-motion: '+a);text=text.replace(a,()=>b)};
  swap("tick(0);return {group,tick,head,focus};","tick(0);return {group,tick,limbs,bone,torso,pelvis,skull,neckForm,eyes,mark,halo,world,shadows,flexShirt,tones:{skin,hair,shirt,trousers,collar,leather,sole}};");
  swap("group.traverse(obj=>{if(obj.material?.isMeshStandardMaterial)obj.material.onBeforeCompile=shadeModel});","");
  // A closer shave, and lips without paint.
  swap('const beard=.44*','const beard=(self.lady?0:.20)*');swap('shade-.48*lips-flush,shade-.40*lips-flush','shade-(self.lady?.46:.30)*lips-flush,shade-(self.lady?.36:.24)*lips-flush');
  (0,eval)(text);tailor=true;
 }
 const woman=look.figure==='woman';if(woman)size*=.95;self.lady=woman;
 const m=self.buildBodyMotion(T),K=.655*size,FLOOR=-1.30,root=new T.Group(),inner=new T.Group();inner.add(m.group);inner.scale.setScalar(K);inner.position.y=-FLOOR*K;root.add(inner);
 m.shadows.flat().forEach(d=>{d.visible=false});m.mark.visible=m.halo.visible=false;
 // New clothes and new hair. Head, hands and shoes stay.
 const fit=dress(m,{shirt,trousers,skin,hair,...look});barber(m,hair,look);const head=visage(m,{skin,hair,...look});m.tones.skin.color.setHex(skin);m.tones.hair.color.setHex(hair);if(look.shoes!==undefined){m.tones.leather.color.setHex(look.shoes);m.tones.leather.roughness=.62;m.tones.sole.color.setHex(look.soles??0x1d2027)}
 const done=new Set();m.group.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=!o.material.isMeshBasicMaterial;const q=o.material;if(!q.color||done.has(q))return;done.add(q);if(q!==m.tones.skin&&q.vertexColors&&q.color.getHex()===0xbf8261)q.color.setHex(skin)});
 if(hat){hat.scale.multiplyScalar(1/K);m.skull.add(hat)}
 const axis=v3(0,-1,0),local=p=>v3(p[0]/K,p[1]/K+FLOOR,p[2]/K);
 const joint=(a,b,l1,l2,pole)=>{const d=b.clone().sub(a),len=min(d.length(),(l1+l2)*.998);d.normalize();b.copy(a).addScaledVector(d,len);const along=(l1*l1-l2*l2+len*len)/(2*len);pole.addScaledVector(d,-pole.dot(d)).normalize();return a.clone().addScaledVector(d,along).addScaledVector(pole,sqrt(max(0,l1*l1-along*along)))};
 const under=(o,p)=>p.applyQuaternion(o.quaternion).add(o.position);
 /* say: {down, side, fore: how the hips move; bow, twist: the back; turn, nod: the head;
    feet:{L:[x,z,lift,pitch],R}, hands:{L:{at:[x,y,z],pole,point},R}, swing:{L,R}, grip} */
 let last='';const base=[0,0],id=self.people.length;
 function pose(say={}){
  const same=JSON.stringify(say);if(same===last)return;last=same;const joints=[];
  const {side=0,fore=0,bow=0,twist=0,turn=0,nod=0,grip=.36}=say;
  // A shorter person sits on the same chair.
  const down=(say.down||0)>.2?say.down-1.435*(.655-K):say.down||0;
  m.pelvis.position.set(side/K,.135-down/K,fore/K);m.torso.position.copy(m.pelvis.position);
  m.pelvis.rotation.set(.04,twist*.35,0,'ZYX');m.torso.rotation.set(bow,twist,0,'ZYX');
  m.skull.position.set(0,.945,.010);base[0]=nod-bow*.6;base[1]=turn-twist*.5;m.skull.rotation.set(...base,0,'ZXY');
  for(const {s,arm,forearm,hand,leg,shin,foot,grip:fist} of m.limbs){
   const k=s>0?'L':'R',f=say.feet?.[k]||[s*.105,.02,0,0],hip=under(m.pelvis,v3(s*.147,-.006,0)),toe=f[3]||0;
   const ankle=v3(f[0]/K,FLOOR+.129*cos(toe)+(f[2]||0)/K+.2*max(0,sin(toe)),f[1]/K),kneePole=v3(s*.1,0,1),knee=joint(hip,ankle,.675,.65,kneePole);
   m.bone(leg,hip,knee);m.bone(shin,knee,ankle);foot.position.copy(ankle);foot.rotation.set(toe,s*.1+(f[4]||0),0,'ZXY');
   const shoulder=under(m.torso,v3(s*(woman?.255:.285),.735,.012)),h=say.hands?.[k];let wrist,elbow,fingers,elbowPole;
   if(h){wrist=local(h.at);elbowPole=v3(...(h.pole||[s*.45,-1,-.4]));elbow=joint(shoulder,wrist,.48,.412,elbowPole);fingers=h.point?v3(...h.point).normalize():wrist.clone().sub(elbow).normalize()}
   else{const w=say.swing?.[k]||0;elbow=shoulder.clone().addScaledVector(v3(s*.23,-cos(w),sin(w)-.03).normalize(),.48);wrist=elbow.clone().addScaledVector(v3(s*.02,-cos(w+.25),sin(w+.25)).normalize(),.412);fingers=wrist.clone().sub(elbow).normalize();elbowPole=elbow.clone().sub(shoulder.clone().add(wrist).multiplyScalar(.5));if(elbowPole.lengthSq()<1e-5)elbowPole.set(0,0,-1);elbowPole.normalize()}
   joints.push({hip,knee,ankle,kneePole,shoulder,elbow,wrist,elbowPole});
   m.bone(arm,shoulder,elbow);m.bone(forearm,elbow,wrist);hand.position.copy(wrist);hand.quaternion.setFromUnitVectors(axis,fingers);hand.rotateY(h?.roll??s*.35);fist.rotation.z=-s*(h?.grip??grip);
  }
  const lean=joints[0].knee.clone().sub(joints[0].hip).normalize();fit(joints,{seated:S(.30,.78,1+lean.y),bow});
 }
 const STEP=.60;
 // The planted foot stays where it is while the body moves on. way: metres walked.
 function walk(way,k=1){
  const cycle=way/(2*STEP),feet={},swing={};
  for(const [n,s,o] of [['L',1,0],['R',-1,.5]]){
   const p=((cycle+o)%1+1)%1;
   if(p<.5){const u=p/.5;feet[n]=[s*.095,mix(STEP/2,-STEP/2,u)*k,0,(-.18*(1-S(0,.2,u))+.42*S(.72,1,u))*k]}
   else{const u=(p-.5)/.5;feet[n]=[s*.095,mix(-STEP/2,STEP/2,u*u*(3-2*u))*k,.085*sin(PI*u)*k,(.42*(1-S(0,.45,u))-.18*S(.6,1,u))*k]}
   swing[n]=-.40*cos(2*PI*p)*k;
  }
  return {feet,swing,down:(.028-.016*cos(4*PI*cycle))*k,twist:.10*cos(2*PI*cycle)*k,bow:.05*k};
 }
 /* What a living face does by itself: it blinks, looks about a little and never stands quite still.
    mood: smile, worry, open; talk: 0..1. */
 let mood={},talk=0;const feel=(o={},t=0)=>{mood=o;talk=t};
 function live(t){
  if(!root.visible)return;const p=id*1.37+.6,cycle=3.3+.37*(id%4),u=((t+p)%cycle)/.17,blink=u<1?1-abs(2*u-1)**2:0,look=floor((t+p*2)/1.9),r=k=>{const q=sin((look+id*7)*12.9898+k*78.233)*43758.5453;return q-floor(q)-.5};
  head.set({blink,gaze:[.13*r(1),.07*r(2)],...mood,open:max(mood.open||0,talk*(.10+.34*abs(sin(t*8.6+p))*(.55+.45*sin(t*2.9+p*3))))});
  m.skull.rotation.set(base[0]+.012*sin(t*1.1+p)+.02*talk*sin(t*4.1+p),base[1]+.018*sin(t*.77+p*2),.010*sin(t*.9+p*1.6),'ZXY');
 }
 self.people.push({live});live(0);
 pose();
 return {feel,root,pose,walk,skull:m.skull,torso:m.torso,limbs:m.limbs,K,hand:k=>m.limbs.find(q=>(q.s>0?'L':'R')===k).hand,height:1.72*size};
}
/* A conical leaf hat, and a beekeeper's hat with its net. In metres, with the head joint at zero. */
function leafHat(){
 const g=new T.Group(),c=new OffscreenCanvas(1024,256),x=c.getContext('2d');x.fillStyle='#e6d3a3';x.fillRect(0,0,1024,256);
 for(let i=0;i<220;i++){x.strokeStyle=`rgba(${150+60*random()|0},${120+50*random()|0},60,${.10+.22*random()})`;x.lineWidth=.8+1.6*random();const a=1024*random();x.beginPath();x.moveTo(a,0);x.lineTo(a+6*(random()-.5),256);x.stroke()}
 for(let i=1;i<16;i++){x.fillStyle='rgba(120,88,40,.42)';x.fillRect(0,i*16,1024,1.6)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const h=new T.Group();g.add(h);
 put(new T.ConeGeometry(.235,.165,72,12,true),new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.86}),0,0,0,h);
 const rim=put(new T.TorusGeometry(.235,.0035,8,90),clay(0xa98246),0,-.0825,0,h);rim.rotation.x=PI/2;
 h.position.set(0,.345,.0);h.rotation.x=.10;
 const strap=clay(0xf3eee2,{roughness:.9});for(const s of [-1,1])tubeOf([v3(s*.125,.27,.0),v3(s*.118,.16,.02),v3(s*.07,.05,.05),v3(0,.022,.068)],.004,strap,g);
 return g;
}
function netHat(){
 const g=new T.Group(),h=new T.Group();g.add(h);h.position.y=.255;
 put(new T.LatheGeometry([[0,.125],[.09,.124],[.118,.10],[.124,.03],[.13,.006],[.225,-.012],[.24,-.02]].map(p=>new T.Vector2(...p)),72),clay(0xe4dabf,{roughness:.9,side:T.DoubleSide}),0,0,0,h);
 const c=new OffscreenCanvas(256,256),x=c.getContext('2d');x.strokeStyle='#14181a';x.lineWidth=5;for(let i=0;i<=256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.moveTo(0,i);x.lineTo(256,i);x.stroke()}
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(26,9);map.anisotropy=8;
 const net=put(new T.LatheGeometry([[.23,-.018],[.225,-.12],[.212,-.24],[.235,-.33]].map(p=>new T.Vector2(...p)),64),new T.MeshStandardMaterial({map,color:0x2a2f31,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false,roughness:.9}),0,0,0,h);net.castShadow=false;net.renderOrder=5;
 return g;
}
