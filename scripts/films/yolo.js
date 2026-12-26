/* People in a street photo: the picture is taken and hangs in the air where the phone saw it, a frame goes
   round every person and a smaller one round every head. Then the view leaves the phone, and one sees why the
   frames differ: the light from a near person comes in under a wide angle, from a far one under a narrow angle.
   From above the order of the frames is the order of the distances. The frames are where the camera really
   sees the figures, not drawn by hand. */
importScripts('/scripts/films/kit.js');
const A=5,B=9.6,C=13.6,D=20.2,E=26.2,FREEZE=3.5;
/* The eye of the phone: where it stands and where it looks. In the second and third step the viewer stands
   exactly there, so that the photo and the street behind it are one. */
const LENS=[.12,1.62,4.90],AIM=[.05,1.02,-1.5],SEES=39,HANGS=1.15;
const course=(()=>{const d=AIM.map((v,i)=>v-LENS[i]),l=Math.hypot(...d),u=d.map(v=>v/l),far=4,at=LENS.map((v,i)=>v+u[i]*far),tilt=Math.asin(-u[1]),turn=Math.atan2(-u[0],-u[2]);
 const keys=[[0,.2,1.05,.6,10.6,.20,-.62,26],[2.8,.1,1.15,1.4,8.0,.14,-.24,26],[A-1.0,.12,1.30,1.5,6.2,.10,-.10,29],[A+.45,...at,far,tilt,turn,47],[C-.15,...at,far,tilt,turn,43.5],
  [C+1.9,.05,1.05,.55,11.2,.24,.70,36],[D-.3,.05,1.0,.30,12.0,.31,.98,36],[D+2.0,.0,.5,-1.1,17.6,.86,1.55,26],[E-1.6,.1,.5,-1.6,21.6,1.0,2.7],[E-.5,.1,.7,-.6,14.5,.70,4.6],[E,.2,1.05,.6,10.6,.20,2*PI-.62]].map(k=>k.length<8?[...k,26]:k);
 return t=>{let k=0;while(k<keys.length-2&&t>=keys[k+1][0])k++;const a=keys[k],b=keys[k+1],w=clamp((t-a[0])/(b[0]-a[0])),e=w*w*(3-2*w),q=a.map((x,n)=>mix(x,b[n],e));return {at:[q[1],q[2],q[3]],far:Math.exp(mix(Math.log(a[4]),Math.log(b[4]),e)),tilt:q[5],turn:q[6],lens:q[7]}}})();
self.film={
 name:'yolo',tone:'slate',steps:[A,B-A,C-B,D-C,E-D],reach:9.5,exposure:1.06,light:{sun:3.3,sky:1.25,fill:1.0,rim:2.0,warm:0xffdcae,above:0xdfe8f2,below:0x5b5650},
 camera:course,
 async build(scene){
  const picture=await streetPlate(),R=23,copies=6,map=texture(picture);map.wrapS=T.MirroredRepeatWrapping;map.repeat.set(copies,1);
  const wide=2*PI*R/copies,wall=new T.Mesh(new T.CylinderGeometry(R,R,wide,120,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,toneMapped:false}));wall.position.y=wide*(.77-.5);scene.add(wall);
  const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d');x.fillStyle='#55585c';x.fillRect(0,0,1024,1024);for(let i=0;i<26000;i++){const v=60+90*random()|0;x.fillStyle=`rgba(${v},${v},${v+4},${.10+.25*random()})`;x.fillRect(1024*random(),1024*random(),1+2*random(),1+2*random())}
  const road=texture(c);road.wrapS=road.wrapT=T.RepeatWrapping;road.repeat.set(9,9);const ground=new T.Mesh(new T.CircleGeometry(R*.99,96),new T.MeshStandardMaterial({map:road,bumpMap:road,bumpScale:.7,roughness:.95}));ground.rotation.x=-PI/2;ground.receiveShadow=true;scene.add(ground);
  const paint=sheet(512,96,(q,w,h)=>{q.fillStyle='#ecebe4';q.fillRect(0,0,w,h);for(let i=0;i<420;i++){q.fillStyle=`rgba(90,92,95,${.10+.4*random()})`;q.beginPath();q.arc(w*random(),h*random(),.6+2.6*random()**3,0,2*PI);q.fill()}});for(let i=0;i<13;i++){const m=put(new T.PlaneGeometry(4.6,.52),new T.MeshStandardMaterial({map:paint,roughness:.9}),0,.006,3.9-i*1.02,scene);m.rotation.x=-PI/2;m.castShadow=false}
  for(const z of [5.9,-10.6]){const k=put(rbox(30,.16,z>0?2.6:2.2,.03),clay(0xb6b0a5,{roughness:.9}),0,.07,z,scene);k.castShadow=false}
  /* Seven people: where they start, which way they walk, what they wear. The last one takes the photo. */
  const cast=[[-.55,1.25,1,.55,0x3f7d9c,0x2f3a48,0xc4936c,0x1d1715],[1.75,-.15,-1,.62,0xb9553f,0x3b3f45,0xba875f,0x2a1d16],[-2.15,-1.95,1,.70,0x5a7f4f,0x4a4238,0xcda079,0x3a2418],[.45,-3.6,1,.66,0xd9a441,0x303a4a,0xc4936c,0x15100e],[1.75,-5.6,-1,.72,0x6c5a8c,0x3a3f46,0xb98660,0x2a1d16],[-.90,-7.8,1,.75,0xe0dccf,0x35506b,0xc08f68,0x1d1715]];
  const bag=colour=>{const g=new T.Group(),m=clay(colour,{roughness:.8});put(rbox(.46,.60,.22,.08),m,0,.45,-.27,g);put(rbox(.32,.24,.09,.04),m,0,.32,-.40,g);for(const s of [-1,1])tubeOf([v3(s*.16,.78,-.21),v3(s*.185,.882,-.05),v3(s*.19,.838,.125),v3(s*.19,.70,.196),v3(s*.195,.54,.212),v3(s*.225,.38,.180),v3(s*.335,.27,.02),v3(s*.24,.22,-.20)],.024,m,g);return g};
  const looks=[{print:'check',beard:.6,face:{jaw:.4}},{figure:'woman',style:'tail',cut:'tee',face:{cheek:.5},shoes:0xe4e2dc,soles:0xf2f1ec},{style:'side',shoes:0x6b4c3c,glasses:true,face:{long:.4}},{figure:'woman',style:'long',cut:'long',shoes:0x8a6a52},{cut:'tee',shoes:0xe4e2dc,soles:0xf2f1ec},{print:'stripe',age:.6,beard:.8,face:{wide:.3,flare:.4}}],walkers=[];for(const [i,[px,pz,d,v,shirt,trousers,skin,hair]] of cast.entries()){const m=await man({shirt,trousers,skin,hair,...looks[i]});if(i%2===0)m.torso.add(bag([0x24323f,0,0x7a3f2f,0,0x2f4f3f][i]||0x24323f));scene.add(m.root);walkers.push({m,px,pz,d,v,i})}
  const shooter=await man({shirt:0x2f4858,trousers:0x4b4f55,skin:0xc4936c});scene.add(shooter.root);shooter.root.position.set(.12,.15,5.35);shooter.root.rotation.y=PI;
  const own=handset(.08,.165,(q,w,h)=>{q.fillStyle='#0b1216';q.fillRect(0,0,w,h)},false);own.scale.setScalar(1/shooter.K);shooter.hand('R').add(own);own.position.set(.0,-.12,.055);
  shooter.pose({hands:{R:{at:[-.07,1.44,.36],pole:[-.8,-1,-.1],point:[.10,.92,.30],roll:-1.9},L:{at:[.09,1.42,.36],pole:[.8,-1,-.1],point:[-.25,.9,.3]}},nod:.04,bow:.02});
  const move=w=>{for(const {m,px,pz,d,v,i} of walkers){const s=v*(w-FREEZE);m.root.position.set(px+.05*sin(i*3),0,pz+d*s);m.root.rotation.y=d>0?.04*sin(i*5):PI+.04*sin(i*5);const p=m.walk(s+i*.53+.35);p.turn=[.0,.22,-.25,.1,-.2,.15][i];p.nod=.05;m.pose(p)}};
  /* The photo, taken by the scene itself from the phone. It hangs in front of the phone, just as large as the
     phone sees it from there. */
  const lens=new T.PerspectiveCamera(SEES,1.6,.05,90);lens.position.set(...LENS);lens.lookAt(...AIM);move(FREEZE);shooter.root.visible=false;scene.updateMatrixWorld(true);look.set(0,1,0);follow(0);for(let i=0;i<2;i++)renderer.render(scene,lens);
  const shot=new OffscreenCanvas(1600,1000);shot.getContext('2d').drawImage(canvas,0,0,1600,1000);shooter.root.visible=true;
  const PH=2*HANGS*Math.tan(SEES/2*PI/180),PW=1.6*PH,from=v3(...LENS),ahead=v3(...AIM).sub(from).normalize(),facingUs=lens.quaternion.clone();
  const box=(m,lo,hi,r,cx=0,cz=0)=>{let a=9,b=-9,l=9,h=-9;for(const y of [lo,hi])for(let k=0;k<12;k++){const p=m.root.localToWorld(v3(cx+r*cos(k/12*2*PI),y,cz+r*sin(k/12*2*PI))).project(lens);a=min(a,p.x);b=max(b,p.x);l=min(l,p.y);h=max(h,p.y)}a=max(a,-.995);b=min(b,.995);l=max(l,-.99);h=min(h,.99);return {x:(a+b)/4*PW,y:(l+h)/4*PH,w:(b-a)/2*PW,h:(h-l)/2*PH}};
  const seen=walkers.map(({m,i})=>{const q=v3();m.skull.getWorldPosition(q);m.root.worldToLocal(q);const deep=m.root.position.clone().setY(.9).sub(from).dot(ahead);return {i,deep,body:box(m,-.02,m.height+.03,.27),head:box(m,q.y-.02,q.y+.24,.115,q.x,q.z)}});const order=[...seen].sort((a,b)=>b.body.h-a.body.h).map(q=>q.i);
  const photo=group(scene),film2=put(new T.PlaneGeometry(PW,PH),new T.MeshBasicMaterial({map:texture(shot),toneMapped:false,transparent:true}),0,0,0,photo),rim=clay(0xf6f7f4,{roughness:.45});film2.castShadow=film2.receiveShadow=false;
  for(const s of [-1,1]){put(rbox(PW+.044,.022,.016,.005),rim,0,s*(PH/2+.011),0,photo);put(rbox(.022,PH+.044,.016,.005),rim,s*(PW/2+.011),0,0,photo)}
  const pane2=put(new T.PlaneGeometry(PW,PH),new T.MeshBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.0,depthWrite:false,side:T.DoubleSide}),0,0,-.002,photo);pane2.castShadow=pane2.receiveShadow=false;
  // Round the photo the street is a little darker while the frames appear.
  const round4=new T.Shape([[-6,-4],[6,-4],[6,4],[-6,4]].map(p=>new T.Vector2(...p)));round4.holes.push(new T.Path([[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,y])=>new T.Vector2(x*(PW/2+.02),y*(PH/2+.02)))));const shade=put(new T.ShapeGeometry(round4),new T.MeshBasicMaterial({color:0x0c1a26,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),0,0,-.004,photo);shade.castShadow=shade.receiveShadow=false;
  const flash=put(new T.PlaneGeometry(60,60),air(0xffffff,0,{depthTest:false}),0,0,0,scene);flash.renderOrder=99;
  /* Frames of light on the photo. A second set goes out along the light to the people themselves. */
  const near=['#ff6a3d','#ff9a3a','#ffd05a','#9be08a','#58c9e8','#6f9bff'],outline=(w,h,m,r)=>{const g=new T.Group();for(const s of [-1,1]){put(new T.BoxGeometry(w+r,r,r),m,0,s*h/2,0,g);put(new T.BoxGeometry(r,h+r,r),m,s*w/2,0,0,g)}g.traverse(o=>{o.castShadow=o.receiveShadow=false});return g};
  const wire=(m,r)=>{const o=put(new T.CylinderGeometry(r,r,1,8,1,true),m,0,0,0,scene);o.castShadow=o.receiveShadow=false;return o},stretch=(o,a,b)=>{const d=b.clone().sub(a),l=d.length();o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(1,max(.001,l),1);o.quaternion.setFromUnitVectors(v3(0,1,0),d.divideScalar(l||1))};
  const at3=(x2,y2,d)=>v3(x2*d/HANGS,y2*d/HANGS,0).applyQuaternion(facingUs).add(from).addScaledVector(ahead,d);
  const frames=seen.map(({i,deep,body,head})=>{const rank=order.indexOf(i),mint=new T.Color('#5ff0b4'),own2=new T.Color(near[rank]),m=lit(0xffffff,1,{transparent:true}),n=lit(0xffe066,1.1,{transparent:true}),g=outline(body.w,body.h,m,.0062),h=outline(head.w,head.h,n,.0046),far2=lit(near[rank],1.05,{transparent:true}),big=outline(body.w,body.h,far2,.0062),beam=lit(near[rank],1,{transparent:true,opacity:.6});g.position.set(body.x,body.y,.004);h.position.set(head.x,head.y,.006);photo.add(g,h);scene.add(big);
   const wedge=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:own2,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false,toneMapped:false}));wedge.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));wedge.frustumCulled=false;scene.add(wedge);
   return {i,deep,body,head,g,h,m,n,big,far2,beam,wedge,mint,own2,rank,top:wire(beam,.008),low:wire(beam,.008)}});
  self.show=[photo];
  {const first=frames.find(q=>q.rank===0),last=frames.find(q=>q.rank===5),corner=(q,b,x2,y2)=>p=>photo.localToWorld(p.set(q[b].x+x2*q[b].w/2,q[b].y+y2*q[b].h/2,.01));
   self.anchors={body:corner(first,'body',1,.1),head:corner(first,'head',1,.4),near:p=>first.big.getWorldPosition(p),far:p=>last.big.getWorldPosition(p),phone:p=>p.copy(from),ground:p=>{const w=walkers[order[2]].m.root.position;p.set(w.x,.05,w.z).lerp(foot,.35)}}}
  const tag=(n,colour,size)=>{const g=card(size,size,sheet(150,150,(q,w)=>{q.fillStyle=colour;q.fillRect(0,0,w,w);q.fillStyle='#10202a';q.font='700 100px "DejaVu Sans",sans-serif';q.textAlign='center';q.fillText(String(n),w/2,w/2+36)}),{r:size/2});scene.add(g);return g},high=near.map((q,n)=>tag(n+1,q,.62)),scan=put(new T.PlaneGeometry(PW,.010),lit(0x5ff0b4,1.4,{transparent:true}),0,0,.008,photo),glow2=put(new T.PlaneGeometry(PW,.12),new T.MeshBasicMaterial({map:sheet(16,128,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffffff00');q.addColorStop(1,'#ffffff');x.fillStyle=q;x.fillRect(0,0,w,h)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:.22}),0,0,.007,photo);scan.castShadow=glow2.castShadow=false;
  const rays=near.map(q=>{const m=put(new T.PlaneGeometry(1,1),lit(q,1.0,{transparent:true,side:T.DoubleSide}),0,0,0,scene);m.castShadow=false;m.rotation.x=-PI/2;return m}),spots2=near.map(q=>{const g=halo(.50,q,1.1,.035);scene.add(g);return g}),foot=v3(.12,.03,4.9);
  return (t,i,c)=>{
   aim(c);move(t<FREEZE?t:t>E-.02?0:FREEZE);const alone=dissolve(S(A-.75,A-.25,t)*(1-S(C+.75,C+1.25,t)));shooter.root.visible=alone<.5;
   const f=t<FREEZE?0:Math.exp(-(t-FREEZE)*6);flash.visible=f>.02&&t<A;flash.material.opacity=.8*f;flash.position.copy(eye).lerp(look,.08);flash.quaternion.copy(camera.quaternion);
   // The photo comes out of the phone and grows with the cone of its view.
   const k=Q(FREEZE+.25,A-.1,t),end=S(D-.2,D+.9,t),d0=mix(.06,HANGS,k),glassy=S(C+.0,C+1.1,t);photo.visible=t>FREEZE+.2&&end<1;photo.position.copy(from).addScaledVector(ahead,d0);photo.quaternion.copy(facingUs);photo.scale.setScalar(max(.001,d0/HANGS*(1-end)));self.pivot=photo.visible?look.clone().lerp(photo.position,k*(1-glassy)):null;
   film2.material.opacity=1-.90*glassy;pane2.material.opacity=.10*glassy;shade.material.opacity=.42*S(A+.1,A+.7,t)*(1-S(C-.1,C+.35,t));shade.visible=shade.material.opacity>.01;
   {const u=(t-A-.55)/1.5,v=(t-B-.1)/1.2,q=u>0&&u<1?u:v>0&&v<1?v:-1;scan.visible=glow2.visible=q>=0;if(q>=0){scan.position.y=(.5-q)*PH;glow2.position.y=(.5-q)*PH+.06;const col=v>0?0xffe066:0x5ff0b4;scan.material.color.set(col);glow2.material.color.set(col)}}
   // One frame for every person, one for every head. The largest frame is number one.
   const paint2=S(C+.5,C+1.2,t);
   for(const q of frames){const a=pop(A+.85+(q.body.y>0?0:.0)+q.rank*.30,t,.4),b=pop(B+.40+q.rank*.24,t,.4);q.g.visible=a>.01;q.g.scale.setScalar(max(.001,a));q.m.color.copy(q.mint).lerp(q.own2,paint2);q.h.visible=b>.01;q.h.scale.setScalar(max(.001,b));q.n.opacity=1-.75*glassy;
    const out2=Q(C+1.15+q.rank*.20,C+2.25+q.rank*.20,t),gone=1-S(D+.1,D+.9,t),d=mix(HANGS,q.deep,out2),s=d/HANGS,on=t>C+1.1+q.rank*.20&&gone>.01;q.big.visible=on;q.wedge.visible=q.top.visible=q.low.visible=on;if(!on)continue;
    q.big.position.copy(at3(q.body.x,q.body.y,d));q.big.quaternion.copy(facingUs);q.big.scale.setScalar(s);q.far2.opacity=gone;const up2=at3(q.body.x,q.body.y+q.body.h/2,d),down=at3(q.body.x,q.body.y-q.body.h/2,d);stretch(q.top,from,up2);stretch(q.low,from,down);q.beam.opacity=.55*gone;q.wedge.material.opacity=.17*gone;const p=q.wedge.geometry.attributes.position;p.setXYZ(0,...from);p.setXYZ(1,...up2);p.setXYZ(2,...down);p.needsUpdate=true}
   // The numbers: first by the size of the frames, then, from above, by the distance on the ground.
   order.forEach((n,r)=>{const w=walkers[n].m.root.position,k2=Q(D+1.1+r*.28,D+1.9+r*.28,t)*(1-S(E-1.0,E-.6,t)),d=v3(w.x-foot.x,0,w.z-foot.z),l=d.length();rays[r].visible=k2>.01;rays[r].scale.set(.07,max(.001,l*k2),1);rays[r].position.set(foot.x+d.x*k2/2,.03+.002*r,foot.z+d.z*k2/2);rays[r].rotation.set(-PI/2,0,Math.atan2(d.x,d.z));
    spots2[r].position.set(w.x,.05,w.z);show(spots2[r],pop(D+1.7+r*.28,t,.4)*(1-S(E-1.0,E-.6,t)));high[r].position.set(w.x,mix(2.12,2.35,S(D,D+1.5,t)),w.z);show(high[r],pop(C+2.15+r*.22,t,.45)*(1-S(E-1.0,E-.6,t))*mix(.52,1,S(D-.1,D+1.6,t)))});
  };
 }
};
