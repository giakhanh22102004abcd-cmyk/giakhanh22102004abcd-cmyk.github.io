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
// part: only a piece of the room, left, top and width as shares of the picture: a lens that is set on something near shows
// less of the wall, and every light on it becomes a soft disc. soft: how large, as a share of the width. haze: how far a room
// behind data is blurred.
function veil(scene,picture,{tone=.55,y=.30,tint=[1,1,1],part=null,soft=.016,haze=13}={}){
 const near=picture.room&&part;
 if(near){const [l,t,w]=part,W=picture.width,c=new OffscreenCanvas(640,400);c.getContext('2d',{willReadFrequently:true}).drawImage(picture,l*W,t*W,w*W,w*W/1.6,0,0,640,400);picture=outOfFocus(c,soft*640)}
 else if(picture.room){const c=new OffscreenCanvas(480,480),x=c.getContext('2d');x.filter=`blur(${haze}px)`;const m=round(2.6*haze);x.drawImage(picture,-m,-m,480+2*m,480+2*m);picture=c}
 const map=texture(picture);if(!near){map.repeat.set(1,.625);map.offset.set(0,y)}
 const m=put(new T.PlaneGeometry(1.6,1),new T.MeshBasicMaterial({map,color:new T.Color(tone*tint[0],tone*tint[1],tone*tint[2]),transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false}),0,0,0,scene);
 curtains.push(m);
 // thin: a veil through which the room is still seen. It belongs to the view of the film and is gone as soon as a visitor turns.
 return (k,c,f=.35,thin=false)=>{m.userData.f=f;m.userData.thin=thin?k:undefined;m.visible=k>.004;m.material.opacity=k;m.material.depthWrite=k>.99;m.position.copy(look).addScaledVector(toward,f*cos(c.tilt));m.position.y+=f*sin(c.tilt);m.quaternion.copy(camera.quaternion);m.scale.setScalar(2*(c.far-f)*Math.tan((c.lens||26)/2*PI/180)*1.14)};
}
/* A crop of a picture as a screen: [left, top, width, height] in its own pixels. */
const crop=(image,[l,t,w,h],W=w)=>{const c=new OffscreenCanvas(W,round(h*W/w)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(image,l,t,w,h,0,0,c.width,c.height);return c};
function tablet(map,w,h,{face=true,rim=.012,thick=.016,dark=0x10181d}={}){const g=plate3(w,h,map,{thick:thick*w,r:.032*w,edge:dark,face,rim:rim*w});g.userData.flat=face;g.userData.body.material.roughness=.32;g.userData.body.material.metalness=.35;g.userData.nod=0;g.traverse(o=>{o.castShadow=false});return g}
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
/* The back of a printed sheet, for those who turn the scene: the print of the front shines through a little, the other way round. */
const through=map=>{const i=map.image,c=new OffscreenCanvas(i.width>>1,i.height>>1),x=c.getContext('2d');x.fillStyle='#f6f3ea';x.fillRect(0,0,c.width,c.height);x.globalAlpha=.16;x.translate(c.width,0);x.scale(-1,1);x.drawImage(i,0,0,c.width,c.height);const m=texture(c);return new T.MeshStandardMaterial({map:m,roughness:.9,emissiveMap:m,emissive:0x5e564a})};
const paper=(map,w=.21,h=.297)=>{const g=new T.Group();put(new T.BoxGeometry(w,h,.0012),[0,0,0,0].map(()=>clay(0xf4f2ea)).concat(new T.MeshStandardMaterial({map,roughness:.85}),orbit?through(map):clay(0xf4f2ea)),0,0,0,g);return g};
/* Sitting at a desk. seat: height of the seat; the hands lie where they are told to. */
/* A visitor who walks round the scene: what would come between him and the middle of it gives way until he is past it.
   things: each thing and how far it reaches to the side. userData.on says whether the film shows it at this moment. */
const giveWay=(...things)=>{self.clearing=eye=>{const m=self.pivot||look,dx=m.x-eye.x,dz=m.z-eye.z,far=Math.hypot(dx,dz)||1;
 for(const [o,wide] of things){const x=o.position.x-eye.x,z=o.position.z-eye.z,on=(x*dx+z*dz)/far;o.visible=o.userData.on!==false&&!(eye.y<8&&on>-.4&&on<far-.3&&Math.abs(x*dz-z*dx)/far<wide)}}};
/* The back of a board that the film never shows: a visitor who walks round it finds plywood and two battens. */
const backOf=(parent,wood,w,h,x,y,z)=>{if(!orbit)return;const ply=new T.MeshStandardMaterial({map:wood.map,color:0xe6d3b4,roughness:.86});put(rbox(w,h,.004,.0015),ply,x,y,z-.002,parent);for(const s of [-1,1])put(rbox(w*.97,.052,.014,.003),wood,x,y+s*h*.30,z-.011,parent)};
/* What hangs on such a back: a print of the real app, for whoever has turned the scene that far. */
const pinned=(parent,shot,w,x,y,z,part=[0,0,shot.width,shot.height])=>{if(!orbit)return;const h=w*part[3]/part[2],g=group(parent),pin=clay(0xd8452f,{roughness:.4}),map=texture(crop(shot,part,min(1200,part[2])));g.position.set(x,y,z);g.rotation.y=PI;
 put(new T.BoxGeometry(w+.044,h+.044,.002),clay(0xfaf8f2,{roughness:.9}),0,0,0,g);put(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.9,emissiveMap:map,emissive:0x34322e}),0,0,.0016,g).castShadow=false;
 for(const a of [-1,1])for(const b of [-1,1])put(new T.SphereGeometry(.0085,14,10),pin,a*(w/2+.007),b*(h/2+.007),.004,g)};
const sit=(o={})=>({down:.40,fore:0,bow:.10,nod:.16,feet:{L:[.12,.40,0,0],R:[-.12,.36,0,0]},...o});
/* The same as spot, but measured on the picture itself: right, up, and out of the picture. */
const eyeward=v3(),upward=v3();
const place=(o,r,u,f)=>{const c=look.y;eyeward.copy(eye).sub(look).normalize();upward.copy(eyeward).cross(side).normalize();o.position.copy(look).addScaledVector(side,r).addScaledVector(upward,u).addScaledVector(eyeward,f);return o};
/* A tube that lies on the clothes: [x, y] on the chest, in the units of the figure. */
function drape(m,pts,r,material,lift=.012){
 m.root.updateMatrixWorld(true);const ray=new T.Raycaster(),q=m.torso.getWorldQuaternion(new T.Quaternion()),d=v3(0,0,-1).applyQuaternion(q),list=[];
 m.root.traverse(o=>{if(o.isMesh&&(Array.isArray(o.material)||o.material.side!==undefined))list.push(o)});
 const line=pts.map(([x,y,z])=>{if(z!==undefined)return v3(x,y,z);const from=m.torso.localToWorld(v3(x,y,1.2));ray.set(from,d);const hit=ray.intersectObjects(list,false)[0];const p=hit?m.torso.worldToLocal(hit.point.clone()):v3(x,y,.18);p.z+=lift+r;return p});
 tubeOf(line,r,material,m.torso);return line;
}
/* The tool of a clinic: ear tubes round the neck, the bell on the chest. */
function stethoscope(m){
 const dark=clay(0x1d2529,{roughness:.32}),steelOf=metal(0xc9ced1,{roughness:.2,metalness:.9});
 for(const s of [-1,1])drape(m,[[s*.05,.955,-.115],[s*.135,.955,-.07],[s*.165,.915,.03],[s*.150,.80],[s*.125,.70],[s*.085,.60],[s*.03,.52],[0,.49]],.0125,dark);
 const low=drape(m,[[0,.49],[.012,.42],[.035,.35],[.05,.29]],.0125,dark),end=low[low.length-1];const bell=put(new T.CylinderGeometry(.040,.044,.024,32),steelOf,end.x,end.y-.03,end.z+.004,m.torso);bell.rotation.x=PI/2;
}

/* What a lens does to a place that is out of focus: every point becomes a small disc, and lights stay bright.
   ring: the picture closes to a ring, so the left edge goes on at the right one. */
function outOfFocus(c,r,ring=false){
 const x=c.getContext('2d'),w=c.width,h=c.height,img=x.getImageData(0,0,w,h),d=img.data,R=Math.ceil(r),W=w+2*R+1,sum=new Float32Array(W*h*4),line=new Float32Array(256),back=new Uint8ClampedArray(4097);
 for(let i=0;i<256;i++)line[i]=(i/255)**2.2;for(let i=0;i<=4096;i++)back[i]=255*(i/4096)**(1/2.2);
 for(let y=0;y<h;y++){let a=0,b=0,e=0,n=0,o=y*W*4;for(let i=0;i<W;i++,o+=4){sum[o]=a;sum[o+1]=b;sum[o+2]=e;sum[o+3]=n;if(i===W-1)break;const p=(y*w+(ring?(i-R+w)%w:max(0,min(w-1,i-R))))*4,u=line[d[p]],v=line[d[p+1]],s=line[d[p+2]],k=.3*u+.6*v+.1*s,g=1+7*S(.62,.98,k);a+=u*g;b+=v*g;e+=s*g;n+=g}}
 const half=[];for(let q=-R;q<=R;q++)half.push(q*q<=r*r?floor(sqrt(r*r-q*q)+.5):-1);
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){let a=0,b=0,e=0,n=0;for(let q=-R;q<=R;q++){const k=half[q+R];if(k<0)continue;const row=max(0,min(h-1,y+q))*W,t=(row+i+R+k+1)*4,f=(row+i+R-k)*4;a+=sum[t]-sum[f];b+=sum[t+1]-sum[f+1];e+=sum[t+2]-sum[f+2];n+=sum[t+3]-sum[f+3]}const p=(y*w+i)*4;d[p]=back[a/n*4096|0];d[p+1]=back[b/n*4096|0];d[p+2]=back[e/n*4096|0]}
 x.putImageData(img,0,0);return c;
}
/* Rooms that no photograph of the site shows are modelled, drawn once and put out of focus: one still sees what
   stands there, but it stays behind the people. soft: the radius of a disc in degrees. blur: the older, plain
   way, kept for street.js, so that its measured pictures can be drawn again exactly. */
async function plateOfRoom(build,{blur=0,soft=.20,fov=46,at=[0,1.35,0],from=[0,1.35,7],size=blur?900:orbit?1000:1800,back=0xe9e4da,sky=1.5,sunny=2.2,light}={}){
 const s=new T.Scene();s.background=new T.Color(back);s.environment=scene.environment;const l=new T.DirectionalLight(0xfff0d8,sunny);l.position.set(-4,5,6);s.add(l,new T.HemisphereLight(0xffffff,0x8a7a68,sky));
 await build(s);if(self.takeRoom)return self.takeRoom(s,{fov,at,from,soft,light});const c=new OffscreenCanvas(size,size),x=c.getContext('2d',{willReadFrequently:!blur}),W=canvas.width,H=canvas.height,cam=new T.PerspectiveCamera(fov,blur?W/H:1,.1,60);cam.position.set(...from);cam.lookAt(...at);
 if(blur){renderer.render(s,cam);renderer.render(s,cam);x.filter=`blur(${blur}px)`;x.drawImage(canvas,(W-H)/2,0,H,H,-2*blur,-2*blur,size+4*blur,size+4*blur);return c}
 l.castShadow=true;l.shadow.mapSize.setScalar(2048);Object.assign(l.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:.5,far:20});l.shadow.bias=-.0005;l.shadow.normalBias=.02;l.shadow.radius=4;
 // The picture is larger than the canvas, so it is drawn in parts.
 renderer.compile(s,cam);
 for(let v=0;v<size;v+=H)for(let u=0;u<size;u+=W){cam.setViewOffset(size,size,u,v,W,H);renderer.render(s,cam);if(!u&&!v)renderer.render(s,cam);x.drawImage(canvas,u,v)}
 outOfFocus(c,soft*size/fov);c.room=true;return c;
}
/* The live scene takes these pictures from a file, so that no visitor has to wait while his machine builds a room that
   only stands out of focus. paint.mjs writes them, together with the place where the random
   numbers stand afterwards: all that is built next comes out as in the film. Without the file it is drawn as before. */
async function behind(name,draw){
 try{
  const told=(await(await fetch('/assets/live/surroundings.json')).json())[name],file=told&&(orbit||told.painted)&&!self.takeRoom&&await fetch(`/assets/live/${name}.avif`);
  if(file?.ok){const p=await createImageBitmap(await file.blob()),c=new OffscreenCanvas(p.width,p.height);c.getContext('2d',{willReadFrequently:true}).drawImage(p,0,0);p.close();c.room=told.room;seed=told.seed;return c}
 }catch{}
 const c=await draw();if(!orbit)(self.surroundings||={})[name]={picture:c,room:!!c.room,seed};return c;
}
/* The rooms behind the people are as large as real ones: the picture shows 9.4 metres of wall, seen from 7 metres
   away. It is laid round the scene mirrored, so nothing but plain wall stands at its left and right edge. */
const ROOM={fov:2*Math.atan(4.7/7)*180/PI,floorAt:.5+1.35/9.4};
const wallOf=(s,color,w=16,h=3.4)=>put(new T.PlaneGeometry(w,h),clay(color,{roughness:.95}),0,h/2,0,s);
const shell=(s,wall,floorOf,ceiling,{high=3.3,skirt=0xf4f1ea,wide=20,deep=8,tiles=null,boards=null}={})=>{wallOf(s,wall,wide,high);const f=put(new T.PlaneGeometry(wide,deep),clay(floorOf,{roughness:.6}),0,0,deep/2,s),up=put(new T.PlaneGeometry(wide,deep),clay(ceiling,{emissive:ceiling,emissiveIntensity:.5,userData:{paint:true}}),0,high,deep/2,s);f.rotation.x=-PI/2;up.rotation.x=PI/2;up.castShadow=false;if(tiles||boards){const c=new OffscreenCanvas(1024,1024);tiles?layTiles(c.getContext('2d'),tiles):layBoards(c.getContext('2d'),boards);const m=texture(c);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(wide/2.6,deep/2.6);f.material=clay(0xffffff,{map:m,roughness:.42})}put(rbox(wide,.11,.02,.005),clay(skirt,{roughness:.6}),0,.055,.012,s)};
const pendant=(s,x,z,y,shade,power=1.7)=>{const g=group(s);g.position.set(x,y,z);const c=put(new T.ConeGeometry(.17,.17,36,1,true),clay(shade,{roughness:.5,side:T.DoubleSide}),0,.05,0,g);c.castShadow=false;put(ball3(.055,16),lit(0xffe6b8,power,{userData:{glow:3}}),0,-.02,0,g).userData.lamp=true;put(new T.CylinderGeometry(.005,.005,3.3-y-.13,8),clay(0x2a2a2a),0,.13+(3.3-y-.13)/2,0,g)};
/* Lamps for paint.mjs. Each one is a rectangle that shines to one side: a corner, its two edges, then how bright in red, green
   and blue. besides: two windows on the left, which no film shows. hung: under the shade of a pendant. inWall: a window in the
   wall that the picture shows. */
const besides=(k=15)=>[1.5,4.4].map(z=>[-6.19,.95,z,0,1.95,0,0,0,2.2,k,k*1.02,k*1.03]),hung=(xs,z,y,k=80)=>xs.map(x=>[x-.06,y-.07,z-.06,.12,0,0,0,0,.12,k,k*.80,k*.55]),inWall=(x,y,w,h,k)=>[x-w/2,y-h/2,.09,w,0,0,0,h,0,k,k*1.02,k*.98];
/* The low sun that comes in through a window on the left: from where, and through which panes. */
const lowSun=(z0,z1,y0,y1,{from=[-6.2,1.0,4.6],k=9}={})=>{const y=(y0+y1)/2,z=(z0+z1)/2;return{sun:{from,power:[k,k*.75,k*.49],soft:.007},panes:[[y0,y-.03],[y+.03,y1]].flatMap(([a,b])=>[[z0,z-.04],[z+.04,z1]].map(([c,d])=>[-6.2,a,b,c,d]))}};
/* Many equal boxes in one go: [x, y, z, width, height, depth, colour, lean]. */
const boxes=(list,parent,{r=.05,rough=.7}={})=>{const m=new T.InstancedMesh(rbox(1,1,1,r,2),clay(0xffffff,{roughness:rough}),list.length),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),tone=new T.Color();list.forEach(([x,y,z,w,h,d,c,lean=0],i)=>{m.setMatrixAt(i,M.compose(v3(x,y,z),q.setFromEuler(e.set(0,0,lean)),v3(w,h,d)));m.setColorAt(i,tone.set(c))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;parent.add(m);return m};
async function pictureOf(n){const m=texture(await plateOf(n));return new T.MeshBasicMaterial({map:m,toneMapped:false,color:new T.Color(1.25,1.25,1.2)})}
/* A case of books: single ones, rows of one series, gaps, file boxes. */
function bookcase(s,x,{w=1.7,h=2.1,rows=6,colours=[0x5f7d8f,0x96564a,0xbd9d5c,0x6f8a6b,0x746d8a,0xd9d4c8,0x3b4650,0xb7b0a2,0x86755f,0xe6e1d6],fill=.93,files=.05,wood=0x9c7a55}={}){
 const g=group(s),m=clay(wood,{roughness:.7}),list=[],room=(h-.06)/rows;g.position.set(x,0,.2);put(rbox(w,h,.015,.004),clay(new T.Color(wood).multiplyScalar(.55),{roughness:.9}),0,h/2,-.165,g);
 for(const q of [-1,1])put(rbox(.035,h,.34,.006),m,q*w/2,h/2,0,g);for(let r=0;r<=rows;r++)put(rbox(w,.028,.34,.006),m,0,.04+r*room,0,g);
 for(let r=0;r<rows;r++){let a=-w/2+.03;const y=.055+r*room;while(a<w/2-.07){const k=random();if(k>fill){a+=.04+.14*random();continue}
  if(k<files&&a<w/2-.34){const c=random()<.5?0x3f5566:0xcfc8b8;for(let q=0;q<3;q++){list.push([a+.05,y+.135,.03,.096,.27,.25,c]);a+=.1}continue}
  const many=random()<.24?3+floor(3*random()):1,c=colours[floor(random()*colours.length)],t=.017+.030*random()**1.4,k2=min(room-.05,.185+.085*random()),d=.15+.06*random();for(let q=0;q<many&&a<w/2-.05;q++){list.push([a+t/2,y+k2/2,.13-d/2-.012*random(),t-.003,k2*(many>1?1:.98+.04*random()),d,new T.Color(c).multiplyScalar(.86+.26*random())]);a+=t}}}
 boxes(list,g);return g}
async function officePlate(){
 return plateOfRoom(async s=>{
  shell(s,0xf1ece4,0xb79469,0xf6f2ea,{boards:['#a98457','#c09a6b','#94724a']});const view=await pictureOf(2);view.userData.glow=2.6;const white=clay(0xffffff,{roughness:.5});
  for(const x of [-3.30,-1.60,.10]){put(new T.PlaneGeometry(1.38,1.72),view,x,1.80,.03,s).userData.lamp=true;for(const q of [-1,0,1])put(rbox(.05,1.80,.06,.008),white,x+q*.70,1.80,.05,s);for(const q of [-1,1])put(rbox(1.45,.05,.06,.008),white,x,1.80+q*.875,.05,s);put(rbox(1.55,.035,.15,.008),white,x,.90,.085,s)}
  put(rbox(5.1,.60,.40,.012),clay(0xe4dfd3,{roughness:.6}),-1.60,.32,.24,s);put(rbox(5.16,.03,.44,.008),timber(),-1.60,.635,.24,s);for(let i=1;i<8;i++)put(rbox(.006,.52,.01,.002),clay(0xa9a294),-4.15+.6375*i,.32,.443,s);
  for(const [x,k] of [[-3.75,1.05],[-2.45,.8],[-.75,1.0],[.55,.75]]){const p=potPlant(k);p.position.set(x,.65,.24);s.add(p)}
  boxes([...Array(9)].map((_,i)=>[-1.75+i*.034,.65+.115,.22,.031,.21+.03*sin(i*2),.17,[0x5f7d8f,0xd9d4c8,0x96564a,0x3b4650][i%4]]),s);put(rbox(.34,.20,.26,.01),clay(0xc9a878),-3.05,.75,.24,s);
  bookcase(s,2.10,{w:1.25});bookcase(s,3.42,{w:1.25});const tall=potPlant(2.9);tall.position.set(1.18,0,.5);s.add(tall);
  for(const x of [-3.3,-1.1,1.1,3.3])pendant(s,x,1.5,2.35,0x2f4a4a);
 },{fov:ROOM.fov,sky:1.35,sunny:2.6,light:{bright:.74,windows:[...besides(13),...[-3.30,-1.60,.10].map(x=>inWall(x,1.80,1.38,1.72,5)),...hung([-3.3,-1.1,1.1,3.3],1.5,2.35)],...lowSun(3.75,4.75,2.0,3.05,{from:[-8.8,1.1,3.9]})}});
}
/* A calendar sheet, a speech card and other small things for the films in the office. */
const words=(x,text,l,t,size,color,weight=600)=>{x.font=`${weight} ${size}px "DejaVu Sans","Liberation Sans",sans-serif`;x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=color;x.fillText(text,l,t);return x.measureText(text).width};
const card=(w,h,map,{edge=0xffffff,thick=.022,r=.04,rim=.004}={})=>{const g=plate3(w,h,map,{thick,r,edge,rim});g.userData.nod=0;g.traverse(o=>{o.castShadow=false});return g};
/* A reading room: book cases from wall to wall, a ladder, warm lamps. */
const libraryPlate=()=>plateOfRoom(async s=>{
 shell(s,0x2c4a4c,0x8a5f3c,0xe9dfcc,{skirt:0x5a3c26,boards:['#6d4a30','#87603f','#573a25']});const wood=clay(0x6b472c,{roughness:.7});
 for(const x of [-3.18,-1.06,1.06,3.18])bookcase(s,x,{w:2.08,h:2.72,rows:8,fill:.96,files:.02,wood:0x6b472c,colours:[0x6d2f2a,0x2f5344,0x28455f,0xa9803a,0x57432f,0xcfc1a0,0x38304a,0x7d5a3a,0x8a8371,0x9a4a34]});put(rbox(8.62,.09,.44,.02),wood,0,2.78,.21,s);
 for(const q of [-.21,.21])link(v3(1.95+q,0,1.02),v3(1.95+q,2.62,.46),.022,wood,s);for(let i=1;i<9;i++){const k=i/9.2;link(v3(1.74,2.62*k,mix(1.02,.46,k)),v3(2.16,2.62*k,mix(1.02,.46,k)),.016,wood,s)}
 for(const x of [-3.2,-1.05,1.05,3.2])pendant(s,x,1.6,2.40,0x1f5a48,1.9);
},{fov:ROOM.fov,back:0x2c4a4c,sky:1.25,sunny:2.4,light:{bright:1.0,windows:[...besides(13),...hung([-3.2,-1.05,1.05,3.2],1.6,2.40,150)],...lowSun(3.6,4.7,1.9,3.0,{from:[-8.8,1.1,3.9]})}});
/* A photo studio in an old workshop, by day: white brick, tall windows with steel bars, a roll of paper between two soft
   boxes, more rolls against the wall, a rack with cameras and cases. The windows stand at the right edge, so that the wall,
   which is laid round the scene mirrored, has a whole row of them. */
const brickwork=()=>{const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d'),W=128,H=1024/24;x.fillStyle='#c9c1b3';x.fillRect(0,0,1024,1024);
 for(let r=0;r<24;r++){const tone=Array.from({length:8},()=>random());for(let i=-1;i<8;i++){const k=tone[(i+8)%8],v=k<.08?212:226+20*k;x.fillStyle=`rgb(${v|0},${v-5|0},${v-14|0})`;x.beginPath();x.roundRect(i*W+(r%2)*W/2+3,r*H+3,W-6,H-6,4);x.fill()}}const m=texture(c);m.wrapS=m.wrapT=T.RepeatWrapping;return m};
const softboxFace=()=>texture((()=>{const c=new OffscreenCanvas(256,320),x=c.getContext('2d'),g=x.createRadialGradient(128,160,10,128,160,190);g.addColorStop(0,'#fffaf0');g.addColorStop(.55,'#fff1da');g.addColorStop(1,'#e2cda8');x.fillStyle=g;x.fillRect(0,0,256,320);return c})());
const studioPlate=()=>plateOfRoom(async s=>{
 shell(s,0xefe9de,0xb79a78,0xf7f4ee,{skirt:0xe6dfd2,boards:['#b0977a','#c4ad8f','#9f8567']});const dark=clay(0x1a1d20,{roughness:.5}),steel=metal(0x8f979d,{roughness:.35}),pine=clay(0xc7a578,{roughness:.7}),frame=clay(0x272c30,{roughness:.45});
 {const m=brickwork();m.repeat.set(20/1.76,3.3/1.80);put(new T.PlaneGeometry(20,3.3),clay(0xffffff,{map:m,roughness:.9}),0,1.65,.004,s)}
 // The windows: two of three metres of steel and glass, the garden behind them, a sill with small plants.
 const view=await pictureOf(2);view.userData.glow=2.9;const x0=1.86,wide=2.74,y0=.96,high=2.04;
 put(new T.PlaneGeometry(wide,high),view,x0+wide/2,y0+high/2,.03,s).userData.lamp=true;for(let i=0;i<=4;i++)put(rbox(i%4?.030:.060,high+.06,.06,.006),frame,x0+wide*i/4,y0+high/2,.055,s);for(let i=0;i<=4;i++)put(rbox(wide+.06,i%4?.026:.060,.06,.006),frame,x0+wide/2,y0+high*i/4,.055,s);
 put(rbox(wide+.24,.05,.26,.010),clay(0xf4efe5,{roughness:.6}),x0+wide/2,y0-.05,.13,s);for(const [x,k] of [[2.16,.62],[2.62,.42],[4.24,.70]]){const p=potPlant(k);p.position.set(x,y0-.025,.15);s.add(p)}
 {const jar=(x,h,c)=>{put(new T.CylinderGeometry(.035,.040,h,24),clay(c,{roughness:.2}),x,y0-.025+h/2,.15,s);put(new T.CylinderGeometry(.022,.022,.035,20),dark,x,y0-.010+h,.15,s)};jar(3.10,.16,0x0f5a44);jar(3.22,.22,0x9a6a34);jar(3.36,.13,0xd9d2c4);jar(3.80,.19,0x2f5f74)}
 // Apple boxes under them.
 for(const [x,y,w,h,r] of [[2.35,.10,.52,.20,.03],[2.38,.30,.50,.20,-.04],[2.33,.45,.46,.10,.05]]){const b=put(rbox(w,h,.32,.010),pine,x,y,.42,s);b.rotation.y=r;put(rbox(.13,.035,.33,.012),dark,x,y+.02,.42,s).rotation.y=r}
 // The roll of sage paper: it hangs from a pole and runs out over the floor in one curve.
 {const w=2.72,hang=2.72,out=1.7,bend=.42,z0=.34,rows=[],pos=[],uv=[],ix=[];for(let i=0;i<=6;i++)rows.push([mix(hang,bend,i/6),z0]);for(let i=1;i<=10;i++){const f=i/10*PI/2;rows.push([bend*(1-sin(f)),z0+bend*(1-cos(f))])}rows.push([.004,z0+out]);
  rows.forEach(([y,z],j)=>{for(const q of [-1,1]){pos.push(-.98+q*w/2,max(.004,y),z);uv.push((q+1)/2,j/(rows.length-1))}});for(let j=0;j<rows.length-1;j++){const k=2*j;ix.push(k,k+2,k+1,k+1,k+2,k+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();put(g,clay(0x86a891,{roughness:.92,side:T.DoubleSide}),0,0,0,s);
  put(new T.CylinderGeometry(.075,.075,2.95,28),clay(0x86a891,{roughness:.9}),-.98,2.76,.32,s).rotation.z=PI/2;for(const q of [-1,1]){const x=-.98+q*1.56;put(new T.CylinderGeometry(.017,.017,2.86,14),steel,x,1.43,.32,s);for(let i=0;i<3;i++){const a=i*2.1+.5;link(v3(x,.50,.32),v3(x+.30*cos(a),.012,.32+.26*sin(a)),.012,steel,s)}}}
 for(const [x,y,w,h] of [[-2.98,2.06,.80,1.06],[.98,2.12,.72,.98]]){put(rbox(w+.08,h+.08,.20,.03),dark,x,y,.92,s);put(rbox(w,h,.012,.02),new T.MeshBasicMaterial({map:softboxFace(),toneMapped:false}),x,y,1.03,s).userData.lamp=true;s.children.at(-1).material.userData.glow=2.6;put(new T.CylinderGeometry(.016,.016,y,10),dark,x,y/2,.88,s);for(let i=0;i<3;i++){const a=i*2.1+.4;link(v3(x,.46,.88),v3(x+.34*cos(a),.01,.88+.30*sin(a)),.012,dark,s)}}
 [0xc9705a,0xe0b352,0x6b9ab4,0xf1eadc,0x7b9a83,0xd6a3a4].forEach((c,i)=>{const r=put(new T.CylinderGeometry(.048,.048,2.24+.10*(i%3),24),clay(c,{roughness:.88}),.94+i*.128,1.14,.17+.03*(i%2),s);r.rotation.z=.022*(i-2.5);r.rotation.x=-.05});
 // The rack: pine boards between steel posts, cases, lenses, cardboard boxes.
 const rack=group(s);rack.position.set(-3.82,0,.32);for(const q of [-1,1])for(const z of [-.18,.18])put(new T.CylinderGeometry(.014,.014,2.3,10),steel,q*.80,1.15,z,rack);const cases=[];
 for(let r=0;r<5;r++){put(rbox(1.66,.030,.42,.006),pine,0,.16+r*.48,0,rack);let a=-.74;while(a<.54){const k=random(),y=.176+r*.48;if(k<.44){const w=.24+.14*random(),h=.16+.15*random();cases.push([a+w/2,y+h/2,0,w,h,.30,[0xd9c9ac,0xb98d5a,0x3f6f63,0xe9e3d6,0x51606b,0xc2794f][floor(6*random())]]);a+=w+.035}
   else if(k<.72){put(rbox(.15,.105,.08,.015),dark,a+.09,y+.053,.05,rack);const l=put(new T.CylinderGeometry(.038,.044,.09,24),dark,a+.09,y+.053,.135,rack);l.rotation.x=PI/2;a+=.22}
   else if(k<.92){const h=.09+.08*random();put(new T.CylinderGeometry(.042,.042,h,24),dark,a+.05,y+h/2,.04,rack);put(new T.CylinderGeometry(.0425,.0425,.012,24),clay(0xb23a2e),a+.05,y+h*.7,.04,rack);a+=.13}else a+=.12}}boxes(cases,rack,{r:.03,rough:.6});
 {const tall=potPlant(2.5);tall.position.set(1.72,0,.62);s.add(tall)}
 put(rbox(9.2,.03,.05,.008),dark,0,3.12,1.5,s);for(let i=0;i<6;i++){const x=-3.6+i*1.45,l=put(new T.CylinderGeometry(.05,.06,.16,20),dark,x,3.0,1.5,s);l.rotation.x=-.6;put(ball3(.04,14),lit(0xffe2b4,1.5),x,2.93,1.55,s)}
},{fov:ROOM.fov,sky:1.45,sunny:2.4,light:{bright:.70,windows:[...besides(15),inWall(3.23,1.98,2.74,2.04,6),[-3.38,1.53,1.05,.80,0,0,0,1.06,0,7,6.3,5.1],[.62,1.63,1.05,.72,0,0,0,.98,0,7,6.3,5.1],...hung([-3.6,-2.15,-.7,.75,2.2,3.65],1.55,2.92,26)],...lowSun(3.75,4.75,1.9,3.0,{from:[-8.8,1.1,3.9]})}});
/* Clothes: a shirt on a hanger, a rail full of them, folded piles, parcels. */
/* A T-shirt on a hanger: the cloth falls in folds from the shoulders, the short sleeves hang down at the sides.
   Front and back are two sheets that meet at the seams. */
const cloth=(list,index,n,m,at)=>{const o=list.length/3;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)list.push(...at(i/n*2-1,j/m));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i,b=a+n+1;index.push(a,b,a+1,a+1,b,b+1)}};
let sewn;const shirt=(colour)=>{sewn||=(()=>{const p=[],q=[],rim=u=>max(0,1-u*u)**.55;
  for(const f of [1,-1]){
   cloth(p,q,34,22,(u,v)=>{const x=f*u*(.205-.018*S(0,.35,v)+.022*v),neck=(f>0?.055:.022)*(1-S(.22,.36,abs(u)))*(1-S(0,.25,v)),y=-.62*v-.34*abs(x)*(1-v)**2-neck*(1-v),fold=.013*v**1.2*sin(7.5*u+(f>0?.4:2.1))+.007*v*sin(16*u+f);return[x,y,f*(.012+.026*S(0,.5,v))*rim(u)+fold*rim(u)*f]});
   for(const s of [-1,1])cloth(p,q,12,9,(u,v)=>{const w=.082-.006*v,a=[s*.176,-.088],d=[s*.42,-.907],n=[s*.907,.42],l=.20*v,x=a[0]+d[0]*l+n[0]*w*u*f*s,y=a[1]+d[1]*l+n[1]*w*u*f*s;return[x,y,f*(.017+.006*sin(5*u+s+f))*rim(u)*(1-.15*v)]})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(q);g.computeVertexNormals();return g})();
 const g=new T.Group(),m=put(sewn,clay(colour,{roughness:.92,side:T.DoubleSide}),0,0,0,g),wire=metal(0xb9bfc4,{roughness:.25,metalness:.9}),h=put(new T.TorusGeometry(.022,.0035,8,24,PI*1.3),wire,0,.062,0,g);h.rotation.z=-.5;put(new T.CylinderGeometry(.0035,.0035,.07,8),wire,0,.01,0,g);
 const rib=[];for(let i=0;i<=20;i++){const a=i/20*2*PI,c=cos(a);rib.push(v3(.066*sin(a),-.024-(c>0?.040:.010)*abs(c)**.8,.018*c))}tubeOf(rib.slice(0,20),.0045,clay(colour,{roughness:.95}),g,true,60);return g};
function rail(colours,{w=1.5,h=1.62,n=15}={}){const g=new T.Group(),k=metal(0x23292e);link(v3(-w/2,h,0),v3(w/2,h,0),.014,k,g);for(const s of [-1,1]){link(v3(s*w/2,0,0),v3(s*w/2,h,0),.014,k,g);link(v3(s*w/2,.03,-.24),v3(s*w/2,.03,.24),.014,k,g)}const list=[];for(let i=0;i<n;i++){const q=shirt(colours[i%colours.length]);q.position.set(-w/2+.10+i*(w-.2)/(n-1),h-.085,0);q.rotation.y=PI/2-.30+.10*sin(i*2.3);g.add(q);list.push(q)}g.userData.list=list;return g}
const parcel=(w=.30,h=.20,d=.24,tone=0xc4935a)=>{const g=new T.Group();put(rbox(w,h,d,.006),clay(tone,{roughness:.85}),0,h/2,0,g);put(new T.BoxGeometry(w+.002,.002,.05),clay(0xe6c998,{roughness:.4}),0,h+.001,0,g);put(new T.BoxGeometry(.05,h*.35,.002),clay(0xe6c998,{roughness:.4}),0,h*.82,d/2+.001,g);const l=put(new T.PlaneGeometry(.10,.07),clay(0xffffff),w*.22,h*.5,d/2+.002,g);l.castShadow=false;return g};
/* A clothes shop: rails, shelves with folded clothes, a mirror, a plant. */
const shopPlate=()=>plateOfRoom(async s=>{
 shell(s,0xf2ece2,0xc6a078,0xfaf6ee,{boards:['#b28a60','#c79d72','#9d7750']});const tones=[0xb5523c,0x3a6f8c,0xcf9b42,0x47604f,0xe6e0d4,0x2f3944,0x91697f,0xc98660],oakOf=timber();
 const a=rail(tones,{w:1.9,n:22,h:1.6});a.position.set(-3.2,0,.6);s.add(a);const b=rail([...tones].reverse(),{w:1.7,n:20,h:1.6});b.position.set(3.35,0,.62);s.add(b);
 for(const x of [-1.05,.72]){const pile=[];for(const q of [-1,1])put(rbox(.03,2.12,.36,.006),oakOf,x+q*.80,1.06,.2,s);for(let r=0;r<6;r++){put(rbox(1.60,.03,.36,.006),oakOf,x,.10+r*.40,.2,s);if(r===5)break;let u=-.72;while(u<.62){const c=tones[floor(random()*8)],n=3+floor(4*random());if(random()<.12){put(rbox(.24,.13,.30,.01),clay(0xd8b98a),x+u+.13,.18+r*.40,.2,s);u+=.29;continue}for(let k=0;k<n;k++)pile.push([x+u+.13+.008*(random()-.5),.139+r*.40+k*.046,.21,.245,.043,.27,random()<.55?c:tones[floor(random()*8)]]);u+=.285}}boxes(pile,s,{r:.10,rough:.95})}
 const glass2=put(new T.CircleGeometry(.36,56),clay(0xbfd0d6,{roughness:.08,metalness:.7}),2.02,1.72,.04,s);put(new T.TorusGeometry(.36,.022,14,64),metal(0xb08a4a,{roughness:.3}),2.02,1.72,.04,s);glass2.castShadow=false;const p=potPlant(2.7);p.position.set(2.02,0,.42);s.add(p);
 for(const x of [-3.2,-1.05,.72,3.3])pendant(s,x,1.5,2.42,0xe9dcc2);
},{fov:ROOM.fov,back:0xf0e8dc,sky:1.3,sunny:2.6,light:{bright:.76,windows:[...besides(14),...hung([-3.2,-1.05,.72,3.3],1.5,2.42,110)],...lowSun(2.9,3.8,1.3,2.9,{from:[-6.6,1.0,4.4]})}});
/* A street in the late afternoon: fronts of houses, trees, warm windows. */
const streetPlate=()=>plateOfRoom(async s=>{
 const sky=sheet(16,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8fb6d6');g.addColorStop(.6,'#e6dcc6');g.addColorStop(1,'#f3cf9a');x.fillStyle=g;x.fillRect(0,0,w,h)});put(new T.PlaneGeometry(40,16),new T.MeshBasicMaterial({map:sky,toneMapped:false}),0,6,-6,s);
 const f=put(new T.PlaneGeometry(40,20),clay(0x5b5d60,{roughness:.9}),0,0,4,s);f.rotation.x=-PI/2;put(new T.BoxGeometry(40,.14,2.4),clay(0xb9b2a6),0,.07,-1.2,s);
 const fronts=[0xd9b98f,0xb86a4a,0xe6ddcb,0x8fa3a8,0xcf9a5c,0x9a6a58,0xdcd2be];let x=-9.5;for(let i=0;x<9.5;i++){const w=1.9+1.3*random(),h=3.4+2.6*random(),g=group(s);g.position.set(x+w/2,0,-3);put(new T.BoxGeometry(w-.06,h,1.4),clay(fronts[i%7],{roughness:.9}),0,h/2,0,g);
  const rows=floor(h/.95),cols=max(2,floor(w/.62));for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const on=random()<.35;put(new T.PlaneGeometry(.34,r?.52:.70),on?lit(0xffd9a0,1.5):clay(0x34424c,{roughness:.2}),(c-(cols-1)/2)*(w/cols),.55+r*.95,.71,g)}put(new T.BoxGeometry(w-.02,.10,.5),clay([0x2f6f5a,0xb0452f,0x2f4f7f][i%3]),0,1.05,.85,g);x+=w}
 for(let i=0;i<6;i++){const tx=-7.5+i*3+random(),g=group(s);g.position.set(tx,0,-1.1);put(new T.CylinderGeometry(.06,.09,1.7,12),clay(0x5b4330),0,.85,0,g);for(let k=0;k<16;k++)put(ball3(.32+.22*random(),14),clay([0x4f7f3a,0x6b9a45,0x3f6b33][k%3],{roughness:.9}),1.3*(random()-.5),2.1+1.1*random(),.8*(random()-.5),g)}
 for(let i=0;i<9;i++)put(ball3(.07),lit(0xffcf8a,1.9),-8+i*2,1.9+.3*sin(i),.4,s);
},{blur:9,fov:44,at:[0,2.1,0],from:[0,1.6,9.5],back:0xe6dcc6,sky:1.5,sunny:2.8});
