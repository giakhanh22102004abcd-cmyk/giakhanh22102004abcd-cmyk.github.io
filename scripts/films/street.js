/* A street with people at known distances. scripts/yolo/make.mjs draws many of these scenes to measure how well
   the size of a person in the picture tells who is near and who is far. Not part of any film. The street and
   the walkers are those of yolo.js. */
importScripts('/scripts/films/kit.js','/scripts/yolo/plan.js');
self.film={
 name:'street',tone:'slate',steps:[1e6],reach:9.5,exposure:1.06,light:{sun:3.3,sky:1.25,fill:1.0,rim:2.0,warm:0xffdcae,above:0xdfe8f2,below:0x5b5650},
 camera(t){const p=streetPlan(Math.round(t)),[x,y,z]=p.eye.map((v,i)=>v-p.aim[i]),far=Math.hypot(x,y,z);return{at:p.aim,far,tilt:Math.asin(y/far),turn:Math.atan2(x,z),lens:p.lens}},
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
  const shooter=await man({shirt:0x2f4858,trousers:0x4b4f55,skin:0xc4936c});scene.add(shooter.root);
  const all=[...walkers.map(w=>w.m),shooter];self.anchors={};all.forEach((m,k)=>{self.anchors['foot'+k]=p=>p.copy(m.root.position);self.anchors['top'+k]=p=>p.copy(m.root.position).add(v3(0,m.height,0))});
  return t=>{const plan=streetPlan(Math.round(t));hide(0,{turn:0,tilt:0,at:[0,0,0]},-.9);all.forEach((m,k)=>{const p=plan.people.find(q=>q.who===k);m.root.visible=!!p;if(!p)return;m.root.position.set(p.x,0,p.z);m.root.rotation.y=p.turn;m.pose(m.walk(p.step))})};
 }
};
