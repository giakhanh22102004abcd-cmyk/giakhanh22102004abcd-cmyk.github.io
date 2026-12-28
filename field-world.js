/* The live 3D garden of the four-step story, drawn by a dedicated worker. field.js owns the
   story (which step, the camera flight) and sends one message per frame: where the camera
   looks from, and how strongly each step's own effect shows. */
'use strict';
const revision=new URL(self.location.href).search;
// A path from the top folder of the site, as the films write it, is found wherever the site stands.
{const get=self.fetch.bind(self),top=new URL('.',self.location.href).href;self.fetch=(url,o)=>get(typeof url==='string'&&url[0]==='/'?top+url.slice(1)+revision:url,o)}
importScripts('world-kit.js'+revision,'durian-model.js'+revision,'hive-model.js'+revision,'scripts/films/places.js'+revision);
// What places.js needs besides: the live scene has less grass than a film.
const orbit=true,mix=(a,b,t)=>a+(b-a)*t,S=(a,b,t)=>{t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t)};

const FAR=26;
const MINT=0x7ff0c8,BASE=-2.12;
let renderer,scene,camera,lights,garden,width=0,height=0,shaded=0;
const steel=new T.MeshStandardMaterial({color:0x9fb0b4,roughness:.38,metalness:.55});
const shell=new T.MeshStandardMaterial({color:0xeef4f2,roughness:.42});
const dark=new T.MeshStandardMaterial({color:0x0c1518,roughness:.16,metalness:.3});
const glow=(color,power=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power)});
// Light that adds to what is behind it. Black adds nothing, so a colour can fade out to black.
const ray=options=>new T.MeshBasicMaterial({transparent:true,blending:2,depthWrite:false,side:T.DoubleSide,toneMapped:false,...options});
const part=(geometry,material,x=0,y=0,z=0)=>{const m=new T.Mesh(geometry,material);m.position.set(x,y,z);return m};
const rod=(a,b,r,material)=>{
 const m=new T.Mesh(new T.CylinderGeometry(r,r,1,10),material),d=b.clone().sub(a),l=d.length();
 m.position.copy(a).add(b).multiplyScalar(.5);m.scale.y=l;m.quaternion.setFromUnitVectors(v3(0,1,0),d.divideScalar(l));
 return m;
};

/* A camera mast the way it would stand in an orchard, about one unit to the metre. A base plate
   sits on four anchor bolts in a concrete footing and is stiffened by gussets. The tube carries a
   sealed box for the battery and the charge controller, the camera on a clamp with a swivel, and the
   solar panel on top, where nothing shades it. The panel leans 16 degrees, close to the latitude of
   Da Nang. Every cable makes a loop below its gland, so that rain drips off. +z points to the tree. */
const TUBE=.036;
const ball=(r,material,x,y,z)=>part(new T.RoundedBoxGeometry(2*r,2*r,2*r,5,r),material,x,y,z);
const bolt=(x,y,z,r=.012)=>{const m=part(new T.CylinderGeometry(r,r,.8*r,6),steel,x,y,z);m.rotation.y=x*9+z*5;return m};
const cable=(points,r=.0075)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>v3(...q))),points.length*9,r,8),rubber);
const rubber=new T.MeshStandardMaterial({color:0x14191b,roughness:.62});
const concrete=new T.MeshStandardMaterial({color:0xa7a294,roughness:.96}),casing=new T.MeshStandardMaterial({color:0xcfd6d3,roughness:.55});
function gusset(angle,wide,tall,y){
 const t=.005,a=TUBE-.004,b=a+wide,xyz=[],ix=[0,1,2,3,5,4,0,3,4,0,4,1,1,4,5,1,5,2,2,5,3,2,3,0];
 for(const z of [t,-t])xyz.push(a,0,z,b,0,z,a,tall,z);
 const g=geometry(xyz,Array(18).fill(1),ix),q=new T.PlaneGeometry();q.deleteAttribute('uv');q.deleteAttribute('normal');
 // Flat faces: every triangle gets corners of its own.
 const flat=[];for(const k of ix)flat.push(...xyz.slice(3*k,3*k+3));
 q.setAttribute('position',new Attribute(new Float32Array(flat),3));q.setIndex([...Array(ix.length).keys()]);q.computeVertexNormals();
 const m=part(q,steel,0,y,0);m.rotation.y=angle;return m;
}
function lookout(tall){
 const post=new T.Group(),head=new T.Group(),floor=-tall+.05; // the top of the footing
 const footing=part(new T.RoundedBoxGeometry(.38,.2,.38,2,.012),concrete,0,floor-.1,0);post.add(footing);
 post.add(part(new T.RoundedBoxGeometry(.25,.014,.25,2,.003),steel,0,floor+.029,0));
 for(const x of [-.094,.094])for(const z of [-.094,.094]){
  post.add(part(new T.CylinderGeometry(.0068,.0068,.085,10),steel,x,floor+.035,z));
  post.add(part(new T.CylinderGeometry(.018,.018,.004,18),steel,x,floor+.038,z),bolt(x,floor+.046,z,.0135),bolt(x,floor+.016,z,.0135));
 }
 for(let i=0;i<4;i++)post.add(gusset(i*PI/2,.062,.115,floor+.036));
 post.add(part(new T.CylinderGeometry(TUBE,TUBE,tall-.086,26),steel,0,(floor+.036)/2,0));
 const weld=part(new T.TorusGeometry(TUBE+.001,.0045,8,30),steel,0,floor+.038,0);weld.rotation.x=PI/2;post.add(weld);
 // A two-piece clamp with a bolt on each side.
 const clamp=y=>{
  post.add(part(new T.CylinderGeometry(TUBE+.007,TUBE+.007,.045,26),steel,0,y,0));
  for(const x of [-1,1]){post.add(part(new T.BoxGeometry(.026,.045,.02),steel,x*(TUBE+.018),y,0));const b=part(new T.CylinderGeometry(.005,.005,.042,8),steel,x*(TUBE+.021),y,0),n=part(new T.CylinderGeometry(.0095,.0095,.008,6),steel,x*(TUBE+.021),y,.018);b.rotation.x=n.rotation.x=PI/2;post.add(b,n)}
 };
 // The box hangs on two clamps. Hinges on one side, a lock on the other, cable glands below.
 const BOX=-1.12,back=-(TUBE+.092);
 for(const y of [BOX+.1,BOX-.1]){clamp(y);post.add(part(new T.BoxGeometry(.05,.03,.03),steel,0,y,-(TUBE+.014)))}
 post.add(part(new T.RoundedBoxGeometry(.25,.33,.13,4,.012),casing,0,BOX,back));
 post.add(part(new T.RoundedBoxGeometry(.262,.342,.018,3,.008),casing,0,BOX,back-.068));
 for(const y of [-.1,.1]){const h=part(new T.CylinderGeometry(.007,.007,.045,10),steel,.133,BOX+y,back-.064);post.add(h)}
 const lock=part(new T.CylinderGeometry(.013,.013,.01,16),dark,-.1,BOX,back-.079);lock.rotation.x=PI/2;post.add(lock);
 const gland=(x,z)=>{post.add(part(new T.CylinderGeometry(.0165,.0165,.012,6),rubber,x,BOX-.171,z),part(new T.CylinderGeometry(.0125,.0135,.022,14),rubber,x,BOX-.187,z))};
 gland(-.06,back+.01);gland(.06,back+.01);
 // The camera: clamp, arm, swivel, body with a sun shield.
 const ARM=-.36;
 clamp(ARM);post.add(rod(v3(0,ARM,TUBE),v3(0,ARM,.275),.0135,steel));
 const flange=part(new T.CylinderGeometry(.031,.031,.012,20),steel,0,ARM,TUBE+.011);flange.rotation.x=PI/2;post.add(flange);
 const body=new T.Group();
 body.add(part(new T.RoundedBoxGeometry(.19,.18,.42,4,.05),shell,0,0,.02));
 body.add(part(new T.RoundedBoxGeometry(.235,.022,.56,3,.01),shell,0,.112,.07));
 for(const x of [-.112,.112])body.add(part(new T.RoundedBoxGeometry(.014,.085,.5,2,.006),shell,x,.074,.05));
 const front=(r,h,m,z)=>{const c=part(new T.CylinderGeometry(r,r,h,32),m,0,0,z);c.rotation.x=PI/2;body.add(c);return c};
 front(.082,.02,dark,.235);front(.05,.03,steel,.24);front(.041,.034,dark,.242);
 front(.017,.036,glow(0x5fb7ff,1.4),.243);
 for(let i=0;i<10;i++){const a=i/10*2*PI,d=part(new T.CylinderGeometry(.0065,.0065,.006,8),glow(0xff5a4a,1.1),.066*cos(a),.066*sin(a),.246);d.rotation.x=PI/2;body.add(d)}
 const lamp=part(new T.CylinderGeometry(.011,.011,.008,12),glow(MINT,1.6),.062,-.066,.232);lamp.rotation.x=PI/2;body.add(lamp);
 const tail=part(new T.CylinderGeometry(.014,.016,.03,14),rubber,0,-.04,-.205);tail.rotation.x=PI/2;body.add(tail);
 body.scale.setScalar(.82);body.position.set(0,.125,.03);head.add(body);
 head.add(ball(.026,steel,0,0,0),part(new T.CylinderGeometry(.013,.013,.05,14),steel,0,.032,0),part(new T.RoundedBoxGeometry(.075,.01,.1,2,.003),steel,0,.055,.02));
 head.position.set(0,ARM,.29);post.add(head);
 // The panel on its tilt bracket, turned to the light.
 const panel=new OffscreenCanvas(240,160),ink=panel.getContext('2d');
 ink.fillStyle='#0b2347';ink.fillRect(0,0,240,160);
 for(let i=0;i<9;i++)for(let j=0;j<4;j++){ink.fillStyle=(i+j)%2?'#123264':'#0f2d5b';ink.fillRect(7+i*25.4,7+j*37.2,22.6,34.4);ink.strokeStyle='#9db9d844';ink.lineWidth=.8;for(const k of [.33,.66]){ink.beginPath();ink.moveTo(7+(i+k)*25.4,7+j*37.2);ink.lineTo(7+(i+k)*25.4,41.4+j*37.2);ink.stroke()}}
 const cells=new T.CanvasTexture(panel);cells.colorSpace=T.SRGBColorSpace;cells.anisotropy=4;
 const solar=new T.Group(),lean=16*PI/180;
 post.add(part(new T.CylinderGeometry(TUBE+.006,TUBE+.006,.07,26),steel,0,-.02,0),part(new T.CylinderGeometry(.02,.02,.06,16),steel,0,.035,0),part(new T.RoundedBoxGeometry(.07,.05,.05,2,.005),steel,0,.075,0));
 solar.add(part(new T.BoxGeometry(.64,.026,.43),steel,0,.052,0));
 const face=part(new T.PlaneGeometry(.60,.39),new T.MeshStandardMaterial({map:cells,roughness:.16,metalness:.2}),0,.0655,0);face.rotation.x=-PI/2;solar.add(face);
 for(const x of [-.17,.17])solar.add(part(new T.BoxGeometry(.03,.022,.40),steel,x,.028,0));
 solar.add(part(new T.BoxGeometry(.40,.022,.03),steel,0,.008,0),part(new T.RoundedBoxGeometry(.09,.02,.06,2,.004),rubber,.0,.03,-.13));
 solar.position.y=.10;solar.rotation.order='YXZ';solar.rotation.x=lean;post.add(solar);
 return {post,head,body,solar,box:[BOX,back]};
}
/* The cables, once the mast and the camera have their direction: down the tube, tied every quarter
   of a metre, and from below into the box. */
function wires({post,body,box:[BOX,back]}){
 post.updateMatrixWorld(true);
 const from=(o,x,y,z)=>{const q=post.worldToLocal(o.localToWorld(v3(x,y,z)));return [q.x,q.y,q.z]},side=TUBE+.008;
 const run=(x,low)=>[[x*side,-.60,-.02*abs(x)],[x*side,-.80,-.02],[x*side,low+.05,-.02]];
 const a=from(body,0,-.04,-.215),b=from(body,0,-.075,-.29);
 post.add(cable([a,b,[.05,-.47,.02],...run(1,BOX-.12),[.052,BOX-.24,-.05],[.06,BOX-.275,back+.02],[.06,BOX-.235,back+.01],[.06,BOX-.18,back+.01]]));
 post.add(cable([[0,.115,-.13],[-.03,.06,-.10],[-.045,-.03,-.045],...run(-1,BOX-.12).map(([x,y,z])=>[x,y+(y===-.60?.3:0),z]),[-.052,BOX-.24,-.05],[-.06,BOX-.275,back+.02],[-.06,BOX-.235,back+.01],[-.06,BOX-.18,back+.01]]));
 for(let y=-.62;y>BOX+.2;y-=.22){const t=part(new T.TorusGeometry(TUBE+.0125,.0032,6,28),rubber,0,y,-.002);t.rotation.x=PI/2;post.add(t)}
}
/* What the camera sees: four faint walls of light, their edges and a frame round the leaf. */
function beam(){
 const g=new T.PlaneGeometry(),root=new T.Group(),near=.04,wide=.62,tall=.5;
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]],xyz=[],rgb=[],ix=[];
 corners.forEach(([x,y])=>{xyz.push(x*near,y*near,0,x*wide/2,y*tall/2,1);rgb.push(.2,.46,.36,.03,.07,.055)});
 for(let i=0;i<4;i++){const a=2*i,b=2*((i+1)%4);ix.push(a,b,b+1,a,b+1,a+1)}
 g.deleteAttribute('uv');g.deleteAttribute('normal');
 g.setAttribute('position',new Attribute(new Float32Array(xyz),3));g.setAttribute('color',new Attribute(new Float32Array(rgb),3));g.setIndex(ix);
 const walls=ray({vertexColors:true}),lines=ray({color:MINT});
 root.add(new T.Mesh(g,walls));
 const frame=new T.Group();
 for(const [x,y] of corners){
  const c=v3(x*wide/2,y*tall/2,0);
  frame.add(rod(c,c.clone().add(v3(-x*.13,0,0)),.0055,lines),rod(c,c.clone().add(v3(0,-y*.13,0)),.0055,lines));
 }
 root.add(frame);
 return {root,frame,show(k){root.visible=k>.01;walls.color.setScalar(.62*k);lines.color.setHex(MINT).multiplyScalar(k)}};
}

async function build(level){
 const root=new T.Group(),rich=level>2;
 // The orchard goes on all round: the same photograph as behind the films, far away and out of focus, and the ground that runs up
 // to it (places.js). A path is trodden from the front to the hives. There, under the trees and under the hives no grass grows.
 const middle=v3(1.3,0,-.1),track=x=>1.12+.24*sin(x*1.15+.5);
 const spots=[[-.12,-.24,.34],[3.02,-1.32,.28],[1.42,-1.6,.24],[2.72,.72,.46],[3.72,.12,.40],[1.72,1.02,.16]];
 const bare=(x,z)=>{
  x+=middle.x;z+=middle.z;
  return x>-1.9&&x<3.5&&abs(z-track(x))<.15||spots.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r);
 };
 const orchard=new T.Group(),eye2=new T.Vector2(0,-1);orchard.position.set(middle.x,BASE,middle.z);
 await outdoors(orchard,{plate:2,radius:FAR,copies:6,tile:13,eye:eye2,bump:rich,near:7,blades:0,tufts:rich?17000:8000,height:.17,bare,flowers:rich?150:80,soil:['#4c5e2b','#5b6835','#3e5126','#69703c'],tint:[0x71953a,0x548632,0x88a042,0x447236,0xa5a24e]});
 const floorAt=()=>BASE;
 {// The trodden places are painted once and laid over the ground: earth, small stones, old leaves.
  const SIDE=9,c=new OffscreenCanvas(1152,1152),ink=c.getContext('2d'),u=1152/SIDE,X=x=>(x-middle.x+SIDE/2)*u,Z=z=>(z-middle.z+SIDE/2)*u;
  ink.filter='blur(9px)';ink.lineCap=ink.lineJoin='round';ink.strokeStyle='#6f5b3bd9';ink.lineWidth=.34*u;ink.beginPath();for(let x=-1.85;x<=3.45;x+=.1)ink.lineTo(X(x),Z(track(x)));ink.stroke();
  for(const [a,b,q] of spots){ink.fillStyle='#4c3b25e6';ink.beginPath();ink.ellipse(X(a),Z(b),q*u*1.2,q*u*1.05,a,0,2*PI);ink.fill()}
  ink.filter='none';for(let i=0,n=0;i<30000&&n<2400;i++){const x=SIDE*(random()-.5),z=SIDE*(random()-.5);if(!bare(x,z))continue;n++;ink.globalAlpha=.35+.5*random();ink.fillStyle=['#8d7850','#a89064','#59462b','#3d2f1c','#9a6f38'][floor(5*random())];ink.beginPath();ink.ellipse((x+SIDE/2)*u,(z+SIDE/2)*u,1+4.5*random()**2,.8+2.4*random()**2,PI*random(),0,2*PI);ink.fill()}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const worn=new T.Mesh(new T.PlaneGeometry(SIDE,SIDE),new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:1,envMapIntensity:.25}));worn.rotation.x=-PI/2;worn.position.y=.004;worn.receiveShadow=true;orchard.add(worn);
 }
 const slab=new T.MeshStandardMaterial({color:0x7c7466,roughness:.95});
 for(let i=0;i<13;i++){
  const x=-1.7+i*.41+.07*random(),z=track(x)+.05*(random()-.5),r=.085+.05*random();
  const s=part(new T.CylinderGeometry(r,r*1.1,.05,9),slab,x,floorAt(x,z)+.012,z);
  s.scale.z=.72;s.rotation.y=random()*3;s.castShadow=s.receiveShadow=true;root.add(s);
 }

 // Three trees. The first one carries the leaf with brown spots.
 const m=await durianModel(),[grove,...finder]=m.group.children,[leaf,canopy]=grove.children;
 finder.forEach(o=>{o.visible=false});
 leaf.children.forEach((o,i)=>{o.visible=i===0||i===2||i===3});
 addFruit(canopy);
 const tree=new T.Group();tree.add(m.group);tree.position.set(0,floorAt(-.12,-.24)-BASE-.02,0);root.add(tree);
 const more=rich?[[3.02,-1.32,.84,2.3],[1.42,-1.6,.62,4.1]]:[[3.02,-1.32,.84,2.3]];
 const others=more.map(([x,z,size,turn])=>{
  const t=new T.Group(),c=canopy.clone();c.position.set(.12,0,.24);t.add(c);
  t.scale.setScalar(size);t.rotation.y=turn;t.position.set(x,floorAt(x,z)-BASE*size-.03,z);root.add(t);return t;
 });
 const SIZE=.25,stem=PETIOLE.clone().multiplyScalar(leaf.scale.x).applyQuaternion(leaf.quaternion).add(leaf.position);
 const spot=onLeaf(leaf,.73,.585).add(onLeaf(leaf,.27,.6)).multiplyScalar(.5),turn=leaf.rotation.z,at=v3();
 const sway=(t,face)=>{
  m.tick(t,-t*.3);
  grove.position.set(0,0,0);grove.rotation.set(0,-.15,0);grove.scale.setScalar(1);
  leaf.scale.setScalar(SIZE);leaf.rotation.set(.1+.04*sin(t*.9),.15+.04*sin(t*.7)+face,turn+.025*sin(t*1.1));
  leaf.position.copy(stem).sub(at.copy(PETIOLE).multiplyScalar(SIZE).applyQuaternion(leaf.quaternion));
 };
 sway(0,0);root.updateMatrixWorld(true);thinLeaves(grove);

 // The hives. The first one has a microphone and a recorder.
 const h=self.buildHiveModel(T),box=h.group.children[0],parts=[...box.children];
 h.tick(0,.33);
 box.position.set(0,0,0);box.rotation.set(0,0,0);box.scale.setScalar(1);
 parts[22].visible=false;for(const i of [23,24,26,27])parts[i].visible=false;
 // The dark patch that the model paints behind the microphone: here the sun throws the shadow.
 box.traverse(o=>{const p=o.geometry?.parameters;if(p&&(p.width===.46&&p.height===.69||p.width===.837))o.visible=false});
 parts.slice(28).forEach(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&abs(o.position.y+.68)<.02)o.scale.setScalar(0)});
 const house=(object,x,z,size,angle)=>{const g=new T.Group();g.add(object);g.scale.setScalar(size);g.rotation.y=angle;g.position.set(x,floorAt(x,z)+1.13*size,z);root.add(g);return g};
 const plain=new T.Group();for(const i of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17])plain.add(parts[i].clone());
 const hive=house(box,2.72,.72,.5,-.3),second=house(plain,3.72,.12,.45,-.62);
 let screen;box.traverse(o=>{if(o.geometry?.parameters?.width===1.302)screen=o});
 // Bees: most of them near the first hive. Far away their fur cannot be seen.
 const bee=parts[25];bee.children[4]&&(bee.children[4].visible=false);
 const swarm=Array.from({length:rich?6:4},(_,k)=>{const b=k?bee.clone():bee;if(k)box.add(b);return {b,wings:b.children.slice(0,2),k}});
 const buzz=(t,near)=>{
  for(const {b,wings,k} of swarm){
   const s=k%2?1:-1,q=t*(.4+.06*k)*s+k*2.1,r=1.24+.2*(k%3);
   // They pass above the recorder or beside it, never in front of its screen.
   b.visible=true;b.position.set(r*cos(q),.62+.2*(k%3)+.1*sin(q*2.6+k)-.75*cos(q)**2,.25+r*sin(q)*.72);
   b.rotation.set(.14*sin(t*2+k),Math.atan2(cos(q)*s,sin(q)*s),.09*sin(t*3+k),'YXZ');
   b.scale.setScalar(.054+.08*(1-near));
   wings.forEach((w,j)=>{w.rotation.x=(j?1:-1)*(.55+.8*sin(t*62+k));w.rotation.z=.05+.2*cos(t*62+k)});
  }
 };

 // The camera on its post looks at the leaf.
 const eye=lookout(2.45),lens=v3();
 eye.post.position.set(1.72,floorAt(1.72,1.02)+2.45,1.02);root.add(eye.post);
 root.updateMatrixWorld(true);
 const target=leaf.localToWorld(spot.clone());
 // The mast turns its arm to the tree, the panel keeps facing the light, the swivel does the rest.
 eye.post.rotation.y=Math.atan2(target.x-1.72,target.z-1.02);eye.solar.rotation.y=.12-eye.post.rotation.y;
 root.updateMatrixWorld(true);eye.head.lookAt(target.clone().add(v3(0,-.125,0)));wires(eye);root.updateMatrixWorld(true);
 eye.body.localToWorld(lens.set(0,0,.26));
 const light=beam(),reach=lens.distanceTo(target);
 light.root.position.copy(lens);light.root.lookAt(target);light.root.children[0].scale.z=reach;light.frame.position.z=reach;root.add(light.root);

 // Rings of sound spread from the recorder.
 const waves=[0,1,2].map(i=>{const w=new T.Mesh(new T.TorusGeometry(1,.0085,6,72),ray({color:MINT,blending:1}));w.userData.k=i/3;root.add(w);return w});
 soften(root,.5);
 for(const w of [light.root,...waves])w.traverse(o=>{o.castShadow=o.receiveShadow=false});
 root.add(orchard);
 // The hives are pale wood. In this light they need to be a little darker.
 for(const g of [box,plain])g.traverse(o=>{for(const q of [].concat(o.material||[]))if(q.isMeshStandardMaterial&&!q.userData.calm){q.userData.calm=true;q.color.multiplyScalar(.86)}});

 const place=(o,x,y,z)=>out=>o.localToWorld(out.set(x,y,z));
 const marks={
  camera:place(eye.body,0,.05,0),solar:place(eye.solar,.1,.07,.05),power:place(eye.post,0,eye.box[0],eye.box[1]-.07),leaf:out=>leaf.localToWorld(out.copy(spot)),
  mic:out=>screen.getWorldPosition(out),door:place(box,0,-.6,.72),
  tree:place(tree,-.1,1.46,0),hive:place(box,0,1.08,0),
  tree2:place(others[0],0,1.46,0),hive2:place(plain,0,1.05,0)
 };
 return {root,marks,eye:eye2,middle,play(t,{see,find,hear},face){
  sway(t,face);
  for(const o of others)o.children[0].rotation.z=.006*sin(t*.6+o.position.x);
  light.show(see*(.86+.14*sin(t*2.2)));
  if(hear>.02&&abs(t-this.drawn)>.066){this.drawn=t;h.tick(t,.33+.2*sin(t*.55));box.visible=true;box.position.set(0,0,0);box.rotation.set(0,0,0);box.scale.setScalar(1)}
  buzz(t,hear);
  for(const w of waves){
   const k=(t*.42+w.userData.k)%1;
   w.visible=hear>.02;screen.getWorldPosition(w.position);hive.getWorldQuaternion(w.quaternion);w.translateZ(.05);
   w.scale.setScalar(.06+.5*k);w.material.opacity=hear*sin(PI*k)*(1-.35*k);
  }
 },drawn:-1};
}
async function open({canvas,anyGPU,level}){
 renderer=makeRenderer(canvas,anyGPU,1.24);
 scene=new T.Scene();camera=new T.PerspectiveCamera(26,1,.3,60);
 scene.environment=skyRound(EVENING);
 const lamp=(color,power,x,y,z)=>{const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l,l.target);return l};
 // The same low sun as in the films, see evening() in places.js.
 const L=evening(),sun=lamp(L.warm,L.sun,0,0,0);
 scene.add(new T.HemisphereLight(L.above,L.below,L.sky));
 lamp(0xe2efff,L.fill,5.5,2.2,6);lamp(0x9fd4ff,L.rim,3.5,4.2,-5.4);
 sun.target.position.set(1.3,-.6,-.1);sun.position.copy(EVENING).multiplyScalar(13).add(sun.target.position);sun.castShadow=true;sun.shadow.mapSize.setScalar(level>2?3072:1536);
 Object.assign(sun.shadow.camera,{left:-5.2,right:5.2,top:3.9,bottom:-3.9,near:1,far:26});
 sun.shadow.bias=-.0005;sun.shadow.normalBias=.018;sun.shadow.radius=2.5;
 renderer.shadowMap.autoUpdate=false;
 garden=await build(level);scene.add(garden.root);
 scene.fog=air(10);await prepare(renderer,scene,camera);
}
// What is far away stands in the warm haze of the evening.
const air=far=>({isFog:true,color:new T.Color(0x4b5a2e),near:far*1.1,far:far*1.1+34});
const spot=v3(),aim=v3();
/* One frame. turn and tilt: the direction from the aim to the camera. shift: how far to the
   right of the middle the aim sits, as a share of the width. */
function draw({time,turn,tilt,far,at,shift,rise,step,face,names,w,h}){
 if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false)}
 aim.set(...at);
 camera.position.set(sin(turn)*cos(tilt),sin(tilt),cos(turn)*cos(tilt)).multiplyScalar(far).add(aim);
 camera.lookAt(aim);camera.aspect=w/h;camera.near=max(.1,far*.12);camera.far=far+2.2*FAR;
 camera.setViewOffset(w,h,-shift*w,rise*h,w,h);camera.updateProjectionMatrix();
 scene.fog=air(far);garden.eye.set(camera.position.x-garden.middle.x,garden.middle.z-camera.position.z).normalize();
 garden.play(time,step,face);
 if(shaded<2){shaded++;renderer.shadowMap.needsUpdate=true}
 scene.updateMatrixWorld(true);
 renderer.render(scene,camera);
 return names.map(name=>{garden.marks[name](spot).project(camera);return [spot.x,spot.y]});
}
onmessage=async({data})=>{
 try{
  if(data.type==='open'){await open(data);postMessage({type:'ready'})}
  else if(data.type==='draw'){
   const marks=draw(data),answer=()=>postMessage({type:'drawn',names:data.names,marks});
   await shown(renderer.getContext(),data.sure);
   if(self.requestAnimationFrame)requestAnimationFrame(answer);else answer();
  }
 }catch(error){postMessage({type:'failed',reason:String(error?.stack||error)})}
};
