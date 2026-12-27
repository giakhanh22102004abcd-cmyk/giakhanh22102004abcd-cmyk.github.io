/* The people of the films and what they hold. A pose says where the feet stand, where the hands go and where the eyes
   look, in metres and in the frame of the person: x to his left, y up, z to the front. With who, the person is one of
   people.js. Without it, it is the figure of the site's own stroke tour (body-motion.js) in new clothes: only the
   street that was measured (street.js) still asks for that one, and only then are wear.js and face.js loaded. */
const {exp}=Math;
importScripts('/scripts/films/hands.js','/scripts/films/people.js');
self.people=[];
let tailor;
// The hand whose palm looks along face while its thumb points along up.
const basis=(s,face,up,along)=>{const u=v3(...up),n=v3();if(along){const a=v3(...along).normalize();u.addScaledVector(a,-u.dot(a)).normalize();n.crossVectors(a,u).multiplyScalar(s)}else{n.set(...face).normalize();u.addScaledVector(n,-u.dot(n)).normalize()}const x=n.multiplyScalar(-s);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,v3().crossVectors(u,x),u))};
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
 // The hips are lowest when both feet are on the ground and highest over a straight leg.
 return {feet,swing,down:(.025+.017*cos(4*PI*cycle))*k,twist:.10*cos(2*PI*cycle)*k,bow:.05*k};
}
/* The ways of a hand, for one person: tall is how tall he is compared with 1.72 m, hang where his hand hangs, closer
   by how much he moves nearer to a desk than a man with an arm of 58 cm to the wrist. */
function waysOf({root,tall,hang,closer=0}){
 /* How a hand comes to a thing: from hanging down (u 0) to the pose (u 1). swing: metres that a walk moves it. */
 const arm=(k,u,{at,hold=[0,0,0],face,along,up,pole,grip='rest',swing=0,keep=false})=>{
  const s=k==='L'?1:-1,m=(a,b)=>mix(a,b,u),arc=sin(PI*u),from=[s*(hang[0]-hold[2]),hang[1]-hold[0],hang[2]+hold[1]],P=pole||[s*.9,-1,-.15];
  if(along){const a=v3(...along).normalize(),q=v3(...up);q.addScaledVector(a,-q.dot(a)).normalize();face=v3().crossVectors(a,q).multiplyScalar(s).toArray();up=q.toArray()}
  return {at:[m(from[0],at[0])+s*.035*arc,m(from[1],at[1])+.25*abs(swing)*swing,m(from[2],at[2])+.05*arc+swing],hold:hold[3]?[hold[0],hold[1],hold[2],hold[3]*clamp(u)]:hold,face:[m(-s,face[0]),m(0,face[1]),m(0,face[2])],up:[m(0,up[0]),m(0,up[1]),m(1,up[2])],pole:[m(s*.5,P[0]),m(-1,P[1]),m(-.4,P[2])],grip:keep||u>=1?grip:u<=0?'rest':['rest',grip,u]}};
 // Ready ways: a phone that is read, a tablet that is held at its side, fingers on keys, a finger on glass.
 const read=(k,u,{at=[.055,1.335,.365],lean=.24,up=.80,look=.60,...o}={})=>{const s=k==='L'?1:-1;return arm(k,u,{at:[s*at[0],at[1]*tall,at[2]*tall],hold:INPALM,face:[-s*.10,look,-.80],up:[s*lean,up,.60],pole:[s*.95,-1,-.10],grip:'phone',keep:true,...o})};
 const type=(k,lift=0,{x=.105,y=.805,z=.45-closer}={})=>{const s=k==='L'?1:-1;return {at:[s*x,y+lift,z],along:[-s*.16,-.10,1],up:[-s,-.12,0],pole:[s*.75,-.6,-.4],grip:'type'}};
 const tap=(k,at,along,up,o={})=>arm(k,1,{at,hold:TIP,along,up,pole:[(k==='L'?1:-1)*.85,-1,-.10],grip:'touch',...o});
 // Hands that rest: on the thighs of someone who sits, or on a table top.
 const lap=()=>Object.fromEntries([['L',1],['R',-1]].map(([k,s])=>[k,arm(k,1,{at:[s*.150,.600+.35*closer,.350-2.3*closer],along:[-s*.24,-.14,1],up:[-s,.10,0],pole:[s*.8,-.3,-.6],grip:'flat'})]));
 const lay=(k,at,o={})=>{const s=k==='L'?1:-1;return arm(k,1,{at,along:[-s*.34,-.10,1],up:[-s,.10,0],pole:[s*.8,-.6,-.35],grip:'flat',...o})};
 // A point of the room as this person sees it: x to the left, z to the front.
 const here=p=>{const a=root.rotation.y,x=p.x-root.position.x,z=p.z-root.position.z;return [cos(a)*x-sin(a)*z,p.y,sin(a)*x+cos(a)*z]};
 return {arm,read,type,tap,lap,lay,here,closer};
}
async function man({shirt=0x85a0af,trousers=0x2f3c4a,skin=0xc08a66,hair=0x1d1715,hat=null,size=1,...look}={}){
 if(look.who)return actor({hat,size,...look});
 if(!tailor){
  importScripts('/scripts/films/wear.js','/scripts/films/face.js');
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
 const fit=dress(m,{shirt,trousers,skin,hair,...look});barber(m,hair,look);const head=visage(m,{skin,hair,...look});m.tones.skin.color.setHex(skin);m.tones.hair.color.setHex(hair);shoes(m,look.shoes??0x2a2523,look.soles??0x1d2027);
 const done=new Set();m.group.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=!o.material.isMeshBasicMaterial;const q=o.material;if(!q.color||done.has(q))return;done.add(q);if(q!==m.tones.skin&&q.vertexColors&&q.color.getHex()===0xbf8261)q.color.setHex(skin)});
 // The hands: a skin of their own, see hands.js. Whatever a film puts into a hand is added to the same group.
 const flesh=HAND.alive(new T.MeshStandardMaterial({color:fleshOf(skin),vertexColors:true,roughness:.60}));flesh.emissive.copy(flesh.color).multiply(new T.Color(.07,.03,.02));
 await HAND.load();for(const l of m.limbs){l.hand.children.slice().forEach(o=>l.hand.remove(o));l.palm=HAND.hand(l.s,flesh,K);l.palm.scale.setScalar(woman?.93:1);l.hand.add(l.palm)}
 if(hat){hat.scale.multiplyScalar(1/K);m.skull.add(hat)}
 const axis=v3(0,-1,0),local=p=>v3(p[0]/K,p[1]/K+FLOOR,p[2]/K);
 const joint=(a,b,l1,l2,pole)=>{const d=b.clone().sub(a),len=min(d.length(),(l1+l2)*.998);d.normalize();b.copy(a).addScaledVector(d,len);const along=(l1*l1-l2*l2+len*len)/(2*len);pole.addScaledVector(d,-pole.dot(d)).normalize();return a.clone().addScaledVector(d,along).addScaledVector(pole,sqrt(max(0,l1*l1-along*along)))};
 const under=(o,p)=>p.applyQuaternion(o.quaternion).add(o.position);
 /* say: {down, side, fore: how the hips move; bow, twist: the back; turn, nod: the head;
    feet:{L:[x,z,lift,pitch],R}, swing:{L,R}, grip: how far the fingers are bent, or the name of a pose in hands.js;
    hands:{L:{at:[x,y,z],pole,point,roll,grip},R}. at is the wrist and point the way of the fingers. Instead of point
    and roll: up, where the thumb points, with face, where the palm looks, or along, where the fingers point.
    With hold, at is the thing in the hand and hold says where it lies there; its fourth number is how far the thing
    leans from the thumb towards the fingers. up and face then belong to the thing, and the hand turns to fit. */
 let last='';const base=[0,0],id=self.people.length;
 function pose(say={}){
  const same=JSON.stringify(say);if(same===last)return;last=same;const joints=[];
  const {side=say.feet||(say.down||0)>.2?0:-.014,fore=0,bow=0,twist=0,turn=0,nod=0,grip=.36}=say;
  // A shorter person sits on the same chair.
  const down=(say.down||0)>.2?say.down-1.435*(.655-K):say.down||0;
  m.pelvis.position.set(side/K,.135-down/K,fore/K);m.torso.position.copy(m.pelvis.position);
  m.pelvis.rotation.set(.04,twist*.35,0,'ZYX');m.torso.rotation.set(bow,twist,0,'ZYX');
  m.skull.position.set(0,.945,.010);base[0]=nod-bow*.6;base[1]=turn-twist*.5;m.skull.rotation.set(...base,0,'ZXY');
  for(const {s,arm,forearm,hand,leg,shin,foot,palm} of m.limbs){
   const k=s>0?'L':'R',f=say.feet?.[k]||(s>0?[.112,.050,0,0,.10]:[-.100,-.006,0,0,-.04]),hip=under(m.pelvis,v3(s*.147,-.006,0)),toe=f[3]||0;
   const ankle=v3(f[0]/K,FLOOR+.129*cos(toe)+(f[2]||0)/K+.2*max(0,sin(toe)),f[1]/K),kneePole=v3(s*.1,0,1),knee=joint(hip,ankle,.675,.65,kneePole);
   m.bone(leg,hip,knee);m.bone(shin,knee,ankle);foot.position.copy(ankle);foot.rotation.set(toe,s*.1+(f[4]||0),0,'ZXY');
   const shoulder=under(m.torso,v3(s*(woman?.255:.285),.735,.012)),h=say.hands?.[k];let wrist,elbow,fingers,elbowPole;
   let turned=null;if(h?.up){turned=basis(s,h.face,h.up,h.along);if(h.hold?.[3])turned.multiply(new T.Quaternion().setFromAxisAngle(v3(1,0,0),-h.hold[3]))}
   if(h){wrist=local(h.at);if(h.hold)wrist.sub(v3(-s*h.hold[2],-h.hold[0],h.hold[1]).multiplyScalar(1/K).applyQuaternion(turned));elbowPole=v3(...(h.pole||[s*.45,-1,-.4]));elbow=joint(shoulder,wrist,.48,.412,elbowPole);fingers=h.point?v3(...h.point).normalize():wrist.clone().sub(elbow).normalize()}
   else{const w=say.swing?.[k]||0,flex=.24+.42*S(-.10,.42,w);elbow=shoulder.clone().addScaledVector(v3(s*.21,-cos(w-.07),sin(w-.07)).normalize(),.48);wrist=elbow.clone().addScaledVector(v3(s*mix(.02,-.13,S(0,.4,w)),-cos(w+flex),sin(w+flex)).normalize(),.412);fingers=wrist.clone().sub(elbow).normalize();elbowPole=elbow.clone().sub(shoulder.clone().add(wrist).multiplyScalar(.5));if(elbowPole.lengthSq()<1e-5)elbowPole.set(0,0,-1);elbowPole.normalize()}
   joints.push({hip,knee,ankle,kneePole,shoulder,elbow,wrist,elbowPole,hand:hand.quaternion});
   m.bone(arm,shoulder,elbow);m.bone(forearm,elbow,wrist);hand.position.copy(wrist);hand.quaternion.setFromUnitVectors(axis,fingers);hand.rotateY(h?.roll??-s*.28);if(turned)hand.quaternion.copy(turned);const reach=wrist.clone().sub(elbow).normalize().applyQuaternion(hand.quaternion.clone().invert());palm.shape(h?.grip??grip,[-reach.y,reach.z,-s*reach.x]);
  }
  const lean=joints[0].knee.clone().sub(joints[0].hip).normalize();fit(joints,{seated:S(.30,.78,1+lean.y),bow});
 }
 /* What a living face does by itself: it blinks, looks about a little and never stands quite still.
    mood: smile, worry, open; talk: 0..1. */
 let mood={},talk=0;const feel=(o={},t=0)=>{mood=o;talk=t};
 function live(t){
  if(!root.visible)return;const p=id*1.37+.6,cycle=3.3+.37*(id%4),u=((t+p)%cycle)/.17,blink=u<1?1-abs(2*u-1)**2:0,look=floor((t+p*2)/1.9),r=k=>{const q=sin((look+id*7)*12.9898+k*78.233)*43758.5453;return q-floor(q)-.5};
  head.set({blink,gaze:[.13*r(1),.07*r(2)],...mood,open:max(mood.open||0,talk*(.10+.34*abs(sin(t*8.6+p))*(.55+.45*sin(t*2.9+p*3))))});
  m.skull.rotation.set(base[0]+.012*sin(t*1.1+p)+.02*talk*sin(t*4.1+p),base[1]+.018*sin(t*.77+p*2),.010*sin(t*.9+p*1.6),'ZXY');head.neck();
 }
 self.people.push({live,skull:m.skull});live(0);
 pose();
 const {arm,read,type,tap,lap,lay,here}=waysOf({root,tall:K/.655,hang:[(woman?.362:.392)*K,1.303*K,.085*K]});
 return {arm,read,type,tap,lap,lay,here,feel,root,pose,walk,skull:m.skull,torso:m.torso,limbs:m.limbs,K,hand:k=>m.limbs.find(q=>(q.s>0?'L':'R')===k).hand,height:1.72*size};
}
/* Phones and tablets with the measures of real ones: glass in front, a metal frame, lenses on the back. x runs to the
   right of the picture, y up, z out of it. k makes one large, for the copy that is shown to the viewer: that one stands
   straight in the picture, like a page, and never at an angle. */
const PHONE=[.072,.150,.0080],TABLET=[.252,.178,.0066];
function device(map,[w,h,d]=PHONE,{k=1,shell=0x3a4046,glow=1}={}){
 const g=new T.Group(),q=k===1?g:group(g),small=min(w,h),r=w<h?.0118:.0125,bez=w<h?.0027:.0068,steel=new T.MeshStandardMaterial({color:shell,metalness:.72,roughness:.34}),black=new T.MeshPhysicalMaterial({color:0x06080a,roughness:.22,clearcoat:.6,clearcoatRoughness:.10,envMapIntensity:.30}),rear=new T.MeshPhysicalMaterial({color:shell,roughness:.42,metalness:.15,clearcoat:.35,clearcoatRoughness:.35});
 q.scale.setScalar(k);black.userData.env=true;
 const body=put(slab(w,h,d,r),steel,0,0,0,q);put(pane(w-.0011,h-.0011,r-.0005),black,0,0,d/2+.00012,q);
 const screen=put(pane(w-2*bez,h-2*bez,r-bez*.9),new T.MeshBasicMaterial({map,color:new T.Color(glow,glow,glow),toneMapped:false}),0,0,d/2+.00030,q);screen.castShadow=screen.receiveShadow=false;
 const back=put(pane(w-.0014,h-.0014,r-.0006),rear,0,0,-d/2-.00012,q);back.rotation.y=PI;
 const lens=(x,y,s)=>{for(const [R,t,m] of [[s,.0016,steel],[s*.80,.0019,black]]){const c=put(new T.CylinderGeometry(R,R,t,28),m,x,y,-d/2-t/2,q);c.rotation.x=PI/2}};
 if(w<h){put(rbox(.0325,.0345,.0016,.0075),rear,w/2-.0205,h/2-.0215,-d/2-.0008,q);for(const [x,y] of [[-.0072,.0078],[-.0072,-.0078],[.0074,0]])lens(w/2-.0205+x,h/2-.0215+y,.0063);if(k===1)put(new T.CircleGeometry(.0018,20),black,0,h/2-bez-.0044,d/2+.00045,q);
  for(const [s,y,l] of [[1,.018,.016],[-1,.030,.010],[-1,.014,.010]])put(rbox(.0011,l,.0026,.0005),steel,s*(w/2+.0003),y,0,q)}
 else{lens(w/2-.016,h/2-.016,.0056);put(new T.CircleGeometry(.0013,16),lit(0x14181c),0,h/2-bez*.5,d/2+.00045,q)}
 g.traverse(o=>{if(o.isMesh&&o!==screen){o.castShadow=o.receiveShadow=true}});
 g.userData={body,screen,map,flat:k!==1};if(k!==1){facing.push(g);g.traverse(o=>{o.castShadow=o.receiveShadow=false})}
 return g;
}
/* The strip over a page on a phone: the time, the network and the battery beside the hole of the camera. Returns its height. */
const statusBar=(x,w,h,{time='08:12',ink='#20262b',back}={})=>{
 const H=h*.047,u=w/390,y=H*.60;x.save();if(back){x.fillStyle=back;x.fillRect(0,0,w,H)}x.fillStyle=x.strokeStyle=ink;x.font=`600 ${15.5*u}px Inter,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(time,52*u,y+.5*u);
 for(let i=0;i<4;i++){x.beginPath();x.roundRect(w-(97-i*4.6)*u,y+(5-2.6*(i+1))*u,3.2*u,2.6*(i+1)*u,.9*u);x.fill()}
 x.lineWidth=2*u;x.lineCap='round';for(const r of [4,8]){x.beginPath();x.arc(w-64*u,y+4.6*u,r*u,PI*1.25,PI*1.75);x.stroke()}x.beginPath();x.arc(w-64*u,y+3.6*u,1.5*u,0,2*PI);x.fill();
 x.globalAlpha=.45;x.lineWidth=1.1*u;x.beginPath();x.roundRect(w-47*u,y-5.6*u,22.5*u,11.2*u,3.4*u);x.stroke();x.beginPath();x.roundRect(w-23.2*u,y-1.9*u,1.7*u,3.8*u,.8*u);x.fill();x.globalAlpha=1;x.beginPath();x.roundRect(w-45.2*u,y-3.8*u,15.5*u,7.6*u,1.9*u);x.fill();x.restore();return H};
// The page itself, under the strip: k is how far it is scrolled, in parts of what does not fit.
const pageUnder=(x,w,h,im,{k=0,...o}={})=>{const top=statusBar(x,w,h,o),tall=im.height*w/im.width;x.save();x.beginPath();x.rect(0,top,w,h-top);x.clip();x.drawImage(im,0,top-max(0,tall-(h-top))*k,w,tall);x.restore()};
/* Puts a thing into a hand. at: its middle, seen from the wrist: towards the fingers, towards the thumb, out of the palm.
   roll turns it from lying along the thumb to lying along the fingers. */
function give(m,k,thing,[a,b,c,lean=0],roll=lean){const s=k==='L'?1:-1;thing.scale.multiplyScalar(1/m.K);thing.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v3(0,-s,0),v3(0,0,1),v3(-s,0,0)));thing.rotateZ(-s*roll);thing.position.set(-s*c,-a,b).multiplyScalar(1/m.K);m.hand(k).add(thing);return thing}
/* From one way of holding to another, and a point on the glass of what the other hand holds: x to the right, y up. */
const between=(p,q,u)=>{if(u<=0)return p;if(u>=1)return q;const m=n=>Array.from({length:max(p[n].length,q[n].length)},(_,i)=>mix(p[n][i]||0,q[n][i]||0,u));return {at:m('at'),hold:m('hold'),face:m('face'),up:m('up'),pole:m('pole'),grip:[p.grip,q.grip,u]}};
const onGlass=(h,x,y,lift=0)=>{const n=v3(...h.face).normalize(),u=v3(...h.up);u.addScaledVector(n,-u.dot(n)).normalize();const r=v3().crossVectors(u,n);return v3(...h.at).addScaledVector(r,x).addScaledVector(u,y).addScaledVector(n,.004+lift).toArray()};
/* The view on the glass that someone holds, from close by and nearly as he sees it himself. side and over: how far the
   view leaves the middle of the glass to the right and to the top, as angles. lay: how much of its slant the thing keeps. */
const onto=(thing,{far=.42,side=0,over=.12,lay=.3,dx=0,dy=0,...rest}={})=>{
 thing.updateWorldMatrix(true,false);const q=thing.getWorldQuaternion(new T.Quaternion()),[r,u,n]=[v3(1,0,0),v3(0,1,0),v3(0,0,1)].map(p=>p.applyQuaternion(q)),at=thing.getWorldPosition(v3()).addScaledVector(r,dx).addScaledVector(u,dy);
 const d=n.addScaledVector(r,Math.tan(side)).addScaledVector(u,Math.tan(over)).normalize(),right=v3(0,1,0).cross(d).normalize(),up=d.clone().cross(right);
 return {at:at.toArray(),far,tilt:Math.asin(d.y),turn:Math.atan2(d.x,d.z),roll:-Math.atan2(u.dot(right),u.dot(up))*(1-lay),lens:30,soft:.013,...rest}};
// Where things lie in a hand, seen from the wrist: the tip of the first finger, and between finger and thumb.
const tipOf=(n,i,back=0,soft=0)=>{const q=HAND.bones(HAND.poses[n])[i][2];return q.to.map((x,k)=>x-back*q.dir[k]+soft*q.palm[k])},TIP=tipOf('touch',0,.0042,.0052),PINCH=tipOf('pinch',0,.006,.005).map((q,i)=>(q+tipOf('pinch',4,.007,.006)[i])/2);
const INPALM=[.1031,.0429,.0320,.40],ATEDGE=[.1862,.0561,.0300]; // a phone in one hand, a tablet held at its side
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
 g.userData.sinks=.068;return g;
}
function netHat(){
 const g=new T.Group(),h=new T.Group();g.add(h);h.position.y=.255;
 put(new T.LatheGeometry([[0,.125],[.09,.124],[.118,.10],[.124,.03],[.13,.006],[.225,-.012],[.24,-.02]].map(p=>new T.Vector2(...p)),72),clay(0xe4dabf,{roughness:.9,side:T.DoubleSide}),0,0,0,h);
 const c=new OffscreenCanvas(256,256),x=c.getContext('2d');x.strokeStyle='#14181a';x.lineWidth=5;for(let i=0;i<=256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.moveTo(0,i);x.lineTo(256,i);x.stroke()}
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(26,9);map.anisotropy=8;
 const net=put(new T.LatheGeometry([[.23,-.018],[.225,-.12],[.212,-.24],[.235,-.33]].map(p=>new T.Vector2(...p)),64),new T.MeshStandardMaterial({map,color:0x2a2f31,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false,roughness:.9}),0,0,0,h);net.castShadow=false;net.renderOrder=5;
 g.userData.sinks=.040;return g;
}
