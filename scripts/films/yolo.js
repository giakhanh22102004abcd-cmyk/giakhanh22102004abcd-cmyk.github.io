/* People in a street photo: the picture is taken, a frame goes round every person, a smaller one round
   every head, the frames are put in order of size, and from above one sees that the largest belongs to
   the nearest person. The frames are where the camera really sees the figures, not drawn by hand. */
importScripts('/scripts/films/kit.js');
const A=5,B=9.8,C=14.2,D=19.4,E=25.4,FREEZE=3.5;
self.film={
 name:'yolo',tone:'slate',steps:[A,B-A,C-B,D-C,E-D],reach:9.5,exposure:1.06,light:{sun:3.3,sky:1.25,fill:1.0,rim:2.0,warm:0xffdcae,above:0xdfe8f2,below:0x5b5650},
 camera(t){
  self.way??=path([
   [0,.2,1.05,.6,10.6,.20,-.62],[2.8,.1,1.15,1.4,8.0,.14,-.24],[A-.4,.1,1.25,2.4,5.6,.10,-.10],
   [A+1.2,0,1.35,2.0,4.4,.06,.04],[B,0,1.35,2.0,4.3,.05,.22],[C-.2,0,1.35,2.0,4.3,.05,-.20],[D-.4,0,1.35,2.0,4.5,.05,.20],
   [D+2.0,.0,.5,-1.1,17.6,.86,1.10],[E-1.6,.2,.5,-1.8,19.8,1.0,2.5],[E-.5,.1,.7,-.6,14.5,.70,4.6],[E,.2,1.05,.6,10.6,.20,2*PI-.62]]);
  return way(t);
 },
 async build(scene){
  const picture=await streetPlate(),R=23,copies=6,map=texture(picture);map.wrapS=T.MirroredRepeatWrapping;map.repeat.set(copies,1);
  const wide=2*PI*R/copies,wall=new T.Mesh(new T.CylinderGeometry(R,R,wide,120,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,toneMapped:false}));wall.position.y=wide*(.77-.5);scene.add(wall);const hide=veil(scene,picture,{tone:.22,y:.20,tint:[.85,.98,1.2]});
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
  /* The photo, taken by the scene itself from the phone, and what it shows. */
  const lens=new T.PerspectiveCamera(39,1.6,.05,90);lens.position.set(.12,1.62,4.90);lens.lookAt(.05,1.02,-1.5);move(FREEZE);shooter.root.visible=false;scene.updateMatrixWorld(true);look.set(0,1,0);follow(0);for(let i=0;i<2;i++)renderer.render(scene,lens);
  const shot=new OffscreenCanvas(1280,800);shot.getContext('2d').drawImage(canvas,0,0,1280,800);shooter.root.visible=true;
  const PW=2.36,PH=1.475,box=(m,lo,hi,r,cx=0,cz=0)=>{let a=9,b=-9,l=9,h=-9;for(const y of [lo,hi])for(let k=0;k<12;k++){const p=m.root.localToWorld(v3(cx+r*cos(k/12*2*PI),y,cz+r*sin(k/12*2*PI))).project(lens);a=min(a,p.x);b=max(b,p.x);l=min(l,p.y);h=max(h,p.y)}a=max(a,-.995);b=min(b,.995);l=max(l,-.99);h=min(h,.99);return {x:(a+b)/4*PW,y:(l+h)/4*PH,w:(b-a)/2*PW,h:(h-l)/2*PH}};
  const seen=walkers.map(({m,i})=>{const q=v3();m.skull.getWorldPosition(q);m.root.worldToLocal(q);return {i,body:box(m,-.02,m.height+.03,.27),head:box(m,q.y-.02,q.y+.24,.115,q.x,q.z)}});const order=[...seen].sort((a,b)=>b.body.h-a.body.h).map(q=>q.i);
  const photo=card(PW+.07,PH+.07,texture(shot),{r:.04,rim:.032,thick:.03});scene.add(photo);const flash=put(new T.PlaneGeometry(60,60),air(0xffffff,0,{depthTest:false}),0,0,0,scene);flash.renderOrder=99;
  /* Frames of light. They sit on the photo first and stand in a row later. */
  const near=['#ff6a3d','#ff9a3a','#ffd05a','#9be08a','#58c9e8','#6f9bff'],outline=(w,h,m,r)=>{const g=new T.Group();for(const s of [-1,1]){put(new T.BoxGeometry(w+r,r,r),m,0,s*h/2,0,g);put(new T.BoxGeometry(r,h+r,r),m,s*w/2,0,0,g)}g.traverse(o=>{o.castShadow=o.receiveShadow=false});return g};
  const frames=seen.map(({i,body,head})=>{const mint=new T.Color('#5ff0b4'),own2=new T.Color(near[order.indexOf(i)]),m=lit(0xffffff,1,{transparent:true}),n=lit(0xffe066,1.1,{transparent:true}),g=outline(body.w,body.h,m,.012),h=outline(head.w,head.h,n,.009),fill=put(new T.PlaneGeometry(body.w,body.h),new T.MeshBasicMaterial({color:own2,transparent:true,opacity:0,toneMapped:false,depthWrite:false}),0,0,-.004,g);fill.castShadow=false;scene.add(g,h);return {i,body,head,g,h,m,n,fill,mint,own2,rank:order.indexOf(i)}});
  const tag=(n,colour,size=.17)=>{const g=card(size,size,sheet(150,150,(q,w)=>{q.fillStyle=colour;q.fillRect(0,0,w,w);q.fillStyle='#10202a';q.font='700 100px "DejaVu Sans",sans-serif';q.textAlign='center';q.fillText(String(n),w/2,w/2+36)}),{r:size/2});scene.add(g);return g},low=near.map((q,n)=>tag(n+1,q)),high=near.map((q,n)=>tag(n+1,q,.62)),scan=put(new T.PlaneGeometry(PW,.03),lit(0x5ff0b4,1.4,{transparent:true}),0,0,0,scene);scan.castShadow=false;
  const rays=near.map(q=>{const m=put(new T.PlaneGeometry(1,1),lit(q,1.0,{transparent:true,side:T.DoubleSide}),0,0,0,scene);m.castShadow=false;m.rotation.x=-PI/2;return m}),spots2=near.map(q=>{const g=halo(.50,q,1.1,.035);scene.add(g);return g}),flat=new T.Quaternion(),o1=new T.Object3D(),foot=v3(.12,.03,4.9);
  return (t,i,c)=>{
   aim(c);move(t<FREEZE?t:FREEZE);const away=dissolve(S(A-.2,A+.6,t)*(1-S(D-.2,D+.6,t)));hide(away,c,-.9);const seen2=away<.985;shooter.root.visible=seen2;for(const q of walkers)q.m.root.visible=seen2;
   const f=t<FREEZE?0:Math.exp(-(t-FREEZE)*6);flash.visible=f>.02&&t<A;flash.material.opacity=.8*f;flash.position.copy(eye).lerp(look,.08);flash.quaternion.copy(camera.quaternion);
   // The photo comes out of the phone.
   const k=Q(FREEZE+.35,A+.5,t),end=S(D-.35,D+.3,t),up=Q(C+.1,C+1.1,t);photo.visible=t>FREEZE+.3&&end<1;o1.position.set(.05,1.6,4.95);place(photo,0,mix(-.0,.36,up),mix(.35,-.35,up));const home=photo.position.clone();photo.position.lerpVectors(o1.position,home,k);photo.scale.setScalar(max(.001,mix(.05,mix(.80,.56,up),k)*(1-end)));photo.userData.yaw=(1-k)*1.6;
   {const u=(t-A-.4)/1.5,v=(t-B-.2)/1.3,q=u>0&&u<1?u:v>0&&v<1?v:-1;scan.visible=q>=0;if(q>=0){place(scan,0,(.5-q)*PH*.80,.41);scan.quaternion.copy(camera.quaternion);scan.scale.setScalar(.80);scan.material.color.set(v>0?0xffe066:0x5ff0b4)}}
   // One frame for every person, one for every head.
   const total=frames.reduce((a,q)=>a+q.body.w,0);let at=0;const span=[];for(const r of [0,1,2,3,4,5]){const q=frames.find(q=>q.rank===r);span.push(at+q.body.w/2);at+=q.body.w+.16}at-=.16;
   for(const q of frames){const a=pop(A+.7+q.rank*.34,t,.4),b=pop(B+.55+q.rank*.30,t,.4),s=.80,line=Q(C+.9+q.rank*.18,C+2.0+q.rank*.18,t),g=q.g,H=1.02;
    const on=(o,x2,y2,z)=>{place(o,x2*mix(s,.56,up),y2*mix(s,.56,up)+.36*up,mix(.375,-.32,up)+z)};on(o1,q.body.x,q.body.y,0);place(g,(span[q.rank]-at/2)*H,-.66+q.body.h*H/2,.35);g.position.lerpVectors(o1.position,g.position,line);g.quaternion.copy(camera.quaternion);g.visible=a>.01&&end<1;g.scale.setScalar(max(.001,a*mix(mix(s,.56,up),H,line)*(1-end)));q.m.color.copy(q.mint).lerp(q.own2,S(C+.2,C+.9,t));q.fill.material.opacity=.38*line;
    on(q.h,q.head.x,q.head.y,.004);const h0=q.h.position.clone();place(q.h,(span[q.rank]-at/2+q.head.x-q.body.x)*H,-.66+(q.body.h/2+q.head.y-q.body.y)*H,.36);q.h.position.lerpVectors(h0,q.h.position,line);q.h.quaternion.copy(camera.quaternion);q.h.visible=b>.01&&end<1;q.h.scale.setScalar(max(.001,b*mix(mix(s,.56,up),H,line)*(1-end)))}
   low.forEach((g,r)=>{place(g,(span[r]-at/2)*1.02,-.80,.40);show(g,pop(C+2.3+r*.2,t,.4)*(1-end))});
   // From above: the order is the order of the distances.
   order.forEach((n,r)=>{const w=walkers[n].m.root.position,k2=Q(D+1.1+r*.28,D+1.9+r*.28,t)*(1-S(E-1.0,E-.6,t)),d=v3(w.x-foot.x,0,w.z-foot.z),l=d.length();rays[r].visible=k2>.01;rays[r].scale.set(.07,l*k2,1);rays[r].position.set(foot.x+d.x*k2/2,.03+.002*r,foot.z+d.z*k2/2);rays[r].rotation.set(-PI/2,0,Math.atan2(-d.x,-d.z)+0);rays[r].rotation.z=Math.atan2(d.x,d.z);spots2[r].position.set(w.x,.05,w.z);show(spots2[r],pop(D+1.7+r*.28,t,.4)*(1-S(E-1.0,E-.6,t)));high[r].position.set(w.x,2.35,w.z);show(high[r],pop(D+1.7+r*.28,t,.45)*(1-S(E-1.0,E-.6,t)))});
  };
 }
};
