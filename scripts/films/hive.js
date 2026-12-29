/* Hive sound: a microphone on the hive records the bees, every minute becomes 522 numbers, the last
   24 hours are compared with the time when this very hive was fine, the log tells the beekeeper which
   hive to open, and he looks for the queen in it. The screen is the project's own web page. */
importScripts('/scripts/films/kit.js');
const A=5.2,B=10,C=15.2,D=20,E=self.wide?28.6:27,X=D+.12,Y=C+1.55; // the cuts to the phone in his hand, Y, and to the walk, X
self.film={
 name:'hive',cut:[Y,X],tone:'honey',steps:[A,B-A,C-B,D-C,E-D],reach:4.4,soft:.022,exposure:1.2,reflect:.8,light:evening(),
 camera(t){
  self.way??=path([
   [0,.05,.72,.1,5.4,.12,-.62],[A-.9,.0,.52,.3,2.15,.10,-.10],[A+.2,.0,.55,.3,2.3,.14,.02],
   [A+1.6,.0,1.12,.6,4.3,.46,.22],[B,.0,1.12,.6,4.0,.50,.52],[C-.3,.0,1.12,.6,4.25,.47,.98],
   [C+1.1,2.56,1.33,1.40,2.75,.05,1.00],[Y,2.56,1.35,1.40,2.45,.06,1.14]]);
  self.way2??=path([
   [X,.75,.92,-.35,7.4,.30,3.00],[D+1.7,.45,.85,-.55,6.0,.30,3.40],[D+3.2,.05,.86,-.25,4.6,.18,5.15],[E-2.6,.06,1.16,-.35,3.5,.13,5.72],[E-1.0,.08,1.16,-.35,3.4,.13,5.86],[E,.05,.72,.1,5.4,.12,2*PI-.62]]);
  // The phone in his hand, as he sees it himself.
  if(t>=Y&&t<X&&self.held){const u=(t-Y)/(X-Y);return {...held,far:mix(.45,.37,u*u*(3-2*u)),turn:held.turn+mix(-.05,.05,u)}}
  return t<X?way(t):way2(t);
 },
 async build(scene){
  (0,eval)(await(await fetch('/hive-model.js')).text());
  const spots=[[0,0,.40,0],[-1.72,-.62,.40,.26],[1.72,-.70,.40,-.24]];
  scene.environment=skyRound(EVENING,{low:[.42,.40,.14],under:[.10,.13,.045]});
  const land=await outdoors(scene,{plate:3,radius:17,horizon:.60,eyeLevel:1.45,near:6,blades:9500,flowers:420,height:.13,power:.95,bare:(x,z)=>spots.some(([a,b])=>abs(x-a)<.36&&abs(z-b)<.34)});
  const h=self.buildHiveModel(T),box=h.group.children[0],parts=[...box.children];h.tick(0,.33);
  box.position.set(0,0,0);box.rotation.set(0,0,0);box.scale.setScalar(1);
  // The model paints a dark patch behind the microphone and the recorder. Here the sun throws their shadow.
  box.traverse(o=>{const p=o.geometry?.parameters;if(p&&(p.width===.46&&p.height===.69||p.width===.837))o.visible=false});
  for(const i of [22,23,24,26,27,29,30,31])parts[i].visible=false;
  const lid=new T.Group();for(let i=14;i<22;i++)lid.add(parts[i]);box.add(lid);
  const plain=()=>{const g=new T.Group();for(let i=0;i<22;i++)g.add(parts[i].clone());g.add(parts[32].clone());return g};
  const house=(o,[x,z,s,r])=>{const g=group(scene,o);g.scale.setScalar(s);g.rotation.y=r;g.position.set(x,1.15*s,z);return g};
  const yard=[house(box,spots[0]),house(plain(),spots[1]),house(plain(),spots[2])];giveWay([yard[1],.80],[yard[2],.80]);
  yard.forEach(h=>soften(h,.5));
  // The inside of the hive: a dark box with the tops of the frames.
  const hollow=group(box);put(new T.BoxGeometry(1.36,.01,1.20),clay(0x140b05),0,.803,0,hollow);for(let i=0;i<9;i++)if(i!==4)put(rbox(1.34,.02,.075,.008),clay(0xc79a5c,{roughness:.8}),0,.812,-.50+i*.125,hollow);

  /* Bees in the air. */
  const bee=parts[25];if(bee.children[4])bee.children[4].visible=false;
  const swarm=Array.from({length:9},(_,k)=>{const b=k?bee.clone():bee;if(k)box.add(b);return {b,wings:b.children.slice(0,2),k}});
  const buzz=t=>{for(const {b,wings,k} of swarm){const s=k%2?1:-1,q=t*(.5+.05*k)*s+k*2.1,r=1.3+.24*(k%4);b.visible=true;b.position.set(r*cos(q),.5+.26*(k%4)+.12*sin(q*2.6+k)-.6*cos(q)**2,.5+r*sin(q)*.75);b.rotation.set(.14*sin(t*2+k),Math.atan2(cos(q)*s,sin(q)*s),.09*sin(t*3+k),'YXZ');b.scale.setScalar(.09);wings.forEach((w,j)=>{w.rotation.x=(j?1:-1)*(.55+.8*sin(t*62+k));w.rotation.z=.05+.2*cos(t*62+k)})}};

  /* The comb with its bees, seen close: the picture in the lens and on the frame. */
  const comb=(w,hh,cell,crowd)=>{const c=new OffscreenCanvas(w,hh),x=c.getContext('2d');x.fillStyle='#8a5516';x.fillRect(0,0,w,hh);
   const dx=cell*sqrt(3),dy=cell*1.5;for(let j=-1;j*dy<hh+cell;j++)for(let i=-1;i*dx<w+dx;i++){const cx=i*dx+(j%2?dx/2:0),cy=j*dy,n=random(),cap=sin(i*.19+j*.13)+.5*sin(i*.07-j*.21)>.25;x.beginPath();for(let k=0;k<6;k++){const a=PI/6+k*PI/3;x.lineTo(cx+cell*.9*cos(a),cy+cell*.9*sin(a))}x.closePath();const g=x.createRadialGradient(cx-cell*.2,cy-cell*.2,cell*.1,cx,cy,cell);if(cap){g.addColorStop(0,`rgb(${214+20*n|0},${164+18*n|0},${84+14*n|0})`);g.addColorStop(1,`rgb(${176+20*n|0},${120+14*n|0},${50+10*n|0})`)}else{g.addColorStop(0,`rgb(${70+30*n|0},${34+16*n|0},8)`);g.addColorStop(1,`rgb(${150+30*n|0},${92+20*n|0},24)`)}x.fillStyle=g;x.fill()}
   for(let i=0;i<crowd;i++){const px=w*random(),py=hh*random(),s=cell*2.5,a=2*PI*random();x.save();x.translate(px,py);x.rotate(a);x.fillStyle='#0005';x.beginPath();x.ellipse(s*.08,s*.1,s*.95,s*.42,0,0,2*PI);x.fill();x.fillStyle='#3b2610';x.beginPath();x.ellipse(-s*.35,0,s*.56,s*.30,0,0,2*PI);x.fill();x.fillStyle='#c98a22';for(const q of [-.62,-.38,-.14]){x.beginPath();x.ellipse(s*q,0,s*.07,s*.25,0,0,2*PI);x.fill()}x.fillStyle='#6a4820';x.beginPath();x.arc(s*.34,0,s*.25,0,2*PI);x.fill();x.fillStyle='#20160c';x.beginPath();x.arc(s*.66,0,s*.17,0,2*PI);x.fill();x.fillStyle='#e9e4d466';for(const q of [-1,1]){x.beginPath();x.ellipse(-s*.25,q*s*.2,s*.6,s*.16,q*.32,0,2*PI);x.fill()}x.restore()}
   return c};
  // Real bees of the hive model sit on a comb; the queen has a long body. Photographed once for the lens.
  const macro=new T.Scene();macro.background=new T.Color(0x201205);macro.environment=scene.environment;
  {const wall=new T.Mesh(new T.PlaneGeometry(9,9),new T.MeshStandardMaterial({map:texture(comb(1024,1024,30,0)),roughness:.6}));macro.add(wall);
   const l=new T.DirectionalLight(0xfff0d0,3.2);l.position.set(-3,4,6);macro.add(l,new T.HemisphereLight(0xffffff,0x6a4418,1.6));
   const sit=(x,y,a,s,long=1)=>{const g=new T.Group(),b=bee.clone();b.position.set(0,0,0);b.rotation.set(0,0,0);b.scale.setScalar(1);b.updateMatrixWorld(true);const q=new T.Box3().setFromObject(b),m=q.getCenter(v3()),d=q.getSize(v3());b.position.sub(m);const f=new T.Group();f.add(b);f.scale.setScalar(s/max(d.x,d.y,d.z));f.scale.x*=long;g.add(f);f.rotation.x=PI/2;g.rotation.z=a;g.position.set(x,y,.24*s);macro.add(g);b.children.slice(0,2).forEach((w,j)=>{w.rotation.set((j?1:-1)*.10,(j?-1:1)*1.12,.06);w.visible=true});return g};
   self.sitting=[sit(0,.05,.5,2.5,1.32)];for(const [x,y,a] of [[-1.9,1.2,2.2],[-1.75,-.9,.9],[.15,-1.95,1.6],[1.8,-1.3,2.5],[2.05,.6,3.3],[.55,1.95,4.3],[-.75,2.4,5.2],[-2.7,.2,.2],[2.7,-.3,3.0]])sit(x,y,a,1.65)}
  const near=new T.OrthographicCamera(-3.3,3.3,3.3*.625,-3.3*.625,.1,20);near.position.set(0,0,8);near.lookAt(0,0,0);
  renderer.render(macro,near);renderer.render(macro,near);
  const shot=new OffscreenCanvas(640,640),k=canvas.height/640;shot.getContext('2d').drawImage(canvas,(canvas.width-canvas.height)/2,0,canvas.height,canvas.height,0,0,640,640);
  const lens=glass(.30,texture(shot)),crown=badge('crown','#e79a1f',.15);scene.add(lens,crown);

  /* A minute of sound: 29 by 18 columns, which are 522 numbers. They are those of a real hive, S4 of the Smart Bee Colony
     Monitor (hive-sound.py): the spectrum of a day on which it did not accept its new queen, what is louder than on the
     days with its queen, and the average of every hour of that day. */
  const NX=29,NZ=18,N=NX*NZ,P=.074,field=group(scene),book=await(await fetch('/scripts/films/ui/hive-try.json')).json(),{columns:now,louder:odd,day:hours}=book.newqueen,own=Array.from({length:N},(_,n)=>book.base[floor(n/NX)]);
  const unit=new T.BoxGeometry(P*.80,1,P*.80);unit.translate(0,.5,0);
  /* Turned by a visitor, the low sun would shine white off every top: there the columns are matt. */
  const bars=new T.InstancedMesh(unit,new T.MeshStandardMaterial({roughness:orbit?.92:.42}),N),ghost=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0x7df3c4,transparent:true,opacity:.34,roughness:orbit?.92:.2,depthWrite:false,emissive:0x1c6b52,emissiveIntensity:.5}),N);
  for(let n=0;n<N;n++)bars.setColorAt(n,new T.Color(0x1b0c41)); // with their colours from the start: given later, the card would have to make their material a second time
  bars.castShadow=true;bars.receiveShadow=true;ghost.renderOrder=6;bars.frustumCulled=ghost.frustumCulled=false;field.add(bars,ghost);
  const heat=['#1b0c41','#4a0c6b','#781c6d','#a52c60','#cf4446','#ed6925','#fb9b06','#f7d13d','#fcffa4'].map(c=>new T.Color(c)),warm=(v,o)=>{const q=clamp(v)*7.999,i=floor(q);return o.copy(heat[i]).lerp(heat[i+1],q-i)};
  const slabMap=sheet(NX*32,NZ*32,(x,w,hh)=>{const o=new T.Color();for(let j=0;j<NZ*4;j++)for(let i=0;i<NX*8;i++){const a=min(N-1,(j>>2)*NX+(i>>3)),v=now[a]*(.72+.55*random());warm(v*.95,o);x.fillStyle='#'+o.getHexString();x.fillRect(i*4,j*8,4,8)}});
  const slab0=put(new T.PlaneGeometry(NX*P,NZ*P),new T.MeshBasicMaterial({map:slabMap,transparent:true,toneMapped:false}),0,.012,0,field);slab0.rotation.x=-PI/2;
  put(rbox(NX*P+.12,.05,NZ*P+.12,.02),clay(0x1a1510,{roughness:.5}),0,-.028,0,field);
  const wave=new T.InstancedMesh(rbox(.016,1,.016,.007),lit(0xffd884,1.15),72);wave.frustumCulled=false;field.add(wave);
  const day=Array.from({length:24},(_,i)=>{const g=new T.RingGeometry(1.36,1.47,10,1,PI/2-(i+1)*2*PI/24+.028,2*PI/24-.056),m=put(g,lit(0x6be3b0,1,{transparent:true}),0,.0,0,field);m.rotation.x=-PI/2;return m});
  /* To try: real sound of one hive (hive-sound.py). While it plays, the columns of its spectrum rise from left to right in
     the glass columns of the same hive with its queen. What is louder than that turns orange, and the ring takes the
     real average of every hour of that day. */
  let heard=null;const needle=orbit&&put(rbox(.010,.016,NZ*P+.08,.004),lit(0xffe9b0,1.5),0,.010,0,field);if(orbit){
   const SAY={queen:['Tổ S4 lúc còn chúa: cả 24 giờ điểm trung bình đều dưới vạch, máy không báo gì.','Hive S4 with its queen: the average stays under the line for all 24 hours and there is no alert.'],
    queenless:['Sau khi bắt chúa ra: phút này chỉ 3 trong 522 cột khác trước, tai khó nhận ra. Cộng cả ngày thì từ giờ thứ năm điểm vượt vạch.','After the queen was taken out: in this minute only 3 of 522 columns differ, too few for the ear. Over the day the average crosses the line from the fifth hour on.'],
    newqueen:['Thả chúa mới, đàn chưa nhận: 119 trong 522 cột vang hơn hẳn và cả ngày đều vượt vạch.','A new queen the bees do not accept yet: 119 of 522 columns are much louder, and the whole day is over the line.']};
   self.act=async key=>{if(key===null){heard=null;return}heard={...book[key],base:book.base};return {from:B+1.9,to:C-1.2,run:9.4,bare:true,say:SAY[key]}};
  }
  const mx=new T.Matrix4(),q0=new T.Quaternion(),p0=v3(),s0=v3(),c0=new T.Color(),calm=new T.Color('#2f9d78'),alarm=new T.Color('#ff7a1c'),veiled=veil(scene,land.picture,{tone:.30,y:.24,tint:[1,.95,.85]});

  /* The beekeeper, the tablet with the real page, and what he opens. */
  const keeper=await man({who:'keeper',hat:netHat()});scene.add(keeper.root);
  const page=await photoOf('/scripts/films/ui/hive-2.webp'),own2=give(keeper,'R',device(sheet(780,1688,(x,w,hh)=>{x.fillStyle='#101010';x.fillRect(0,0,w,hh);pageUnder(x,w,hh,page,{time:'15:46',ink:'#f2ede4',back:'#111111'})})),INPALM);
  const bell=badge('bell','#ee6b2f',.15);bell.userData.flat=true;scene.add(bell);
  const ring=halo(.62,0xff7a1c,1.5,.02);ring.position.set(0,.03,0);scene.add(ring);const fine=[1,2].map(i=>{const g=halo(.56,0x5fe0a8,.9,.012);g.position.set(spots[i][0],.03,spots[i][1]);scene.add(g);return g});
  const waves=Array.from({length:5},()=>{const w=put(new T.TorusGeometry(1,.010,8,90),air(0xffd27a,1),0,0,0,scene);return w});
  const frame3=group(scene);{const wood=clay(0xc99b5c,{roughness:.8}),face=texture(comb(1000,470,11,240));put(rbox(.56,.024,.03,.004),wood,0,.13,0,frame3);put(rbox(.46,.016,.022,.004),wood,0,-.125,0,frame3);for(const s of [-1,1])put(rbox(.018,.25,.024,.004),wood,s*.225,0,0,frame3);for(const s of [-1,1]){const f=put(new T.PlaneGeometry(.432,.236),new T.MeshStandardMaterial({map:face,roughness:.7}),0,0,s*.010,frame3);if(s<0)f.rotation.y=PI}}
  // A small table at his right hand, where the lid lies while the hive is open.
  const ASIDE=-1.62,FAR=.54,TABLE=.72,table=group(scene);{const wood=new T.MeshStandardMaterial({map:grain(['#a97c4a','#8f6638','#bb9058','#9a7042']),roughness:.8});put(rbox(.56,.030,.50,.004),wood,0,TABLE-.015,0,table);
   for(const x of [-1,1])for(const z of [-1,1])put(rbox(.044,TABLE-.03,.044,.004),wood,x*.235,(TABLE-.03)/2,z*.205,table);for(const z of [-1,1]){put(rbox(.43,.060,.020,.003),wood,0,TABLE-.065,z*.205,table);put(rbox(.43,.034,.018,.003),wood,0,.20,z*.205,table)}for(const x of [-1,1])put(rbox(.020,.060,.37,.003),wood,x*.235,TABLE-.065,0,table)}
  table.position.set(sin(ASIDE)*FAR,0,-FAR+cos(ASIDE)*FAR);table.rotation.y=ASIDE;
  const from=v3(2.7,0,-2.5),to=v3(0,0,-FAR),way3=to.clone().sub(from),far=way3.length(),stand=v3(2.55,0,1.42);
  scene.updateMatrixWorld(true);const mic=v3();box.localToWorld(mic.set(-.05,-.12,.86));
  self.show=[yard[0],...waves];self.floor=.005;
  // How he stands and holds the phone while he reads, and the view on it. low: his thumb has gone down again.
  const reads=(up,low=1)=>({hands:{R:keeper.read('R',up,{grip:['swipe','phone',low]})},turn:-.10*up,nod:.38*up,bow:.03});
  keeper.root.position.copy(stand);keeper.root.rotation.y=.95;keeper.pose(reads(1));self.held=onto(own2,{side:.02,over:.14,dx:.012,dy:-.004,hat:true,frame:{wide:{cx:.55,cy:.50,zoom:1},square:{cx:.52,cy:.48,zoom:1.02}}});self.subject=[keeper.root];
  self.anchors={mic:p=>p.copy(mic),box:p=>box.localToWorld(p.set(.36,.36,.80)),grid:p=>field.localToWorld(p.set(.72,.30,.0)),odd:p=>field.localToWorld(p.set(.55,.36,-.34)),phone:p=>own2.getWorldPosition(p),lens:p=>lens.getWorldPosition(p),crown:p=>crown.getWorldPosition(p),hive:p=>box.localToWorld(p.set(0,.9,0))};
  // The way of the lid: how high its middle is and how far he has turned with it. The way of the frame: from its
  // place in the hive, 0, to his eyes, 1.
  const lidUp=t=>.86+.13*S(D+3.1,D+3.55,t)-(.13+.78-TABLE)*S(D+3.85,D+4.2,t),lidTurn=t=>S(D+3.3,D+4.0,t),combUp=t=>S(D+4.85,D+5.55,t),combAt=e=>[mix(.655,1.17,e),mix(FAR,.40,e)];
  return (t,i,c)=>{
   aim(c);h.tick(t,.33);box.position.set(0,0,0);box.rotation.set(0,0,0);box.scale.setScalar(1);for(const n of [22,23,24,26,27])parts[n].visible=false;buzz(t);
   // Rings of sound around the microphone.
   waves.forEach((w,n)=>{const u=((t*.55+n/5)%1),k=(1-S(A+.1,A+.8,t))+S(E-.4,E,t);w.visible=k>.02;w.position.copy(mic).z+=.03+u*.10;w.scale.setScalar(.05+u*.62);w.material.opacity=.85*k*(1-u)**1.4*S(0,.1,u)});
   // The minute of sound opens in front of the hive.
   const on=pop(A+.35,t,.8)*(1-Q(C-.15,C+.5,t));field.visible=on>.01;const dusk=dissolve(S(A+.3,A+1.1,t)*(1-S(C-.1,C+.6,t)));veiled(dusk,c,-.9);land.ground.visible=land.grass.visible=dusk<.985; // the numbers stand before the picture alone, a floor would cut it off
   if(field.visible){
    spot(field,0,-.26,.0);field.scale.setScalar(max(.01,on)*.88);field.rotation.y=c.turn+.32*sin((t-A)*.42)-.18;
    const scan=Q(A+.8,A+2.4,t),rise=t-A-2.3,land3=Q(B+.3,B+1.5,t),mark=S(B+1.6,B+2.6,t);
    slab0.material.opacity=1-S(A+3.4,A+4.4,t);slab0.visible=slab0.material.opacity>.01;slab0.scale.x=max(.001,scan);slab0.position.x=-(1-scan)*NX*P/2;slabMap.repeat.x=scan;
    wave.visible=scan<1&&t>A+.4;if(wave.visible)for(let n=0;n<72;n++){const u=n/71,x=-NX*P/2+scan*NX*P+(u-.0)*1.5,a=(.05+.34*abs(sin(n*.9+t*13)*sin(n*.37-t*7)))*(1-u*.35);mx.compose(p0.set(x,.24,0),q0,s0.set(1,a*S(A+.4,A+.9,t),1));wave.setMatrixAt(n,mx)}wave.instanceMatrix.needsUpdate=true;
    for(let n=0;n<N;n++){const x=n%NX,z=floor(n/NX),px=(x-(NX-1)/2)*P,pz=(z-(NZ-1)/2)*P,at3=heard?self.clock-x*.3:0,up=heard?Q(0,.26,at3):Q(.0,1.2,rise-x*.035),loud=heard?heard.columns[n]:now[n],v=loud*.62*(1+(heard?at3>0?.10*Math.exp(-at3*1.6)*sin(at3*34+z):0:.05*sin(t*6+n)));
     mx.compose(p0.set(px,0,pz),q0,s0.set(1,max(.002,v*up),1));bars.setMatrixAt(n,mx);warm(loud*.95,c0);if(heard)c0.lerp(heard.louder[n]?alarm:calm,S(.2,.7,at3));else if(mark>0)c0.lerp(odd[n]?alarm:calm,mark);bars.setColorAt(n,c0);
     mx.compose(p0.set(px,(1-land3)*1.0,pz),q0,s0.set(1.12,max(.002,(heard?heard.base[z]:own[n])*.62+.012),1.12));ghost.setMatrixAt(n,mx)}
    bars.instanceMatrix.needsUpdate=ghost.instanceMatrix.needsUpdate=true;bars.instanceColor.needsUpdate=true;ghost.visible=t>B+.2;ghost.material.opacity=heard?.17:.36*S(B+.2,B+.8,t)*(1-.55*mark);if(needle){needle.visible=!!heard&&self.clock<8.7;needle.position.x=(min(self.clock,8.7)/.3-NX/2)*P}
    day.forEach((m,n)=>{const k=heard?S(0,.2,self.clock-4.9-n*.15):S(0,.25,t-B-1.7-n*.105);m.material.opacity=heard?.16+.84*k:S(B+1.1,B+1.6,t)*(.16+.84*k);m.material.color.set([0x62e0ab,0xffc24a,0xff7a1c][(heard?.day||hours)[n]])});
   }
   // The beekeeper reads the message.
   keeper.feel({smile:t>E-2.2?.8:.1,worry:hump(C+1.2,C+2,D,X,t)*.7});
   keeper.root.visible=dusk<.985&&t>C-.5&&t<E-.01;yard.forEach(g=>{g.visible=g.userData.on=dusk<.985});const g=clamp((t-D-.2)/2.6),done=S(D+2.6,D+3.0,t);
   if(keeper.root.visible){
    if(t<X){keeper.root.position.copy(stand);keeper.root.rotation.y=.95;own2.visible=true;keeper.pose(reads(S(C+.2,C+1,t),S(Y+.5,Y+1.1,t)))}
    else{own2.visible=false;const w=far*g;keeper.root.position.copy(from).addScaledVector(way3,w/far);keeper.root.rotation.y=mix(Math.atan2(way3.x,way3.z),0,done);const p=keeper.walk(w,1-S(.9,1,g));
     if(done>0){
      // He takes the lid by its sides, turns with it and lays it on the table, turns back, takes a frame by its two
      // ends and only then lifts it. A hand is on every thing that moves.
      const a=S(D+2.75,D+3.1,t),k=S(D+4.2,D+4.85,t),turned=lidTurn(t)-S(D+4.25,D+4.85,t),high=lidUp(t),rise=combUp(t),[fy,fz]=combAt(rise),bow=(mix(.42,.72,k)+.26*S(D+3.75,D+4.1,t)*(1-k))*a*(1-.94*rise),out=sin(PI*k);
      keeper.root.rotation.y+=ASIDE*turned;
      const grab=s=>{const x=[s*mix(.345,.304,a),high-.045,FAR-.17],y=[s*.276,fy+.125,fz];return [mix(x[0],y[0],k)+s*.10*out,mix(x[1],y[1],k)+.09*out,mix(x[2],y[2],k)]};
      // The fingers go under the edge of the lid, later round the ends of the frame, the thumbs lie on top.
      p.hands=Object.fromEntries([['L',1],['R',-1]].map(([n,s])=>[n,keeper.arm(n,a,{at:grab(s),hold:[.085,.022,.020],along:[-s*.22,-.18,1],up:[-s*.10,1,.20],pole:[s*.85,-.8,-.3],grip:'hold'})]));
      // Small steps on the spot while he turns.
      if(p.feet)for(const [u,n] of [[turned*2,'L'],[turned*2-1,'R']])p.feet[n][2]+=.045*sin(PI*clamp(u));
      p.nod=.34-.12*rise;p.bow=bow+.03;p.turn=0;p.down=(p.down||0)+(.05*a+.07*k)*(1-rise)}
     keeper.pose(p)}
   }
   {const th=ASIDE*lidTurn(t),up=t>D+3.1;lid.position.set(up?sin(th)*FAR/.40:0,up?(lidUp(t)-.86)/.40:0,up?(cos(th)-1)*FAR/.40:0);lid.rotation.y=up?th:0;hollow.visible=up;table.visible=t>=X}
   const e2=combUp(t),[fy,fz]=combAt(e2);frame3.visible=t>D+3.1;frame3.scale.setScalar(.95);frame3.position.set(0,fy,fz-FAR);frame3.rotation.set(-.10*e2,0,0);
   // The lens on the queen.
   const z=pop(D+5.35,t,.5)*(1-S(E-1.0,E-.6,t));spot(lens,.46,.24,.55);show(lens,z);spot(crown,.68,.47,.62);show(crown,pop(D+5.6,t,.45)*(1-S(E-1.0,E-.6,t)));
   // The phone rings: a bell over it.
   const p=pop(C+.8,t,.5)*(1-S(Y-.05,Y+.02,t));bell.visible=p>.01;if(bell.visible){own2.getWorldPosition(bell.position);bell.position.addScaledVector(side,-.17).add(v3(0,.10,0));show(bell,p*.62*(1+.07*sin(t*22)))}
   show(ring,pop(D+.35,t,.6)*(1-S(E-.7,E-.2,t))*(1+.05*sin(t*6)));fine.forEach((g2,n)=>show(g2,pop(D+.6+n*.2,t,.5)*(1-S(E-.7,E-.2,t))));
  };
 }
};
