/* What several films share: places seen from the viewer, a soft veil behind data, tablets and
   laptops with the real screens of the projects, and the comb of a beehive. */
importScripts('/scripts/films/man.js','/scripts/films/places.js');
const round=Math.round,side=v3(),toward=v3();
const aim=c=>{side.set(cos(c.turn),0,-sin(c.turn));toward.set(sin(c.turn),0,cos(c.turn))};
// To the right, up and towards the viewer, measured from the point that the view looks at.
const spot=(o,r,u,f)=>{o.position.copy(look).addScaledVector(side,r).addScaledVector(toward,f);o.position.y+=u;return o};
/* The typeface of the site for what stands on cards and labels. Without it the browser's own will do. */
const useInter=async()=>{try{const f=new FontFace('Inter',`url(${ROOT}assets/Inter-700Bold.woff2)`);await f.load();self.fonts.add(f)}catch{}};
const photoOf=async url=>createImageBitmap(await(await fetch(url)).blob());
const texture=image=>{const m=new T.CanvasTexture(image);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m};
/* The place itself, thrown further out of focus, comes between the scene and what is shown in front of it. */
function veil(scene,picture,{tone=.55,y=.30,tint=[1,1,1]}={}){
 const map=texture(picture);map.repeat.set(1,.625);map.offset.set(0,y);
 const m=put(new T.PlaneGeometry(1.6,1),new T.MeshBasicMaterial({map,color:new T.Color(tone*tint[0],tone*tint[1],tone*tint[2]),transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false}),0,0,0,scene);
 curtains.push(m);
 return (k,c,f=.35)=>{m.userData.f=f;m.visible=k>.004;m.material.opacity=k;m.position.copy(look).addScaledVector(toward,f*cos(c.tilt));m.position.y+=f*sin(c.tilt);m.quaternion.copy(camera.quaternion);m.scale.setScalar(2*(c.far-f)*Math.tan((c.lens||26)/2*PI/180)*1.14)};
}
/* A crop of a picture as a screen: [left, top, width, height] in its own pixels. */
const crop=(image,[l,t,w,h],W=w)=>{const c=new OffscreenCanvas(W,round(h*W/w)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(image,l,t,w,h,0,0,c.width,c.height);return c};
function tablet(map,w,h,{face=true,rim=.035,thick=.028,dark=0x10181d}={}){const g=plate3(w,h,map,{thick:thick*w,r:.05*w,edge:dark,face,rim:rim*w});g.userData.body.material.roughness=.32;g.userData.body.material.metalness=.35;g.userData.nod=0;g.traverse(o=>{o.castShadow=false});return g}
// A phone that shows the real app, or a piece of it that scrolls.
const handset=(w,h,paint,face=true)=>{const map=sheet(585,1266,paint),g=plate3(w,h,map,{thick:.075*h/1.24,r:.125*w/.62,edge:0x10181d,face,rim:.035*w/.62});g.userData.body.material.roughness=.3;g.userData.nod=0;g.traverse(o=>{o.castShadow=false});return g};
const badge=(name,colour,size=.17,edge=0xffffff)=>{const g=plate3(size,size,sheet(256,256,(x,w)=>{x.fillStyle=colour;x.fillRect(0,0,w,w);icon(x,name,w/2,w/2,160,'#fff')}),{r:size/2,edge,thick:.12*size,rim:.04*size});g.userData.nod=0;g.traverse(o=>{o.castShadow=false});return g};
/* A lens with a bright rim. What it shows is a picture. */
function glass(r,map){
 const g=new T.Group();put(new T.CircleGeometry(r,72),new T.MeshBasicMaterial({map,toneMapped:false}),0,0,0,g);
 put(new T.TorusGeometry(r,.055*r,18,96),clay(0xd9dee0,{metalness:.85,roughness:.22}),0,0,0,g);g.userData={nod:0};g.traverse(o=>{o.castShadow=false});facing.push(g);return g;
}

/* Furniture and things on a desk, in metres. */
const grain=(colours,{w=1024,h=512,boards=0,lines=260}={})=>{const c=new OffscreenCanvas(w,h),x=c.getContext('2d');x.fillStyle=colours[0];x.fillRect(0,0,w,h);for(let i=0;i<lines;i++){x.strokeStyle=colours[1+floor(random()*(colours.length-1))];x.globalAlpha=.06+.16*random();x.lineWidth=.6+2.6*random()**2;const y=h*random(),k=14*(random()-.5);x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+k,w*.7,y-k,w,y+k*.5);x.stroke()}x.globalAlpha=1;for(let i=1;i<boards;i++){x.fillStyle='#0004';x.fillRect(0,i*h/boards,w,2)}const m=texture(c);m.wrapS=m.wrapT=T.RepeatWrapping;return m};
let oak;const timber=()=>oak||=new T.MeshStandardMaterial({map:grain(['#c79d6b','#8d6437','#e0bd8d','#a87a49']),roughness:.5});
const metal=(color=0x2b3238,o={})=>new T.MeshStandardMaterial({color,metalness:.6,roughness:.38,...o});
function desk(w=1.5,d=.74,h=.74,{legs=0x23292e}={}){
 const g=new T.Group();put(rbox(w,.032,d,.006),timber(),0,h-.016,0,g);const m=metal(legs);
 for(const s of [-1,1]){for(const q of [-1,1])put(rbox(.045,h-.04,.045,.006),m,s*(w/2-.07),(h-.04)/2,q*(d/2-.07),g);put(rbox(.035,.035,d-.16,.006),m,s*(w/2-.07),.07,0,g)}
 put(rbox(w-.18,.04,.03,.006),m,0,h-.06,-(d/2-.09),g);return g;
}
function keys(){const m=sheet(560,220,(x,w,h)=>{x.fillStyle='#c9cdd0';x.fillRect(0,0,w,h);x.fillStyle='#1b1f22';for(let r=0;r<5;r++){const n=14-(r===4?3:0);for(let i=0;i<n;i++){const kw=(w-20)/n;x.beginPath();x.roundRect(10+i*kw+2,8+r*42,(r===4&&i===4?kw*1:kw)-4,36,5);x.fill()}}});return m}
function laptop(map,{w=.36,open=1.92,body=0xb9bec2}={}){
 const g=new T.Group(),d=w*.68,shellOf=metal(body,{roughness:.32,metalness:.7});put(rbox(w,.014,d,.005),shellOf,0,.007,0,g);
 const k=put(new T.PlaneGeometry(w*.86,d*.46),new T.MeshStandardMaterial({map:keys(),roughness:.6}),0,.0146,-d*.13,g);k.rotation.x=-PI/2;const pad=put(new T.PlaneGeometry(w*.34,d*.26),metal(0xaab0b4),0,.0147,d*.30,g);pad.rotation.x=-PI/2;
 const top=new T.Group();top.position.set(0,.012,-d/2);top.rotation.x=-(open-PI/2);g.add(top);put(rbox(w,w*.645,.008,.004),shellOf,0,w*.3225,0,top);
 put(new T.PlaneGeometry(w*.985,w*.63),new T.MeshBasicMaterial({color:0x0b0e10}),0,w*.3225,.0045,top);const s=put(new T.PlaneGeometry(w*.95,w*.59),new T.MeshBasicMaterial({map,toneMapped:false}),0,w*.327,.005,top);
 g.userData={screen:s,top};return g;
}
function monitor(map,{w=.62,h=.36}={}){
 const g=new T.Group(),m=metal(0x15191c);put(rbox(.24,.012,.18,.005),m,0,.006,-.04,g);put(rbox(.05,.20,.02,.006),m,0,.10,-.07,g);const top=group(g);top.position.set(0,.13+h/2,-.03);top.rotation.x=-.05;put(rbox(w+.018,h+.018,.022,.006),m,0,0,0,top);const s=put(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),0,0,.0118,top);g.userData={screen:s,top};return g;
}
function mug(color=0x2f8f7a){const g=new T.Group(),m=clay(color,{roughness:.3,side:T.DoubleSide});put(new T.LatheGeometry([[0,.003],[.034,.003],[.038,.01],[.039,.09],[.036,.09],[.035,.012],[0,.010]].map(p=>new T.Vector2(...p)),40),m,0,0,0,g);put(new T.CircleGeometry(.035,32),clay(0x3b2113,{roughness:.2}),0,.078,0,g).rotation.x=-PI/2;const h=put(new T.TorusGeometry(.024,.0055,10,28,PI*1.1),m,.040,.05,0,g);h.rotation.z=-PI/2-.15;return g}
function potPlant(size=1){const g=new T.Group(),c=[0x3f7d3f,0x5b9a48,0x2f6a3a];put(new T.CylinderGeometry(.085,.065,.14,40),clay(0xe9e4da,{roughness:.6}),0,.07,0,g);put(new T.CylinderGeometry(.078,.078,.01,32),clay(0x3a2a1c),0,.137,0,g);
 for(let i=0;i<22;i++){const a=i*2.4,l=.22+.20*random(),shape=new T.Shape();shape.moveTo(0,0);shape.bezierCurveTo(.05,l*.35,.045,l*.75,0,l);shape.bezierCurveTo(-.045,l*.75,-.05,l*.35,0,0);const q=new T.ShapeGeometry(shape,10),p=q.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)/l;p.setZ(k,.16*y*y*l/.3+abs(p.getX(k))*.35)}q.computeVertexNormals();const leaf=put(q,clay(c[i%3],{side:T.DoubleSide,roughness:.45}),.02*cos(a),.13,.02*sin(a),g);leaf.rotation.set(.12+.5*random(),PI/2-a,0,'YXZ')}g.scale.setScalar(size);return g}
function chair(color=0x2c3a44){const g=new T.Group(),m=clay(color,{roughness:.8}),k=metal(0x1b2024);put(rbox(.48,.07,.46,.03),m,0,.44,0,g);const b=put(rbox(.44,.52,.055,.026),m,0,.80,-.235,g);b.rotation.x=-.10;put(rbox(.05,.34,.03,.01),k,0,.58,-.25,g);put(new T.CylinderGeometry(.025,.025,.30,18),k,0,.25,0,g);for(let i=0;i<5;i++){const a=i/5*2*PI,l=put(rbox(.27,.03,.045,.01),k,.135*cos(a),.085,.135*sin(a),g);l.rotation.y=-a;put(ball3(.028,14),k,.265*cos(a),.03,.265*sin(a),g)}return g}
/* Sheets of paper: grey lines stand for words. rows: how much of every line is written. */
const written=(w,h,{seed=1,mark=null,head=true,bg='#fbfaf5'}={})=>sheet(w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);const m=w*.10;let y=h*.09;if(head){pill(x,m,y,w*.52,h*.022,'#46535b',3);y+=h*.055}let n=0;while(y<h*.92){const r=abs(sin(seed*12.9+n*78.2))*.999,end=n%6===5;if(mark&&n>=mark[0]&&n<=mark[1]){x.fillStyle='#ffe066';x.fillRect(m-w*.02,y-h*.008,(w-2*m)*(end?.55:.98)+w*.04,h*.027)}let a=m;const right=m+(w-2*m)*(end?.5+.2*r:.94+.06*r);let q=0;while(a<right-6){const len=min(right-a,w*(.035+.075*abs(sin(seed*3.1+n*5.3+q*2.7))));pill(x,a,y,len,h*.010,mark&&n>=mark[0]&&n<=mark[1]?'#4a4420':'#9aa3a8',2);a+=len+w*.014;q++}y+=h*(end?.044:.0265);n++}});
const paper=(map,w=.21,h=.297)=>{const g=new T.Group();put(new T.BoxGeometry(w,h,.0012),[0,0,0,0].map(()=>clay(0xf4f2ea)).concat(new T.MeshStandardMaterial({map,roughness:.85}),clay(0xf4f2ea)),0,0,0,g);return g};
/* Sitting at a desk. seat: height of the seat; the hands lie where they are told to. */
const sit=(o={})=>({down:.40,fore:0,bow:.10,nod:.16,feet:{L:[.12,.40,0,0],R:[-.12,.36,0,0]},...o});
/* The same as spot, but measured on the picture itself: right, up, and out of the picture. */
const eyeward=v3(),upward=v3();
const place=(o,r,u,f)=>{const c=look.y;eyeward.copy(eye).sub(look).normalize();upward.copy(eyeward).cross(side).normalize();o.position.copy(look).addScaledVector(side,r).addScaledVector(upward,u).addScaledVector(eyeward,f);return o};
/* A tube that lies on the clothes: [x, y] on the chest, in the units of the figure. */
function drape(m,pts,r,material,lift=.012){
 m.root.updateMatrixWorld(true);const ray=new T.Raycaster(),q=m.torso.getWorldQuaternion(new T.Quaternion()),d=v3(0,0,-1).applyQuaternion(q),list=[];
 m.root.traverse(o=>{if(o.isMesh)o.material.side===undefined||list.push(o)});
 const line=pts.map(([x,y,z])=>{if(z!==undefined)return v3(x,y,z);const from=m.torso.localToWorld(v3(x,y,1.2));ray.set(from,d);const hit=ray.intersectObjects(list,false)[0];const p=hit?m.torso.worldToLocal(hit.point.clone()):v3(x,y,.18);p.z+=lift+r;return p});
 tubeOf(line,r,material,m.torso);return line;
}
/* The tool of a clinic: ear tubes round the neck, the bell on the chest. */
function stethoscope(m){
 const dark=clay(0x1d2529,{roughness:.32}),steelOf=metal(0xc9ced1,{roughness:.2,metalness:.9});
 for(const s of [-1,1])drape(m,[[s*.05,.955,-.115],[s*.135,.955,-.07],[s*.165,.915,.03],[s*.150,.80],[s*.125,.70],[s*.085,.60],[s*.03,.52],[0,.49]],.0125,dark);
 const low=drape(m,[[0,.49],[.012,.42],[.035,.35],[.05,.29]],.0125,dark),end=low[low.length-1];const bell=put(new T.CylinderGeometry(.040,.044,.024,32),steelOf,end.x,end.y-.03,end.z+.004,m.torso);bell.rotation.x=PI/2;
}

/* Rooms that no photograph of the site shows are modelled, drawn once and thrown out of focus. */
async function plateOfRoom(build,{blur=8,fov=46,at=[0,1.35,0],from=[0,1.35,7],size=900,back=0xe9e4da,sky=1.5,sunny=2.2}={}){
 const s=new T.Scene();s.background=new T.Color(back);s.environment=scene.environment;const l=new T.DirectionalLight(0xfff0d8,sunny);l.position.set(-4,5,6);s.add(l,new T.HemisphereLight(0xffffff,0x8a7a68,sky));
 await build(s);const cam=new T.PerspectiveCamera(fov,canvas.width/canvas.height,.1,60);cam.position.set(...from);cam.lookAt(...at);renderer.render(s,cam);renderer.render(s,cam);
 const c=new OffscreenCanvas(size,size),x=c.getContext('2d'),h=canvas.height;x.filter=`blur(${blur}px)`;x.drawImage(canvas,(canvas.width-h)/2,0,h,h,-2*blur,-2*blur,size+4*blur,size+4*blur);return c;
}
const wallOf=(s,color,w=16,h=3.4)=>put(new T.PlaneGeometry(w,h),clay(color,{roughness:.95}),0,h/2,0,s);
async function pictureOf(n){const m=texture(await plateOf(n));return new T.MeshBasicMaterial({map:m,toneMapped:false,color:new T.Color(1.25,1.25,1.2)})}
function bookcase(s,x,{w=1.7,h=2.3,rows=5,colours=[0x2f6f8f,0xc4543a,0xe0a33a,0x4c8a5a,0x6a5a8c,0xd9d4c8,0x2e3a48],fill=.86,wood=0x9c7a55}={}){
 const g=group(s),m=clay(wood,{roughness:.7});g.position.set(x,0,.2);for(const q of [-1,1])put(rbox(.04,h,.34,.006),m,q*w/2,h/2,0,g);for(let r=0;r<=rows;r++)put(rbox(w,.035,.34,.006),m,0,.04+r*(h-.06)/rows,0,g);
 for(let r=0;r<rows;r++){let a=-w/2+.06;const y=.06+r*(h-.06)/rows,room=(h-.06)/rows;while(a<w/2-.12){const t=.035+.045*random(),k=room*(.60+.26*random());if(random()<fill)put(rbox(t,k,.22,.005),clay(colours[floor(random()*colours.length)],{roughness:.6}),a+t/2,y+k/2,.02,g);a+=t+.004}}return g}
async function officePlate(){
 return plateOfRoom(async s=>{
  wallOf(s,0xf1ebdf);const floorOf=put(new T.PlaneGeometry(16,8),clay(0xb79469,{roughness:.6}),0,0,4,s);floorOf.rotation.x=-PI/2;const up=put(new T.PlaneGeometry(16,8),clay(0xf6f2ea),0,3.4,4,s);up.rotation.x=PI/2;
  const view=await pictureOf(2);for(const x of [-1.75,-.1]){const w=put(new T.PlaneGeometry(1.46,1.9),view,x,1.75,.03,s);const f=clay(0xffffff,{roughness:.5});for(const q of [-1,0,1])put(rbox(.05,1.98,.06,.008),f,x+q*.745,1.75,.05,s);for(const q of [-1,1])put(rbox(1.54,.05,.06,.008),f,x,1.75+q*.965,.05,s)}
  bookcase(s,1.95);const p=potPlant(2.6);p.position.set(-3.0,0,.5);s.add(p);const p2=potPlant(1.0);p2.position.set(-.9,.78,.2);s.add(p2);put(rbox(3.4,.06,.36,.01),clay(0xffffff),-.95,.75,.2,s);
  for(const x of [-2.2,-.4,1.4]){put(ball3(.11),lit(0xffe2b0,1.7),x,2.72,1.2,s);put(new T.CylinderGeometry(.006,.006,.7,8),clay(0x333333),x,3.1,1.2,s)}
 });
}
/* A calendar sheet, a speech card and other small things for the films in the office. */
const words=(x,text,l,t,size,color,weight=600)=>{x.font=`${weight} ${size}px "DejaVu Sans","Liberation Sans",sans-serif`;x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=color;x.fillText(text,l,t);return x.measureText(text).width};
const card=(w,h,map,{edge=0xffffff,thick=.022,r=.04,rim=.004}={})=>{const g=plate3(w,h,map,{thick,r,edge,rim});g.userData.nod=0;g.traverse(o=>{o.castShadow=false});return g};
/* A reading room: book cases from wall to wall, warm lamps. */
const libraryPlate=()=>plateOfRoom(async s=>{
 wallOf(s,0x2c4a4c);const f=put(new T.PlaneGeometry(16,8),clay(0x8a5f3c,{roughness:.55}),0,0,4,s);f.rotation.x=-PI/2;const up=put(new T.PlaneGeometry(16,8),clay(0xe9dfcc),0,3.4,4,s);up.rotation.x=PI/2;
 for(const x of [-2.9,-1.1,.7,2.5])bookcase(s,x,{h:2.75,rows:6,fill:.95,wood:0x6b472c,colours:[0x7a2f2a,0x2f5a4a,0x274a6b,0xb98a3a,0x5a4630,0xd8c8a4,0x3a2c4a]});
 for(const x of [-2,-.2,1.6]){put(ball3(.12),lit(0xffd59a,1.9),x,2.85,1.5,s);put(new T.CylinderGeometry(.006,.006,.6,8),clay(0x222222),x,3.18,1.5,s)}
},{blur:8,back:0x2c4a4c,sky:1.25,sunny:1.9});
/* A small film studio: a paper backdrop, soft boxes, stands. */
const studioPlate=()=>plateOfRoom(async s=>{
 wallOf(s,0x3a434d);const f=put(new T.PlaneGeometry(16,8),clay(0x6d7278,{roughness:.6}),0,0,4,s);f.rotation.x=-PI/2;const up=put(new T.PlaneGeometry(16,8),clay(0x23282e),0,3.4,4,s);up.rotation.x=PI/2;
 put(new T.PlaneGeometry(2.7,2.7),clay(0x2f7f74,{roughness:.9}),-.4,1.35,.25,s);put(new T.CylinderGeometry(.07,.07,2.9,24),clay(0xd8d8d4),-.4,2.74,.25,s).rotation.z=PI/2;
 for(const [x,y,w,h] of [[-2.5,2.0,.9,1.1],[1.7,2.2,.8,1.0]]){put(rbox(w,h,.05,.03),lit(0xfff3dc,1.6),x,y,1.1,s);put(new T.CylinderGeometry(.018,.018,y,10),clay(0x15181b),x,y/2,1.05,s)}
 bookcase(s,3.0,{w:1.5,h:2.1,rows:4,fill:.6,wood:0x2a2f35,colours:[0x8a8f95,0x3f7d86,0xc2824a,0x22272c]});for(let i=0;i<7;i++)put(ball3(.045),lit(0xffcf8f,1.8),-3.6+i*1.05,2.95+.08*sin(i*2),1.4,s);
},{blur:9,back:0x3a434d,sky:1.2,sunny:1.6});
/* Clothes: a shirt on a hanger, a rail full of them, folded piles, parcels. */
const shirtShape=()=>{const s=new T.Shape();s.moveTo(-.05,.0);s.quadraticCurveTo(0,-.045,.05,0);s.lineTo(.15,-.035);s.lineTo(.255,-.20);s.lineTo(.185,-.245);s.lineTo(.145,-.18);s.lineTo(.15,-.62);s.lineTo(-.15,-.62);s.lineTo(-.145,-.18);s.lineTo(-.185,-.245);s.lineTo(-.255,-.20);s.lineTo(-.15,-.035);s.closePath();return s};
let cut;const shirt=(colour)=>{cut||=(()=>{const g=new T.ExtrudeGeometry(shirtShape(),{depth:.022,bevelEnabled:true,bevelSize:.008,bevelThickness:.010,bevelSegments:3,curveSegments:10});g.translate(0,0,-.011);return g})();const g=new T.Group(),m=put(cut,clay(colour,{roughness:.88}),0,0,0,g);const wire=metal(0xb9bfc4,{roughness:.25,metalness:.9});const h=put(new T.TorusGeometry(.022,.0035,8,24,PI*1.3),wire,0,.062,0,g);h.rotation.z=-.5;put(new T.CylinderGeometry(.0035,.0035,.05,8),wire,0,.02,0,g);return g};
function rail(colours,{w=1.5,h=1.62,n=15}={}){const g=new T.Group(),k=metal(0x23292e);link(v3(-w/2,h,0),v3(w/2,h,0),.014,k,g);for(const s of [-1,1]){link(v3(s*w/2,0,0),v3(s*w/2,h,0),.014,k,g);link(v3(s*w/2,.03,-.24),v3(s*w/2,.03,.24),.014,k,g)}const list=[];for(let i=0;i<n;i++){const q=shirt(colours[i%colours.length]);q.position.set(-w/2+.10+i*(w-.2)/(n-1),h-.085,0);q.rotation.y=PI/2-.30+.10*sin(i*2.3);g.add(q);list.push(q)}g.userData.list=list;return g}
const parcel=(w=.30,h=.20,d=.24,tone=0xc4935a)=>{const g=new T.Group();put(rbox(w,h,d,.006),clay(tone,{roughness:.85}),0,h/2,0,g);put(new T.BoxGeometry(w+.002,.002,.05),clay(0xe6c998,{roughness:.4}),0,h+.001,0,g);put(new T.BoxGeometry(.05,h*.35,.002),clay(0xe6c998,{roughness:.4}),0,h*.82,d/2+.001,g);const l=put(new T.PlaneGeometry(.10,.07),clay(0xffffff),w*.22,h*.5,d/2+.002,g);l.castShadow=false;return g};
const shopPlate=()=>plateOfRoom(async s=>{
 wallOf(s,0xf0e8dc);const f=put(new T.PlaneGeometry(16,8),clay(0xc6a078,{roughness:.6}),0,0,4,s);f.rotation.x=-PI/2;const up=put(new T.PlaneGeometry(16,8),clay(0xfaf6ee),0,3.4,4,s);up.rotation.x=PI/2;
 const tones=[0xc4543a,0x2f6f8f,0xe0a33a,0x3f5a4a,0xe8e2d6,0x2b3440,0x9c6f8c,0xd98a5a];const a=rail(tones,{w:2.2,n:20,h:1.75});a.position.set(-2.1,0,.7);s.add(a);const b=rail([...tones].reverse(),{w:1.7,n:16,h:1.75});b.position.set(2.5,0,.8);s.add(b);
 for(let r=0;r<4;r++){put(rbox(1.5,.04,.34,.008),timber(),.35,.55+r*.52,.2,s);for(let i=0;i<5;i++)for(let k=0;k<3;k++)put(rbox(.22,.055,.24,.02),clay(tones[(i*3+k+r)%8],{roughness:.9}),-.25+i*.29,.60+r*.52+k*.058,.2,s)}
 for(const x of [-2.4,-.6,1.2,2.8]){put(ball3(.10),lit(0xffe4b8,1.6),x,2.85,1.6,s);put(new T.CylinderGeometry(.006,.006,.6,8),clay(0x333333),x,3.16,1.6,s)}
},{blur:8,back:0xf0e8dc,sky:1.45,sunny:2.1});
/* A street in the late afternoon: fronts of houses, trees, warm windows. */
const streetPlate=()=>plateOfRoom(async s=>{
 const sky=sheet(16,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8fb6d6');g.addColorStop(.6,'#e6dcc6');g.addColorStop(1,'#f3cf9a');x.fillStyle=g;x.fillRect(0,0,w,h)});put(new T.PlaneGeometry(40,16),new T.MeshBasicMaterial({map:sky,toneMapped:false}),0,6,-6,s);
 const f=put(new T.PlaneGeometry(40,20),clay(0x5b5d60,{roughness:.9}),0,0,4,s);f.rotation.x=-PI/2;put(new T.BoxGeometry(40,.14,2.4),clay(0xb9b2a6),0,.07,-1.2,s);
 const fronts=[0xd9b98f,0xb86a4a,0xe6ddcb,0x8fa3a8,0xcf9a5c,0x9a6a58,0xdcd2be];let x=-9.5;for(let i=0;x<9.5;i++){const w=1.9+1.3*random(),h=3.4+2.6*random(),g=group(s);g.position.set(x+w/2,0,-3);put(new T.BoxGeometry(w-.06,h,1.4),clay(fronts[i%7],{roughness:.9}),0,h/2,0,g);
  const rows=floor(h/.95),cols=max(2,floor(w/.62));for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const on=random()<.35;put(new T.PlaneGeometry(.34,r?.52:.70),on?lit(0xffd9a0,1.5):clay(0x34424c,{roughness:.2}),(c-(cols-1)/2)*(w/cols),.55+r*.95,.71,g)}put(new T.BoxGeometry(w-.02,.10,.5),clay([0x2f6f5a,0xb0452f,0x2f4f7f][i%3]),0,1.05,.85,g);x+=w}
 for(let i=0;i<6;i++){const tx=-7.5+i*3+random(),g=group(s);g.position.set(tx,0,-1.1);put(new T.CylinderGeometry(.06,.09,1.7,12),clay(0x5b4330),0,.85,0,g);for(let k=0;k<16;k++)put(ball3(.32+.22*random(),14),clay([0x4f7f3a,0x6b9a45,0x3f6b33][k%3],{roughness:.9}),1.3*(random()-.5),2.1+1.1*random(),.8*(random()-.5),g)}
 for(let i=0;i<9;i++)put(ball3(.07),lit(0xffcf8a,1.9),-8+i*2,1.9+.3*sin(i),.4,s);
},{blur:9,fov:44,at:[0,2.1,0],from:[0,1.6,9.5],back:0xe6dcc6,sky:1.5,sunny:2.8});
