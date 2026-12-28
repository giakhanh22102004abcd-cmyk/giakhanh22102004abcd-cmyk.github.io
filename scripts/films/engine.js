/* The film stage: camera, light, ground and the props that all project films share. A film file
   (leaf.js, hive.js ...) sets self.film with its steps, a build() and a camera path. Time runs only
   through frame(t), so every frame can be drawn again exactly. Units: about one metre. */
'use strict';
// Every file is found from the top folder of the site, wherever that is, and carries the version mark of the page.
const ROOT=new URL('../../',self.location.href).href,MARK=self.location.search,fromTop=f=>/^(https?|blob|data):/.test(f)?f:ROOT+f.replace(/^\//,'')+(f.includes('?')?'':MARK);
importScripts(fromTop('vendor/three-films.min.js'));
{const load=self.importScripts;self.importScripts=(...files)=>{files=files.filter(f=>!/three/.test(f)).map(fromTop);if(files.length)load(...files)}}
// self.told, set by live-engine.js, hears how far the building has come: from 0 to 1, and a step for every file that arrives.
{const get=self.fetch.bind(self);self.fetch=(url,o)=>get(typeof url==='string'?fromTop(url):url,o).then(r=>{self.told?.();return r})}
importScripts('world-kit.js');

const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const S=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};               // eases in and out
const Q=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*t*(t*(t*6-15)+10)};     // the same, softer
const out=(a,b,t)=>1-(1-clamp((t-a)/(b-a)))**3;                           // arrives gently
const pop=(a,t,d=.55)=>{t=clamp((t-a)/d);return t<=0?0:1+2.4*(t-1)**3+1.4*(t-1)**2}; // a little too far, then back
const hump=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t));                            // in, stay, out
const clay=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.62,metalness:0,...o});
const lit=(color,power=1,o={})=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),toneMapped:false,...o});
const air=(color,opacity=1,o={})=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,...o});
const put=(geometry,material,x=0,y=0,z=0,parent=null)=>{const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=!material.transparent&&!material.isMeshBasicMaterial;parent?.add(m);return m};
const rbox=(w,h,d,r=.02,n=4)=>new T.RoundedBoxGeometry(w,h,d,n,min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4));
const ball3=(r,n=32)=>new T.SphereGeometry(r,n,n*.7|0);
const capsule=(r,l)=>new T.CapsuleGeometry(r,l,8,20);
const group=(parent,...kids)=>{const g=new T.Group();if(kids.length)g.add(...kids);parent?.add(g);return g};
const link=(a,b,r,material,parent)=>{const d=b.clone().sub(a),l=d.length(),m=put(new T.CylinderGeometry(r,r,1,12),material,0,0,0,parent);m.position.copy(a).add(b).multiplyScalar(.5);m.scale.y=l;m.quaternion.setFromUnitVectors(v3(0,1,0),d.divideScalar(l||1));return m};
const tubeOf=(points,r,material,parent,closed=false,n=0)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),n||points.length*10,r,12,closed),material,0,0,0,parent);
const show=(o,k)=>{o.visible=k>.001;o.scale.setScalar(max(1e-4,k));return o};
/* Rays against one mesh, thousands of them while a person gets his hair and brows. The triangles lie in flat arrays, in
   packs with a ball round each, and a ray only looks into the packs that it meets. d has the length 1. Gives the
   distances of all hits, on either side of the skin and in no order. */
const raysOf=mesh=>{
 mesh.updateMatrixWorld();const p=mesh.geometry.attributes.position,ix=mesh.geometry.index,n=(ix?ix.count:p.count)/3,V=new Float64Array(n*9),a=v3(),many=32,packs=Math.ceil(n/many),ball=new Float64Array(packs*4);
 for(let i=0;i<n*3;i++)a.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(mesh.matrixWorld).toArray(V,i*3);
 for(let k=0;k<packs;k++){
  const from=k*many*9,to=min(n,(k+1)*many)*9,low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9];for(let i=from;i<to;i++){const c=i%3;low[c]=min(low[c],V[i]);high[c]=max(high[c],V[i])}
  const m=low.map((x,c)=>(x+high[c])/2);let r=0;for(let i=from;i<to;i+=3)r=max(r,Math.hypot(V[i]-m[0],V[i+1]-m[1],V[i+2]-m[2]));ball.set([...m,r+1e-6],k*4);
 }
 return ({x:ox,y:oy,z:oz},{x:dx,y:dy,z:dz})=>{
  const hits=[];
  for(let k=0;k<packs;k++){
   const cx=ball[k*4]-ox,cy=ball[k*4+1]-oy,cz=ball[k*4+2]-oz,r=ball[k*4+3],s=cx*dx+cy*dy+cz*dz;if(s<-r||cx*cx+cy*cy+cz*cz-s*s>r*r)continue;
   for(let i=k*many*9,end=min(n,(k+1)*many)*9;i<end;i+=9){
    const ax=V[i],ay=V[i+1],az=V[i+2],ex=V[i+3]-ax,ey=V[i+4]-ay,ez=V[i+5]-az,fx=V[i+6]-ax,fy=V[i+7]-ay,fz=V[i+8]-az,px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,det=ex*px+ey*py+ez*pz;if(!det)continue;
    const tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)/det;if(u<0||u>1)continue;
    const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,w=(dx*qx+dy*qy+dz*qz)/det;if(w<0||u+w>1)continue;
    const t=(fx*qx+fy*qy+fz*qz)/det;if(t>=0)hits.push(t);
   }
  }
  return hits;
 };
};

/* A picture painted on a canvas: icons and bars only, never words, so that one film serves both languages. */
const sheet=(w,h,paint)=>{const c=new OffscreenCanvas(w,h),x=c.getContext('2d');const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.redraw=(...a)=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);paint(x,w,h,...a);map.needsUpdate=true};map.redraw(0);return map};
const ICON={
 person:'M12 12.2a4.1 4.1 0 1 0 0-8.2 4.1 4.1 0 0 0 0 8.2zM4.4 20.4c.5-4.1 3.5-6.4 7.6-6.4s7.1 2.3 7.6 6.4z',
 clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-.9 4h1.8v4.7l3.4 2-0.9 1.6-4.3-2.5z',
 calendar:'M5 5h3V3h2v2h4V3h2v2h3v15H5zm2 5v8h10v-8z',
 check:'M9.6 17.6 4 12l1.9-1.9 3.7 3.7 8.5-8.5L20 7.2z',
 cross:'M6.3 4.4 12 10.1l5.7-5.7 1.9 1.9-5.7 5.7 5.7 5.7-1.9 1.9-5.7-5.7-5.7 5.7-1.9-1.9 5.7-5.7-5.7-5.7z',
 warn:'M12 3 1.8 20.6h20.4zM10.9 9.4h2.2v5.4h-2.2zm0 6.6h2.2v2.2h-2.2z',
 crown:'M3 7.4l4.6 3.8L12 4.4l4.4 6.8L21 7.4 19.4 18H4.6z',
 leaf:'M20 3.6C9.4 3.4 4 8.4 4 14.6c0 1.6.4 3 1 4.1L3.6 20.4l1.4 1.2 1.6-1.9c1.2.7 2.6 1 4 1 7-.1 9.6-7.4 9.4-17.1zM7 17c2.6-4 5.6-6.6 9.4-8.6-3 2.6-5.7 5.6-7.8 9.4z',
 heart:'M12 20.4C5 15.4 2.6 12 2.6 8.6 2.6 5.8 4.8 4 7.2 4c2 0 3.7 1 4.8 2.8C13.1 5 14.8 4 16.8 4c2.4 0 4.6 1.8 4.6 4.6 0 3.4-2.4 6.8-9.4 11.8z',
 search:'M10.4 3.4a7 7 0 1 0 4.2 12.6l4.8 4.8 1.7-1.7-4.8-4.8a7 7 0 0 0-5.9-10.9zm0 2.4a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2z',
 play:'M7 4.2 19.4 12 7 19.8z',star:'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17.1l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z',
 bell:'M12 3a6 6 0 0 0-6 6v4.6L4 17h16l-2-3.4V9a6 6 0 0 0-6-6zm-2.4 15.4h4.8a2.4 2.4 0 0 1-4.8 0z',
 flag:'M6 3h2v1h11l-3 4 3 4H8v9H6z',
 drop:'M12 3c3.6 4.6 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2.4-6.4 6-11z',smoke:'M3 15h13v3H3zM17 15h1.6v3H17zM19.6 15H21v3h-1.4zM18 5.5c0 1.8-3 1.8-3 4V13h1.6v-3.2c0-1.4 3-1.4 3-4.3z',
 gauge:'M12 4.4a9.4 9.4 0 0 0-9.4 9.4c0 2 .6 3.8 1.7 5.3h15.4a9.4 9.4 0 0 0-7.7-14.7zm5 5-3.4 5a2 2 0 1 1-1.4-1z',
 file:'M6 2.6h8.4L19 7.2v14.2H6zm7.4 1.8v3.9h3.8zM8.4 12h8v1.6h-8zm0 3.4h8V17h-8z',chat:'M3 4h18v13H10.5L6 21v-4H3z',image:'M3 4.6h18v14.8H3zm2 2v9l4.4-4.6 3.4 3.4 2.4-2.2 3.8 3.6V6.6zm9.6 1.6a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4z',cart:'M2 4h3l2.4 10.6h10.4L20.4 7H7.2zM8.6 17a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zm8 0a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8z'
};
const icon=(x,name,cx,cy,size,color)=>{x.save();x.translate(cx-size/2,cy-size/2);x.scale(size/24,size/24);x.fillStyle=color;x.fill(new Path2D(ICON[name]));x.restore()};
const pill=(x,l,t,w,h,color,r=h/2)=>{x.fillStyle=color;x.beginPath();x.roundRect(l,t,max(.01,w),h,min(r,w/2,h/2));x.fill()};

/* A thin plate with a picture on its front. face: it keeps turning to the viewer. rim: the width of the frame. */
const facing=[];
const tile=(w,h,r)=>{const s=new T.Shape(),a=w/2,b=h/2,q=clamp(r,1e-4,min(a,b)-1e-4),n=.5523*q;
 s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.bezierCurveTo(a-q+n,-b,a,-b+q-n,a,-b+q);s.lineTo(a,b-q);s.bezierCurveTo(a,b-q+n,a-q+n,b,a-q,b);s.lineTo(-a+q,b);s.bezierCurveTo(-a+q-n,b,-a,b-q+n,-a,b-q);s.lineTo(-a,-b+q);s.bezierCurveTo(-a,-b+q-n,-a+q-n,-b,-a+q,-b);return s};
const slab=(w,h,d,r)=>{const e=min(.008,d*.3),g=new T.ExtrudeGeometry(tile(w-2*e,h-2*e,r-e),{depth:d-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:3,curveSegments:18});g.translate(0,0,-d/2+e);return g};
const pane=(w,h,r)=>{const g=new T.ShapeGeometry(tile(w,h,r),18),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
function plate3(w,h,map,{thick=.035,r=.05,edge=0xf4f7f5,glow=1,back=false,face=true,rim=.012}={}){
 const g=new T.Group(),body=put(slab(w,h,thick,r),clay(edge,{roughness:.5}),0,0,0,g);
 const screen=put(pane(w-2*rim,h-2*rim,max(.002,r-rim)),new T.MeshBasicMaterial({map,color:new T.Color(glow,glow,glow),toneMapped:false,transparent:true}),0,0,thick/2+.002,g);screen.castShadow=screen.receiveShadow=false;
 if(back){const rear=screen.clone();rear.rotation.y=PI;rear.position.z*=-1;g.add(rear)}
 g.userData={body,screen,map};if(face)facing.push(g);
 return g;
}
function phone(paint,{w=.62,h=1.24,face=true}={}){
 const map=sheet(512,1024,paint),g=plate3(w,h,map,{thick:.075*h/1.24,r:.12*w/.62,edge:0x10181d,face,rim:.045*w/.62});g.userData.body.material.roughness=.3;g.userData.body.material.metalness=.4;
 return g;
}
/* A small wooden figure. hat: 'non' (the conical hat of a grower), 'veil' (a beekeeper), or hair. */
function person({shirt=0x4c8f7a,trousers=0x2b3b46,skin=0xe2b48f,hair=0x2a211c,hat='',coat=false}={}){
 const root=new T.Group(),cloth=clay(shirt),flesh=clay(skin,{roughness:.55}),leg=clay(trousers),shoe=clay(0x1b2227,{roughness:.4});
 for(const s of [-1,1]){put(capsule(.062,.33),leg,s*.075,.27,0,root);put(rbox(.105,.07,.2,.034),shoe,s*.078,.036,.028,root)}
 const profile=[[0,.44],[.118,.45],[.136,.50],[.128,.60],[.142,.74],[.158,.84],[.136,.92],[.07,.965],[0,.97]].map(([x,y])=>new T.Vector2(x,y));
 const torso=put(new T.LatheGeometry(new T.SplineCurve(profile).getPoints(40),36),cloth,0,0,0,root);torso.scale.z=.74;
 if(coat){const tail=put(new T.LatheGeometry([[.15,.30],[.152,.46],[.146,.60]].map(p=>new T.Vector2(...p)),36),clay(shirt,{side:T.DoubleSide}),0,0,0,root);tail.scale.z=.8}
 put(new T.CylinderGeometry(.045,.052,.08,18),flesh,0,.985,0,root);
 const head=group(root);head.position.set(0,1.02,0);
 put(ball3(.124),flesh,0,.118,.004,head).scale.set(.95,1.1,1);
 put(ball3(.016,12),flesh,0,.105,.124,head);
 if(hat==='non'){
  const straw=clay(0xe8d3a0,{roughness:.8,side:T.DoubleSide}),cone=put(new T.ConeGeometry(.285,.2,64,6,true),straw,0,.265,0,head);
  for(let i=1;i<6;i++){const y=.165+.2*i/6,r=.285*(1-i/6);const ring=put(new T.TorusGeometry(r+.002,.003,6,60),clay(0xc6a869),0,y,0,head);ring.rotation.x=PI/2}
  put(ball3(.128),clay(hair,{roughness:.8}),0,.128,-.012,head).scale.set(.99,1.02,.99);head.children[head.children.length-1].scale.z=.94;head.children[head.children.length-1].position.z=-.022;cone.rotation.x=-.05;
 }else if(hat==='veil'){
  put(new T.CylinderGeometry(.25,.255,.016,48),clay(0xf1ece0),0,.2,0,head);put(new T.CylinderGeometry(.12,.135,.1,40),clay(0xf1ece0),0,.25,0,head);
  const net=put(new T.CylinderGeometry(.2,.17,.3,40,1,true),new T.MeshStandardMaterial({color:0x39424a,transparent:true,opacity:.34,side:T.DoubleSide,roughness:.9}),0,.05,0,head);net.castShadow=false;
 }else{
  const cap=put(new T.SphereGeometry(.134,36,20,0,2*PI,0,.56*PI),clay(hair,{roughness:.72}),0,.127,-.008,head);cap.scale.set(.97,1.1,1.02);cap.rotation.x=-.42;
 }
 const arms=[-1,1].map(s=>{
  const shoulder=group(root),elbow=group(shoulder);shoulder.position.set(s*.168,.872,0);
  put(capsule(.044,.15),cloth,0,-.095,0,shoulder);elbow.position.y=-.205;put(capsule(.038,.14),coat||hat==='veil'?cloth:flesh,0,-.085,0,elbow);const hand=put(ball3(.045,18),flesh,0,-.195,0,elbow);
  return {shoulder,elbow,hand,s};
 });
 /* Arms in radians: how far forward, how far out, how much the elbow bends. */
 const pose=(k,forward=0,away=.12,bend=.15)=>{const a=arms[k];a.shoulder.rotation.set(-forward,0,a.s*away);a.elbow.rotation.x=-bend};
 pose(0);pose(1);
 return {root,head,arms,pose};
}
/* A round table that carries a scene. Marks along its rim show that the view turns. */
function table({r=2.1,top=0x16303a,side=0x0c1d25,mark=0x7ff0c8,marks=36}={}){
 const g=new T.Group();
 const profile=[[0,-.16],[r*.96,-.16],[r*1.0,-.12],[r*1.0,-.03],[r*.985,0],[0,0]].map(([x,y])=>new T.Vector2(x,y));
 put(new T.LatheGeometry(profile,128),clay(top,{roughness:.55,metalness:.05}),0,0,0,g);
 const glow=lit(mark,.95);const ring=put(new T.TorusGeometry(r*.93,.0085,8,160),glow,0,.004,0,g);ring.rotation.x=PI/2;
 for(let i=0;i<marks;i++){const a=i/marks*2*PI,long=i%3===0;const m=put(new T.BoxGeometry(long?.09:.045,.004,.012),lit(mark,long?.8:.35),r*.88*cos(a),.004,r*.88*sin(a),g);m.rotation.y=-a}
 g.userData={r};return g;
}
/* A ring of light on the ground, a pin above a thing, and an arrow of beads that run along a line. */
const halo=(r,color,power=1,thick=.018)=>{const g=new T.Group(),line=put(new T.TorusGeometry(r,thick,10,120),lit(color,power,{transparent:true}),0,0,0,g);line.rotation.x=PI/2;const area=put(new T.CircleGeometry(r,80),air(color,.16),0,.002,0,g);area.rotation.x=-PI/2;g.userData={line,area};return g};
function beads(points,color,{n=9,r=.022,power=1.5}={}){
 const curve=new T.CatmullRomCurve3(points),g=new T.Group(),m=lit(color,power,{transparent:true}),list=Array.from({length:n},()=>put(ball3(r,14),m,0,0,0,g));
 g.run=(t,k=1,span=1)=>{m.opacity=k;g.visible=k>.01;list.forEach((b,i)=>{const u=((t+i/n)%1)*span;curve.getPointAt(clamp(u),b.position);b.scale.setScalar(max(.001,sin(PI*clamp(u/span))**.5))})};
 g.curve=curve;return g;
}
const TONES={ // the middle and the edge of the backdrop
 green:['#12483c','#061a19'],honey:['#54380f','#1a0f05'],paper:['#f7f4ec','#ddd4c2'],deep:['#12506a','#04182a'],
 indigo:['#2a3570','#0a0f28'],plum:['#54305f','#170b20'],teal:['#0f4d5a','#041a22'],slate:['#34485c','#0d161f'],wine:['#5e2436','#1c090f'],dusk:['#3a3f7c','#0e1130'],ink:['#2c3f47','#0c161b']
};
function backdrop(tone){
 const [a,b]=TONES[tone],c=new OffscreenCanvas(480,300),x=c.getContext('2d'),g=x.createRadialGradient(240,128,10,240,150,320);
 g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,480,300);
 // A little grain keeps the gradient free of bands once it is a film.
 const d=x.getImageData(0,0,480,300);for(let i=0;i<d.data.length;i+=4){const n=(random()-.5)*5;for(let k=0;k<3;k++)d.data[i+k]+=n}x.putImageData(d,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
}
let renderer,canvas,scene,camera,play,sun,skyLight,sideLight,starts=[],total=0;
/* A change of scene is a real dissolve: the moment is drawn once with the people and once with what is
   shown in their place, and the second picture is laid over the first. A film says how far the change
   is through dissolve(0..1); the end of a film dissolves into its first picture. */
let pass=0,blend=0,sheetOf,ink;
const dissolve=x=>{blend=x;return pass===1?0:pass===2?1:x};
const eye=v3(),look=v3();
/* wide: {cx,cy,zoom} for the first screen of the site. The middle of the scene falls on cx, cy (parts of
   the picture), zoom above 1 leaves more room around it. The flat pictures that some films hold in front
   of the background grow with it. */
let wide=null,shot=null;const veils=new Map();
const cuts=()=>[].concat(self.film.cut??[]);
const viewAt=(t,W=canvas.width,H=canvas.height)=>{const v={};for(const k of ['cx','cy','zoom']){const q=wide[k];if(!Array.isArray(q)){v[k]=q;continue}let x=q[0];starts.forEach((s,i)=>{if(i)x=mix(x,q[i],cuts().some(c=>abs(s-c)<.3)?+(t>=cuts().find(c=>abs(s-c)<.3)):S(s-.35,s+.9,t))});v[k]=mix(x,q[0],S(total-.9,total,t))}
 // A shot can bring a framing of its own.
 Object.assign(v,shot?.frame?.[W>1.4*H?'wide':'square']);
 // On the first screen the row of things to try stands under the scene: it moves up a little.
 if(self.trial&&W>1.4*H){v.cy-=.11;v.zoom*=1.16}
 v.fw=2*max(v.cx,1-v.cx)*W;v.fh=2*max(v.cy,1-v.cy)*H;return v};
function widen(){
 scene.traverse(o=>{const g=o.geometry?.parameters;if(!o.isMesh||veils.has(o)||g?.width!==1.6||g?.height!==1||!o.material.map)return;
  // The flat picture covers the widest view of the film. It is enlarged until its own width fills that view.
  const W=canvas.width,H=canvas.height,list=k=>[].concat(wide[k]),half=max(...list('cx').map(c=>max(c,1-c)))*2,tall=max(...list('cy').map(c=>max(c,1-c)))*2,z=max(...list('zoom'));
  const K=1.05*z*tall,R=1.05*z*half*W/H/1.6,uv=o.geometry.attributes.uv,span=min(1,1/R)*1.0;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*R*span,.5+(uv.getY(i)-.5)*K*span);
  o.material.map.wrapS=o.material.map.wrapT=T.MirroredRepeatWrapping;o.material.map.needsUpdate=true;veils.set(o,[R,K])});
}
/* bare: for the pictures in the list of projects. The things that a film is about stand on a quiet dark
   ground, without the room around them. A film can name these things in self.show, and self.floor is the
   height at which they stand and cast a shadow. */
let bare=false;const rooms=new Set();
function clear(){
 const keep=new Set();for(const o of self.show||[])o.traverse(q=>keep.add(q));
 scene.traverse(o=>{
  if(!o.isMesh&&!o.isSprite)return;if(keep.size){if(!keep.has(o))rooms.add(o);return}
  o.geometry.computeBoundingSphere();const s=o.getWorldScale(v3()),flat=o.geometry.parameters;if(o.geometry.boundingSphere.radius*max(s.x,s.y,s.z)>2.3||flat?.width===1.6&&flat?.height===1)rooms.add(o)});
 scene.background=backdrop('ink');
 if(self.floor!==undefined){const m=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.5}));m.rotation.x=-PI/2;m.position.y=self.floor;m.receiveShadow=true;scene.add(m)}
}
/* A graphics card finishes a material, and takes in the shape of a thing, only when it draws it for the first time. That
   can take half a second or more. The live scene gets this over with while it opens: one small picture in which
   everything appears that comes later in the film. Afterwards nothing halts under the hand of the visitor. */
function warmUp(){
 const W=canvas.width,H=canvas.height,shown=[],free=[];
 scene.traverse(o=>{if(o.isLight)return;if(o.frustumCulled){o.frustumCulled=false;free.push(o)}if(!o.visible){o.visible=true;shown.push(o)}});
 renderer.setSize(64,40,false);renderer.shadowMap.autoUpdate=true;renderer.render(scene,camera);if(self.film.corners!==0)corners(.5);
 if('filter' in ink){for(const k of [.004,.010,.016,.024]){ink.filter=`blur(${(k*H).toFixed(1)}px)`;ink.drawImage(canvas,0,0,W,H)}ink.filter='none'} // the soft background of the close shots
 if(self.inner)stage(self.inner[2]);
 ink.drawImage(canvas,0,0);
 const gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); // waits until the card is done
 for(const o of shown)o.visible=false;for(const o of free)o.frustumCulled=true;renderer.setSize(W,H,false);kept=null;
}
/* Shadows as a window or a bright sky throws them: sharp where a thing touches the ground, softer the further away it is.
   For every point it is first looked up how far away the things are that stand between it and the light, then how much of
   the light gets past them. shadow.radius says how fast the edge grows with that distance. */
function softShadows(look,taps){
 const code=T.ShaderChunk.shadowmap_pars_fragment,from=code.indexOf('float getShadow('),to=code.indexOf('vec2 cubeToUV(');if(from<0||to<from)return;
 const spiral=(i,n,wide,turn)=>`float r=sqrt((float(${i})+.5)/${n}.),f=float(${i})*2.39996323+${turn};vec2 o=turned*(r*${wide}*vec2(cos(f),sin(f)));`;
 T.ShaderChunk.shadowmap_pars_fragment=code.slice(0,from)+`float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowBias,float shadowRadius,vec4 shadowCoord){
shadowCoord.xyz/=shadowCoord.w;shadowCoord.z+=shadowBias;
vec3 px=dFdx(shadowCoord.xyz),py=dFdy(shadowCoord.xyz);float area=px.x*py.y-px.y*py.x;
vec2 lean=abs(area)<1e-13?vec2(0.):clamp(vec2(py.y*px.z-px.y*py.z,px.x*py.z-py.x*px.z)/area,-.7,.7);
if(shadowCoord.x<0.||shadowCoord.x>1.||shadowCoord.y<0.||shadowCoord.y>1.||shadowCoord.z>1.)return 1.;
float most=min(.10*shadowRadius,.024),a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),sum=0.,many=0.;mat2 turned=mat2(cos(a),sin(a),-sin(a),cos(a));
for(int i=0;i<${look};i++){${spiral('i',look,'most','0.')}float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+o));if(d<shadowCoord.z+dot(lean,o)){sum+=d;many+=1.;}}
if(many<.5)return 1.;
float wide=clamp((shadowCoord.z-sum/many)*shadowRadius,1.4/shadowMapSize.x,most),lit=0.;
for(int i=0;i<${taps};i++){${spiral('i',taps,'wide','1.')}lit+=texture2DCompare(shadowMap,shadowCoord.xy+o,shadowCoord.z+dot(lean,o));}
return lit/${taps}.;}
`+code.slice(to);
}
async function open({name,W,H,view,plain}){
 if(view)self.wide=view;
 importScripts('/scripts/films/'+name+'.js');self.told?.(.18);
 const film=self.film;canvas=new OffscreenCanvas(W,H);sheetOf=new OffscreenCanvas(W,H);ink=sheetOf.getContext('2d',{alpha:false});
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setSize(W,H,false);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=film.exposure??1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;orbit?softShadows(8,14):softShadows(8,18);
 if(view){wide=view;self.wide=view;renderer.setSize(Math.round(1.6*H),H,false)}
 scene=new T.Scene();if(orbit)scene.fog=new T.Fog(0,1e3,1e4);camera=new T.PerspectiveCamera(film.lens??26,W/H,.1,80);scene.background=backdrop(film.tone);scene.environment=studio(renderer);
 const L={sun:3.2,sky:1.35,fill:1.1,rim:2.4,warm:0xffe3bd,above:0xcfe4ff,below:0x2a3b36,cool:0x9fd4ff,...film.light};
 const lamp=(color,power,x,y,z)=>{const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l,l.target);return l};
 const still=L.from,deep=still?46:24;sun=lamp(L.warm,L.sun,...(still||[-4.4,6.4,4.8]));const fill=lamp(0xe2efff,L.fill,5,2.4,5.5),rim=lamp(L.cool,L.rim,3.5,4.2,-5.4);skyLight=new T.HemisphereLight(L.above,L.below,L.sky);scene.add(skyLight);sideLight=fill;
 sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);const s=film.reach??3;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:.5,far:deep});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=(film.soft??.05)*(deep-.5)/(2*s);
 // The lights turn with the viewer, so that no side of the scene falls dark while the view goes round. In the open, where light.from
 // says where the sun is, it stays there: the shadows lie still while the camera travels.
 self.follow=(turn)=>{const turnLamp=(l,x,y,z)=>{l.position.set(x*cos(turn)+z*sin(turn),y,-x*sin(turn)+z*cos(turn)).add(look);l.target.position.copy(look);l.target.updateMatrixWorld()};if(still){sun.position.set(...still).add(look);sun.target.position.copy(look);sun.target.updateMatrixWorld()}else turnLamp(sun,-3.6,5.8,4.6);turnLamp(fill,4.6,1.8,4.6);turnLamp(rim,2.8,3.8,-5.2)};
 // While the film waits for a file, the card already hears of the materials that stand in the scene. It works on them beside everything else.
 if(orbit){const told=self.told,met=new Set();let due=false;self.told=to=>{told?.(to);if(to!==undefined||due)return;due=true;setTimeout(()=>{due=false;for(const o of scene.children)if(!o.isLight&&!met.has(o)){met.add(o);renderer.compile(o,camera,scene)}})}}
 self.told?.(.26);play=await film.build(scene);self.told?.(.78);if(wide){renderer.setSize(W,H,false);widen()}
 bare=!!plain;if(bare){scene.updateMatrixWorld(true);clear()}
 scene.traverse(o=>{if(o.isMesh&&o.material&&'envMapIntensity' in o.material&&!o.material.userData.env)o.material.envMapIntensity=film.reflect??.55});
 let at=0;starts=film.steps.map(s=>{const a=at;at+=s;return a});total=at;
 // All shaders are handed to the graphics card at once: it translates them side by side, one after the other takes twice as long.
 if(orbit)renderer.debug.checkShaderErrors=false;
 renderer.compile(scene,camera);
 if(orbit){
  if(film.corners!==0)corners(1,true);
  // self.inner: a picture within the picture, as in a viewfinder: where it is drawn, what is not in it, a second at which it is.
  if(self.inner){const [target,out]=self.inner;renderer.setRenderTarget(target);for(const o of scene.children)if(!o.isLight&&!out.includes(o))renderer.compile(o,camera,scene);renderer.setRenderTarget(null)}
 }
 frame(0);if(orbit){self.told?.(.86);warmUp()}let triangles=renderer.info.render.triangles;
 return {steps:film.steps,triangles};
}
/* The scene can also be drawn live, see live-engine.js. orbit then says how far the visitor has turned away from
   the view of the film, and how near he has come. While a film is drawn it is null. */
let orbit=null,kept=null;const curtains=[];
function stage(t){
 const film=self.film;
 // The moment has not changed, only the view: nothing has to move, and the shadows stay.
 const same=!!orbit&&kept?.t===t&&kept.clock===self.clock&&kept.pass===pass&&(kept.blend<.004||kept.blend>.996);renderer.shadowMap.autoUpdate=!(same&&kept.drawn);if(same){blend=kept.blend;turnTo(kept.c);return}
 let i=starts.length-1;while(i&&t<starts[i])i--;
 const c=shot=film.camera(t,i,(t-starts[i])/film.steps[i]);
 look.set(...c.at);const tilt=c.tilt;eye.set(sin(c.turn)*cos(tilt),sin(tilt),cos(c.turn)*cos(tilt)).multiplyScalar(c.far).add(look);
 camera.position.copy(eye);camera.lookAt(look);if(c.roll)camera.rotateZ(c.roll);camera.fov=c.lens||film.lens||26;camera.aspect=canvas.width/canvas.height;
 if(wide){const {cx,cy,zoom,fw,fh}=viewAt(t),W=canvas.width,H=canvas.height;camera.fov=2*Math.atan(Math.tan((c.lens||film.lens||26)/2*PI/180)*zoom*fh/H)*180/PI;camera.aspect=fw/fh;camera.setViewOffset(fw,fh,cx>=.5?0:fw-W,cy>=.5?0:fh-H,W,H)}camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 follow(c.turn);closeLight(c);
 play(t,i,c);
 for(const [o,[a,b]] of veils){o.scale.x*=a;o.scale.y*=b}
 if(bare)for(const o of rooms)o.visible=false;
 for(const p of self.people||[])p.live(t);
 clearHeads(c);
 if(orbit){kept={t,clock:self.clock,i,pass,blend,c,eye:eye.clone()};faceViewer(c.tilt,true);turnTo(c);return}
 faceViewer(c.tilt,true);
}
/* Close by, the shadow has to be fine enough for fingers, and less light comes from all round. */
let closeUp=false;
function closeLight(c){
 if(!!c.soft===closeUp)return;closeUp=!!c.soft;const q=sun.shadow.camera,s=closeUp?.55:self.film.reach??3;Object.assign(q,{left:-s,right:s,top:s,bottom:-s});q.updateProjectionMatrix();sun.shadow.radius=(self.film.soft??.05)*(q.far-q.near)/(2*s);
 sun.shadow.normalBias=closeUp?.0055:.02;sun.shadow.bias=closeUp?-.0007:-.0004;const k=closeUp?1:-1;skyLight.intensity*=.58**k;sideLight.intensity*=.62**k;sun.intensity*=1.04**k;
}
// A view from the eyes of someone in the scene: his own head does not stand in it.
const headAt=v3();
function clearHeads(c){for(const p of self.people||[])if(p.skull)p.skull.visible=!c.soft||p.skull.getWorldPosition(headAt).distanceTo(eye)>(c.hat?.46:.29)}
/* Badges and screens keep turning to the viewer. A solid thing does so only in the film: a visitor who turns the
   scene sees it from the side. */
function faceViewer(tilt,all){
 for(const g of facing)if(g.userData.flat){if(g.visible)g.quaternion.copy(g.parent?.getWorldQuaternion(new T.Quaternion()).invert()??new T.Quaternion()).multiply(camera.quaternion)}else if(g.visible&&g.userData.free!==true&&(all||!g.userData.solid)){const p=g.getWorldPosition(v3()),a=Math.atan2(eye.x-p.x,eye.z-p.z);const q=g.parent?.getWorldQuaternion(new T.Quaternion())??new T.Quaternion();g.quaternion.copy(q.invert()).multiply(new T.Quaternion().setFromEuler(new T.Euler(-(g.userData.nod??.7)*tilt,a+(g.userData.yaw||0),g.userData.roll||0,'YXZ')))}
 scene.updateMatrixWorld(true);
}
/* The visitor's own view: all the way round the point that the film looks at, or round self.pivot, and never below
   the floor. From a close shot, through someone's eyes, the view steps back when it is turned, over
   that person's head, or beside it where he wears a wide hat. self.clearing takes away what he would otherwise stand in. The blurred
   curtains that some films hang behind their subject go along, and further back the more the view differs. The
   floor fades into their colour. orbit.aim is the way to a thing that the visitor has pressed: from a to b, each a
   thing or null for the whole scene, and how much of the way is done, see live-engine.js. */
const hazeOf=m=>{const {map,color}=m.material,c=new OffscreenCanvas(1,1),x=c.getContext('2d'),{width:w,height:h}=map.image,v=map.offset.y,n=map.repeat.y;x.drawImage(map.image,0,h*(1-v-.55*n),w,h*.3*n,0,0,1,1);const [r,g,b]=x.getImageData(0,0,1,1).data;return new T.Color(r/255,g/255,b/255).convertSRGBToLinear().multiply(color)};
const sight=(from,to)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(from,to,camera.up)),ahead=v3();
function turnTo(c){
 const film=self.film,whole=self.pivot||look,{a=null,b=null,e=1}=!c.soft&&orbit.aim||{},home=(a?0:1-e)+(b?0:e); // home: how much of the view still belongs to the whole scene
 const middle=home===1?whole:(a?a.point():whole.clone()).lerp(b?b.point():whole,e),arm=kept.eye.clone().sub(middle),long=kept.eye.distanceTo(whole),reach=home===1?arm.length():Math.exp(mix(Math.log(a?a.far:long),Math.log(b?b.far:long),e));
 const leave=c.soft?S(c.hat?.26:.22,c.hat?.62:.9,Math.hypot(((orbit.turn+PI)%(2*PI)+2*PI)%(2*PI)-PI,orbit.tilt)):0,far=max(home<1?.4:0,reach*(c.soft?mix(min(orbit.near,1.1),orbit.near*4.2,leave):orbit.near));
 // Seen through somebody's eyes, his own head is where the view was. Whoever steps out of it sees the whole person: from hat to hip, from the height of his chest.
 const mid=leave?middle.clone().lerp(kept.eye,.40*leave):middle,seat=mix(Math.asin(arm.y/arm.length()),.26,leave);
 const rise=Math.asin(arm.y/arm.length()),turn=Math.atan2(arm.x,arm.z)+orbit.turn,low=Math.asin(clamp((.12-mid.y)/far,-1,1)),tilt=clamp(seat+orbit.tilt+(c.hat?0:.52)*sin(PI*leave),low,1.42);
 orbit.room=[low-seat,1.42-seat];
 // What is turned stays at its place in the picture, also when the film looks a little past it. A thing that was pressed comes to the middle.
 eye.set(sin(turn)*cos(tilt),sin(tilt),cos(turn)*cos(tilt)).multiplyScalar(far).add(mid);camera.position.copy(eye);self.clearing?.(home>.5?eye:ahead.set(99,9,99));clearHeads(c);
 camera.quaternion.copy(sight(eye,mid));if(home>0)camera.quaternion.multiply(new T.Quaternion().slerp(sight(kept.eye,whole).invert().multiply(sight(kept.eye,look)),home));if(c.roll)camera.rotateZ(c.roll*(1-leave));
 const lens=c.lens||film.lens||26,aspect=canvas.width/canvas.height,tall=wide?1:self.trial?max(1,1.6/aspect):1.6/aspect; // what can be tried is always seen as a whole
 if(wide){ // The first screen: the scene stands beside the words, and the frame shows a part of the film.
  const [FW,FH,ox,oy]=orbit.part,{cx,cy,zoom,fw,fh}=viewAt(kept.t,FW,FH);camera.fov=2*Math.atan(Math.tan(lens/2*PI/180)*zoom*fh/FH)*180/PI;camera.aspect=fw/fh;
  camera.setViewOffset(fw,fh,(cx>=.5?0:fw-FW)+ox,(cy>=.5?0:fh-FH)+oy,canvas.width,canvas.height);
 }else{ // A wide frame cuts off the top and the bottom, as with the film. A tall one shows more of them.
  camera.fov=2*Math.atan(Math.tan(lens/2*PI/180)*tall)*180/PI;camera.aspect=aspect;camera.updateProjectionMatrix();
 }
 camera.updateMatrixWorld(true);
 ahead.set(0,0,-1).applyQuaternion(camera.quaternion);const fog=scene.fog,deep=home===1?c.far*orbit.near:max(far,whole.clone().sub(eye).dot(ahead)),away=max(1-home,clamp(Math.hypot(orbit.turn,1.6*(tilt-rise))/.55));fog.near=1e3;fog.far=1e4;
 const more=wide&&self.trial?1.42:1; // the lifted scene of something tried shows more of the ground
 for(const m of curtains)if(m.visible){
  const f=mix(m.userData.f,min(m.userData.f,-2.8),away),v=veils.get(m);if(m.userData.thin!==undefined)m.material.depthWrite=(m.material.opacity=m.userData.thin*(1-away))>.99;else if(f<0){fog.color.copy(m.userData.haze||=hazeOf(m));fog.near=deep-.3*f;fog.far=deep-.97*f}
  m.position.copy(eye).addScaledVector(ahead,deep-f);m.quaternion.copy(camera.quaternion);m.scale.setScalar(2*(deep-f)*Math.tan(lens/2*PI/180)*1.14*(wide?1:tall*max(1,aspect/1.6))*more);if(v){m.scale.x*=v[0];m.scale.y*=v[1]}
 }
 // A curtain that is quite closed hides the room. Seen from the side the wall of the room could stand before it.
 if(self.around)self.around.visible=!curtains.some(m=>m.visible&&m.material.opacity>.99);
 faceViewer(tilt);
}
/* Where things meet, less light arrives: under a shoe, between fingers, behind a book. The lamps of the scene know
   nothing of that, so it is worked out from the depth of the picture: for every point, how much of the half space
   above it is taken up by things close by (scalable ambient obscurance, McGuire 2012), and then laid over the picture. */
let corner=null;
/* Only the depth of things is needed for it. So every material gets a plain twin that writes nothing else: the card has
   far less to draw, and half as many materials to get ready while a scene opens. A material that cuts pieces out of
   itself stays as it is, one that moves its points hands that on. */
const twins=new WeakMap(),twinOf=m=>{
 let t=twins.get(m);if(t){if(t!==m&&!Array.isArray(m))t.depthWrite=m.depthWrite;return t}
 if(Array.isArray(m))t=m.map(twinOf);else{
  const own=m.onBeforeCompile===T.Material.prototype.onBeforeCompile?'':String(m.onBeforeCompile),moves=/transformed/.test(own);
  if(!(m.isMeshStandardMaterial||m.isMeshBasicMaterial||m.isShadowMaterial)||/discard/.test(own)&&!m.alphaTest||moves&&/fragmentShader/.test(own))t=m;
  else{t=new T.MeshDepthMaterial({side:m.side,map:m.alphaTest?m.map:null,alphaMap:m.alphaTest?m.alphaMap:null,alphaTest:m.alphaTest,depthTest:m.depthTest,depthWrite:m.depthWrite,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits,colorWrite:false});if(moves)t.onBeforeCompile=m.onBeforeCompile}
 }
 twins.set(m,t);return t};
function asTwins(all,draw){
 const changed=[];scene[all?'traverse':'traverseVisible'](o=>{if(!o.isMesh||!o.material)return;const t=twinOf(o.material);if(t!==o.material){changed.push(o,o.material);o.material=t}});
 draw();for(let i=0;i<changed.length;i+=2)changed[i].material=changed[i+1];
}
function corners(power=1,ready=false){
 const W=canvas.width,H=canvas.height;
 if(!corner){
  const uv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',base=`varying vec2 u;uniform sampler2D depth;uniform vec2 dot2;uniform vec4 lens;uniform vec2 ends;
float far(vec2 p){float d=texture2D(depth,p).x*2.-1.;return 2.*ends.x*ends.y/(ends.y+ends.x-d*(ends.y-ends.x));}
vec3 at(vec2 p){float z=far(p);return vec3((p*2.-1.)*lens.xy*z+lens.zw*z,-z);}
`,make=(frag,uniforms,o={})=>new T.ShaderMaterial({vertexShader:uv,fragmentShader:base+frag,uniforms:{depth:{value:null},dot2:{value:new T.Vector2()},lens:{value:new T.Vector4()},ends:{value:new T.Vector2()},...uniforms},depthTest:false,depthWrite:false,toneMapped:false,...o});
  const look2=make(`void main(){
vec3 p=at(u);if(-p.z>ends.y*.8){gl_FragColor=vec4(1.);return;}
vec3 l=at(u-vec2(dot2.x,0.)),r=at(u+vec2(dot2.x,0.)),d=at(u-vec2(0.,dot2.y)),t=at(u+vec2(0.,dot2.y));
vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(d.z-p.z)<abs(t.z-p.z)?p-d:t-p,n=normalize(cross(dx,dy));
float R=clamp(.036*-p.z,.010,.17),turn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),sum=0.;vec2 reach=R/(-p.z*lens.xy)*.5;
for(int i=0;i<24;i++){float a=(float(i)+.5)/24.,w=a*6.2831853*7.+turn;vec2 q=u+vec2(cos(w),sin(w))*reach*a;vec3 v=at(q)-p;float vv=dot(v,v),vn=dot(v,n),f=max(0.,R*R-vv);sum+=f*f*f*max(0.,(vn-.0016*-p.z)/(.00004*p.z*p.z+vv));}
float k=max(0.,1.-sum*4.6/(pow(R,6.)*24.)*R);gl_FragColor=vec4(k,-p.z/80.,0.,1.);}`,{}),
   calm=make(`uniform sampler2D from;uniform vec2 way;void main(){vec4 c=texture2D(from,u);float s=c.x*.26,w=.26;for(int i=-5;i<=5;i++){if(i==0)continue;vec4 q=texture2D(from,u+way*float(i));float k=(.26-.034*abs(float(i)))*max(0.,1.-abs(q.y-c.y)*80./(.012*c.y*80.+.004));s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`,{from:{value:null},way:{value:new T.Vector2()}}),
   lay=make(`uniform sampler2D from;uniform float power;void main(){float k=mix(1.,texture2D(from,u).x,power);gl_FragColor=vec4(mix(vec3(.10,.075,.06),vec3(1.),k),1.);}`,{from:{value:null},power:{value:1}},{blending:T.MultiplyBlending,transparent:true});
  const page=new T.Mesh(new T.PlaneGeometry(2,2),look2),stage2=new T.Scene();page.frustumCulled=false;stage2.add(page);corner={look2,calm,lay,page,stage2,eye2:new T.Camera()};
 }
 const c=corner,w=max(2,W>>1),h=max(2,H>>1);
 if(c.w!==w||c.h!==h){c.scene?.dispose();c.scene?.depthTexture?.dispose();c.a?.dispose();c.b?.dispose();const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};c.scene=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});c.a=new T.WebGLRenderTarget(w,h,o);c.b=new T.WebGLRenderTarget(w,h,o);c.w=w;c.h=h}
 // ready: nothing is drawn yet, the card only hears which materials will be needed.
 if(ready){renderer.setRenderTarget(c.scene);asTwins(true,()=>renderer.compile(scene,camera));renderer.setRenderTarget(c.a);for(const m of [c.look2,c.calm]){c.page.material=m;renderer.compile(c.stage2,c.eye2)}renderer.setRenderTarget(null);c.page.material=c.lay;renderer.compile(c.stage2,c.eye2);return}
 const auto=renderer.shadowMap.autoUpdate,clear=renderer.autoClear,back=scene.background;renderer.shadowMap.autoUpdate=false;
 // Glass, beams of light and blades of grass do not close a corner.
 const thin=[];scene.traverseVisible(o=>{if(o.userData.open||(o.isMesh||o.isSprite||o.isPoints||o.isLine)&&[].concat(o.material).every(m=>m.transparent&&!m.alphaTest&&m.depthWrite===false||m.blending===T.AdditiveBlending))thin.push(o)});for(const o of thin)o.layers.disable(0);
 scene.background=null;renderer.setRenderTarget(c.scene);renderer.clear();asTwins(false,()=>renderer.render(scene,camera));scene.background=back;for(const o of thin)o.layers.enable(0);
 const e=camera.projectionMatrix.elements,set=(m,from,way)=>{const q=m.uniforms;q.depth.value=c.scene.depthTexture;q.dot2.value.set(1/w,1/h);q.lens.value.set(1/e[0],1/e[5],e[8]/e[0],e[9]/e[5]);q.ends.value.set(camera.near,camera.far);if(from)q.from.value=from.texture;if(way)q.way.value.set(...way);c.page.material=m};
 set(c.look2);renderer.setRenderTarget(c.a);renderer.render(c.stage2,c.eye2);set(c.calm,c.a,[1/w,0]);renderer.setRenderTarget(c.b);renderer.render(c.stage2,c.eye2);set(c.calm,c.b,[0,1/h]);renderer.setRenderTarget(c.a);renderer.render(c.stage2,c.eye2);
 set(c.lay,c.a);c.lay.uniforms.power.value=power;renderer.setRenderTarget(null);renderer.autoClear=false;renderer.render(c.stage2,c.eye2);renderer.autoClear=clear;renderer.shadowMap.autoUpdate=auto;
}
/* A close shot has a soft background, as through a real lens: the room is drawn without the subject and blurred, then the
   subject is drawn by itself and laid over it. A film names the subject in self.subject, and camera(t).soft says how
   far the blur reaches, as a part of the height. */
let haze=null;
function shoot(k){
 const soft=shot?.soft,W=canvas.width,H=canvas.height;ink.globalAlpha=k;
 const dark=(!orbit||self.rich)&&self.film.corners!==0?self.film.corners??.62:0;if(!soft||!self.subject){renderer.render(scene,camera);if(dark)corners(dark);ink.drawImage(canvas,0,0);return}
 const near=self.subject,seen=near.map(o=>o.visible),r=soft*H/max(1,orbit?.near||1);near.forEach(o=>{o.visible=false});renderer.render(scene,camera);near.forEach((o,i)=>{o.visible=seen[i]});
 if('filter' in ink){ink.filter=`blur(${r.toFixed(1)}px)`;ink.drawImage(canvas,-2*r,-2*r,W+4*r,H+4*r);ink.filter='none'}
 else{ // Without the blur of the browser: nineteen copies, a little apart, on a small sheet.
  const q=.25,w=max(8,W*q|0),h=max(8,H*q|0);haze||=[0,1].map(()=>new OffscreenCanvas(8,8).getContext('2d'));for(const x of haze){x.canvas.width=w;x.canvas.height=h;x.imageSmoothingQuality='high'}const [a,b]=haze;a.drawImage(canvas,0,0,w,h);
  for(let i=0;i<19;i++){const d=1.9*r*q*sqrt(i/18);b.globalAlpha=1/(i+1);b.drawImage(a.canvas,d*cos(i*2.4),d*sin(i*2.4))}ink.imageSmoothingQuality='high';ink.drawImage(b.canvas,-2,-2,W+4,H+4)}
 const rest=scene.children.filter(o=>o.visible&&!o.isLight&&!near.includes(o)),ground=scene.background;rest.forEach(o=>{o.visible=false});scene.background=null;renderer.setClearColor(0,0);
 renderer.shadowMap.autoUpdate=false;renderer.render(scene,camera);if(dark)corners(dark);ink.drawImage(canvas,0,0);rest.forEach(o=>{o.visible=true});scene.background=ground;
}
let direct=false; // live only: the picture is on the canvas itself, nothing had to be laid over it. self.rich: with the shade in the corners
function frame(t){
 direct=false;
 // Turned by hand, a scene changes from one shot to the next at once: two pictures over each other look unreal, and cost twice.
 if(orbit){
  pass=0;blend=0;stage(t);if(blend>.004&&blend<.996){pass=blend<.5?1:2;stage(t);pass=0}
  // A moment that was only looked for (clearOf) has no shadows of its own yet: they are drawn with its first picture.
  if(shot?.soft){shoot(1);kept.drawn=true;return}renderer.render(scene,camera);kept.drawn=true;if(self.rich&&self.film.corners!==0)corners(self.film.corners??.62);direct=true;return;
 }
 // A cut between two shots, softened: the first one holds its last picture, the second one its first.
 const cut=cuts().find(c=>abs(t-c)<.24);if(cut){pass=0;stage(min(t,cut-.001));shoot(1);stage(max(t,cut+.001));shoot(S(cut-.24,cut+.24,t));return}
 pass=0;blend=0;stage(t);const b=blend,back=S(total-.5,total,t);
 if(b>.004&&b<.996){pass=1;stage(t);shoot(1);pass=2;stage(t);shoot(b);pass=0}else shoot(1);
 if(back>.004){stage(0);shoot(back)}
}
/* Live only. While one shot melts into the next, two pictures lie over each other. That is no moment to stand still in:
   then the next one is taken in which a step is well seen (self.rests, from the page), or simply the next clear one. */
let rested=[-1,0];
function clearOf(t){
 if(rested[0]===t)return rested[1];let u=t;const melting=()=>cuts().find(c=>abs(u-c)<.24);
 for(let i=0;i<30;i++){const c=melting();if(c!==undefined)u=(i?0:self.rests?.find(r=>r>u+.1))||c+.25;if(u>total-.5){u=self.rests?.[0]||0;break}pass=0;blend=0;stage(u);if(blend<=.004||blend>=.996){if(melting()===undefined)break}else u=(i?0:self.rests?.find(r=>r>u+.1))||u+.06}
 rested=[t,u];return u;
}
/* The places of the things that the page puts a name on, as parts of the picture. A film lists them in self.anchors. */
function places(t){
 const all={};if(!self.anchors)return all;pass=0;blend=0;stage(t);
 for(const [k,f] of Object.entries(self.anchors)){const p=v3();f(p);p.project(camera);all[k]=[(p.x+1)/2,(1-p.y)/2]}
 return all;
}
/* For reach.mjs: which hands and feet are sent farther than the limb is long. */
function strains(t){self.strain=[];pass=0;blend=0;stage(t);const list=self.strain;self.strain=null;return list}
/* A camera path: [second, x, y, z, distance, tilt, turn] and smooth ways between them. */
function path(keys){
 return t=>{
  let k=0;while(k<keys.length-2&&t>=keys[k+1][0])k++;
  const a=keys[k],b=keys[min(k+1,keys.length-1)],u=b[0]>a[0]?clamp((t-a[0])/(b[0]-a[0])):1,e=u*u*(3-2*u),q=a.map((x,n)=>mix(x,b[n],e));
  return {at:[q[1],q[2],q[3]],far:Math.exp(mix(Math.log(a[4]),Math.log(b[4]),e)),tilt:q[5],turn:q[6]};
 };
}
onmessage=async({data})=>{
 try{
  if(data.type==='open'){const info=await open(data);postMessage({type:'ready',...info})}
  else if(data.type==='places')postMessage({type:'places',list:data.times.map(places)});
  else if(data.type==='strains')postMessage({type:'strains',list:data.times.map(strains)});
  else if(data.type==='surroundings'){const list=[];for(const [name,{picture,room,seed,look}] of Object.entries(self.surroundings||{})){const b=await picture.convertToBlob({type:'image/png'}),large=b.size>2e7;if(large)await fetch('/given/'+name,{method:'POST',body:b});list.push({name,room,seed,look,bytes:large?new ArrayBuffer(0):await b.arrayBuffer()})}postMessage({type:'surroundings',list})}
  else if(data.type==='frame'){
   if(!self.warm){self.warm=true;frame(data.t)}
   frame(data.t);const blob=await sheetOf.convertToBlob({type:'image/jpeg',quality:.95}),bytes=await blob.arrayBuffer();postMessage({type:'frame',bytes},[bytes]);
  }
 }catch(error){postMessage({type:data.type==='open'?'ready':'frame',failed:String(error?.stack||error)})}
};
