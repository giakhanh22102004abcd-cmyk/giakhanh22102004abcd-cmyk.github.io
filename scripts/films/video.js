/* Making an advert: the client sends the product and the photos, every photo gets its role, the scenes
   are built from a storyboard, a scene in which the product looks wrong goes back, and only when all
   scenes pass are they joined. Product, frames and screens are the project's own sample film. */
importScripts('/scripts/films/kit.js');
const A=5.2,B=10.2,C=15.2,D=20.6,E=26;
self.film={
 name:'video',tone:'teal',steps:[A,B-A,C-B,D-C,E-D],reach:3.4,exposure:1.05,light:{sun:2.7,sky:1.35,fill:1.2,rim:2.3,warm:0xfff0da,above:0xe4eef0,below:0x4a5054},
 camera(t){
  self.way??=path([
   [0,.10,1.12,.10,4.1,.10,-.70],[2.4,.0,1.12,.2,2.9,.10,-.24],[A-.4,.0,1.18,.2,3.3,.09,.02],
   [A+1.3,0,1.28,.0,4.2,.10,.18],[B-.3,0,1.28,.0,4.1,.13,.62],[B+1.2,0,1.28,.0,4.4,.07,.80],[C-.3,0,1.28,.0,4.3,.10,1.36],[D-.4,0,1.28,.0,4.2,.07,2.15],
   [D+1.6,.36,1.20,.85,4.0,.06,4.95],[E-1.0,.36,1.20,.85,3.8,.06,5.30],[E,.10,1.12,.10,4.1,.10,2*PI-.70]]);
  return way(t);
 },
 async build(scene){
  const picture=await studioPlate(),room=await indoors(scene,{picture,floorAt:.727,power:1.05,wood:['#6f7479','#7f858a','#5e6368']}),hide=veil(scene,picture,{tone:.15,y:.2,tint:[.75,1.05,1.05]});
  const reel=await photoOf('/scripts/films/ui/video-27.webp'),check=await photoOf('/scripts/films/ui/video-19.webp'),X=[18,272,525,779,1033,1286,1540],shot=(i,W=484)=>crop(reel,[X[i],18,242,430],W);
  /* The product itself: a green bottle with a black cap and a gold diamond. */
  const bottle=()=>{const g=new T.Group(),glassy=new T.MeshPhysicalMaterial({color:0x0f6a50,roughness:.08,metalness:.0,clearcoat:1,clearcoatRoughness:.05,transparent:true,opacity:.93}),gold=metal(0xd2a24a,{roughness:.22,metalness:.95}),black=clay(0x111416,{roughness:.25});
   put(rbox(.086,.128,.050,.014,6),glassy,0,.066,0,g);put(rbox(.062,.095,.030,.010),clay(0x0a4a3a,{roughness:.2}),0,.062,0,g);put(new T.CylinderGeometry(.021,.023,.012,36),black,0,.135,0,g);put(new T.CylinderGeometry(.024,.024,.010,40),gold,0,.145,0,g);put(new T.CylinderGeometry(.024,.024,.058,40),black,0,.179,0,g);put(new T.CylinderGeometry(.0245,.0245,.006,40),gold,0,.210,0,g);
   for(const s of [-1,1]){const l=group(g);l.position.z=s*.0258;if(s<0)l.rotation.y=PI;const d=put(new T.CircleGeometry(.0105,4),gold,0,.066,.0006,l);d.scale.set(.75,1.15,1);for(const [w,h,x,y] of [[.052,.0014,0,.098],[.052,.0014,0,.034],[.0014,.0654,-.026,.066],[.0014,.0654,.026,.066]])put(new T.PlaneGeometry(w,h),gold,x,y,.0006,l)}
   return g};
  const stand=group(scene);put(new T.CylinderGeometry(.42,.42,.045,72),timber(),0,.86,0,stand);put(new T.CylinderGeometry(.04,.05,.84,28),metal(0x20262b),0,.42,0,stand);put(new T.CylinderGeometry(.24,.26,.03,48),metal(0x20262b),0,.015,0,stand);put(new T.CylinderGeometry(.15,.15,.05,64),clay(0xe9e4da,{roughness:.6}),0,.907,0,stand);
  const real=bottle();real.scale.setScalar(1.55);real.position.set(0,.932,0);scene.add(real);
  const client=await man({shirt:0xc99a4a,trousers:0x3a3f47,skin:0xd3a581,hair:0x2b1a12,figure:'woman',style:'bob',shoes:0x8a6a52,face:{lip:1,cheek:.4}});scene.add(client.root);
  const editor=await man({shirt:0x2c3338,trousers:0x4a5560,skin:0xbd8b64,cut:'tee',beard:1,face:{jaw:.5,chin:.3},shoes:0xe4e2dc,soles:0xf2f1ec});scene.add(editor.root);
  const own=handset(.078,.165,(x,w,h)=>{const p=shot(4,585);x.drawImage(p,0,-60,w,h*1.0)},false);own.scale.setScalar(1/client.K);client.hand('R').add(own);own.position.set(0,-.12,.055);
  const flash=put(new T.PlaneGeometry(40,40),air(0xffffff,0,{depthTest:false}),0,0,0,scene);flash.renderOrder=99;

  /* Five pictures and the three roles. */
  const square=(i,y=150)=>crop(reel,[X[i]+1,y,240,240],480),kinds=[[4,150,0],[3,170,0],[5,190,0],[0,90,1],[6,98,2]],photos=kinds.map(([i,y])=>{const g=card(.40,.40,texture(square(i,y)),{r:.03,rim:.016,thick:.018});scene.add(g);return g});
  const trays=[['#1c7a62','image'],['#b07a1e','star'],['#2f5f9b','flag']].map(([c,n],i)=>{const g=new T.Group(),W=i?.50:1.28,m=clay(new T.Color(c),{roughness:.5});put(rbox(W,.045,.30,.016),m,0,0,0,g);put(rbox(W,.10,.03,.012),m,0,.04,.145,g);const b=badge(n,c,.17);facing.splice(facing.indexOf(b),1);b.position.set(0,.04,.18);g.add(b);g.traverse(o=>{o.castShadow=false});scene.add(g);return g}),trayAt=[-.70,.28,.88];

  /* The storyboard: a pencil sketch turns into the finished scene. */
  const sketch=n=>sheet(242,430,(x,w,h)=>{x.fillStyle='#f3efe4';x.fillRect(0,0,w,h);x.strokeStyle='#5d666b';x.lineWidth=3;x.lineCap='round';x.beginPath();
   if(n===0){x.arc(122,200,58,0,2*PI);for(let i=0;i<4;i++){x.moveTo(0,60+i*100);x.bezierCurveTo(80,20+i*100,140,150+i*100,242,90+i*100)}}
   if(n===1)for(const [a,b,r] of [[60,90,30],[150,70,20],[180,170,34],[80,210,40],[150,300,26],[60,340,20],[205,370,24]]){x.moveTo(a+r,b);x.arc(a,b,r,0,2*PI)}
   if(n===2){for(const [a,b,c] of [[30,250,-.7],[120,260,-1.9],[140,240,-1.1]]){x.moveTo(a,b);x.quadraticCurveTo(a+90*cos(c)-40*sin(c),b+90*sin(c)+40*cos(c),a+170*cos(c),b+170*sin(c));x.quadraticCurveTo(a+90*cos(c)+40*sin(c),b+90*sin(c)-40*cos(c),a,b)}}
   if(n===3){x.rect(84,208,106,150);x.moveTo(84,226);x.lineTo(190,226);x.rect(60,400,150,30)}
   if(n===4||n===5){const k=n===4?1:.66,cy=n===4?250:290;x.rect(121-38*k,cy-54*k,76*k,124*k);x.rect(121-21*k,cy-118*k,42*k,62*k);x.moveTo(121,cy-8*k);x.lineTo(121+10*k,cy+8*k);x.lineTo(121,cy+24*k);x.lineTo(121-10*k,cy+8*k);x.closePath()}
   x.stroke();pill(x,20,18,60,12,'#a7a18f',4)});
  // The wrong take: the bottle has melted.
  const bad=(()=>{const src=shot(4),c=new OffscreenCanvas(484,860),x=c.getContext('2d');for(let y=0;y<860;y+=2){const k=S(200,640,y)*(1-S(660,760,y));x.drawImage(src,0,y,484,2,46*k*sin(y*.021),y,484*(1+.14*k*sin(y*.05)),2)}return c})();
  const frames=[0,1,2,3,4,5].map(i=>{const g=new T.Group(),a=card(.36,.64,sketch(i),{r:.018,rim:.008,thick:.014}),b=card(.36,.64,texture(i===4?bad:shot(i)),{r:.018,rim:.008,thick:.014,edge:0x0c1714});for(const q of [a,b]){facing.splice(facing.indexOf(q),1);g.add(q)}a.position.z=-.008;b.position.z=.008;a.rotation.y=PI;scene.add(g);const good=badge('check','#1f9b6f',.115);good.position.set(.125,-.25,.03);facing.splice(facing.indexOf(good),1);g.add(good);g.userData={good,b};return g});
  const fixedMap=texture(shot(4)),badMap=frames[4].userData.b.userData.map,wrong=badge('cross','#d83a2b',.24);scene.add(wrong);
  self.show=frames.map(f=>f.g||f);
  /* A cinema camera on its tripod glides along the scenes. */
  const cine=group(scene);{const k=metal(0x1a1e22,{roughness:.4}),g=group(cine);put(rbox(.15,.17,.30,.02),k,0,0,0,g);const l=put(new T.CylinderGeometry(.055,.062,.16,40),k,0,.01,-.22,g);l.rotation.x=PI/2;const e2=put(new T.CylinderGeometry(.046,.046,.01,40),clay(0x274a63,{roughness:.05,metalness:.4}),0,.01,-.302,g);e2.rotation.x=PI/2;put(rbox(.03,.05,.16,.01),k,0,.13,0,g);put(rbox(.13,.09,.012,.006),clay(0x0e3a30),.0,.02,.156,g);put(ball3(.012,14),lit(0xff4433,1.6),.05,.095,.15,g);for(let i=0;i<3;i++){const a=i/3*2*PI+.3;link(v3(0,-.09,0),v3(.34*cos(a),-1.05,.34*sin(a)),.012,k,cine)}cine.userData.head=g}
  const report=tablet(texture(crop(check,[292,18,858,858],1000)),1.0,1.0);scene.add(report);

  /* Clapper and the finished film on a phone. */
  const clap=group(scene),stripes=sheet(512,80,(x,w,h)=>{x.fillStyle='#f3efe2';x.fillRect(0,0,w,h);x.fillStyle='#15181a';for(let i=-1;i<9;i++){x.beginPath();x.moveTo(i*64,h);x.lineTo(i*64+32,h);x.lineTo(i*64+72,0);x.lineTo(i*64+40,0);x.fill()}});
  put(rbox(.46,.32,.02,.01),clay(0x15181a,{roughness:.5}),0,-.05,0,clap);for(let i=0;i<3;i++)put(new T.PlaneGeometry(.40,.004),lit(0xdfe4e2,.8),0,-.01-.07*i,.0115,clap);const bar=y=>{const g=group(clap);g.position.set(-.225,y,0);put(new T.BoxGeometry(.46,.06,.022),[0,0,0,0].map(()=>clay(0x15181a)).concat(new T.MeshStandardMaterial({map:stripes,roughness:.6}),clay(0x15181a)),.225,0,0,g);return g};bar(.135);const arm=bar(.20);clap.traverse(o=>{o.castShadow=false});clap.userData={nod:0};facing.push(clap);
  const film6=[0,1,2,3,4,5,6].map(i=>shot(i,484)),playing=(x,w,h,k=0)=>{const n=min(6,floor(k)),f=S(.94,1,k-n),z=1+.05*(k-n);const lay=(im,a,s)=>{x.globalAlpha=a;const W=h*im.width/im.height*s,H=h*s;x.drawImage(im,(w-W)/2,(h-H)/2,W,H)};x.fillStyle='#050a09';x.fillRect(0,0,w,h);lay(film6[n],1,z);if(f>0&&n<6)lay(film6[n+1],f,1);x.globalAlpha=1;pill(x,40,h-56,w-80,8,'#ffffff55');pill(x,40,h-56,(w-80)*k/6.5,8,'#fff')},screen=handset(.60,1.27,playing);scene.add(screen);
  const done=badge('check','#1f9b6f',.2);scene.add(done);const o1=new T.Object3D();
  return (t,i,c)=>{
   aim(c);client.feel({smile:t>D?.9:.5},hump(D+1.6,D+1.8,D+3.0,D+3.2,t));editor.feel({smile:.6},hump(D+3.3,D+3.5,D+4.4,D+4.6,t)*.8);const away=dissolve(S(A-.1,A+.7,t)*(1-S(D-.1,D+.6,t)));hide(away,c,-.95);const seen=away<.985,last=t>D-.2&&t<E-.02;
   stand.visible=real.visible=seen&&!last||t>E-.05;client.root.visible=seen;editor.root.visible=seen&&last;own.visible=!last;
   real.rotation.y=.25+t*.55;
   // The client photographs his product.
   const snaps=[1.7,2.4,3.1,3.8,4.3];
   if(!last){client.root.position.set(.10,0,-.66);client.root.rotation.y=-.06;const u=S(.2,1.0,t);client.pose({hands:{R:{at:[mix(-.25,-.06,u),mix(.88,1.30,u),mix(.10,.40,u)],pole:[-.8,-1,-.2],point:[.12*u,mix(-1,.86,u),.36],roll:mix(-.35,-1.9,u)},L:{at:[mix(.25,.09,u),mix(.88,1.27,u),mix(.10,.39,u)],pole:[.8,-1,-.2],point:[-.35*u,mix(-1,.8,u),.4]}},nod:.20,bow:.10*u})}
   else{const g=S(D+.8,D+1.6,t);client.root.position.set(-.30,0,.52);client.root.rotation.y=.42;client.pose({hands:{R:{at:[mix(-.25,-.02,g),mix(.88,1.40,g),mix(.1,.24,g)],pole:[-.8,-.8,-.3],point:[.1,.9,.1]},L:{at:[mix(.25,.10,g),mix(.88,1.06,g),mix(.1,.26,g)],pole:[.8,-.8,-.3],point:[-1,.15,.1]}},nod:.04+.09*max(0,sin((t-D-2.6)*5))*S(D+2.4,D+2.7,t)*(1-S(D+4.0,D+4.4,t)),turn:.12});
    editor.root.position.set(.30,0,.95);editor.root.rotation.y=.10;editor.pose({hands:{L:{at:[mix(.25,.34,g),mix(.88,1.22,g),mix(.1,.34,g)],pole:[.9,-.8,-.2],point:[.55,.45,.6]},R:{at:[-.25,.86,.08],pole:[-.7,-1,-.4]}},nod:.03,turn:.30*g})}
   const f=max(0,...snaps.map(s=>t<s?0:Math.exp(-(t-s)*9)));flash.visible=f>.02;flash.material.opacity=.42*f;flash.position.copy(eye).lerp(look,.12);flash.quaternion.copy(camera.quaternion);
   // The pictures fly up, then each one into the tray of its role.
   photos.forEach((g,n)=>{const s=snaps[n],up=Q(s+.05,s+.9,t),put2=Q(A+1.2+n*.38,A+2.0+n*.38,t),k=pop(s,t,.5)*(1-S(B-.35,B+.15,t)),role=kinds[n][2],slot=role?trayAt[role]:trayAt[0]+(n-1)*.41;o1.position.set(-.02,1.36,-.25);place(g,-.76+n*.38,.27+.03*sin(t*1.7+n),.5);g.position.lerpVectors(o1.position,g.position,up);place(o1,slot,-.16,.32);g.position.lerp(o1.position,put2);g.position.y+=.30*sin(PI*put2)*(1-put2);show(g,k*mix(.2,1,up)*mix(.86,.98,put2));g.userData.roll=.05*sin(n*2)*(1-put2)});
   trays.forEach((g,n)=>{place(g,trayAt[n],-.42,.32);g.quaternion.copy(camera.quaternion);show(g,pop(A+.5+n*.18,t,.5)*(1-S(B-.35,B+.15,t)))});
   // Six scenes in a bow. The sketch turns over and shows the finished picture.
   const strip=t>B-.1&&t<D+1.6;frames.forEach((g,n)=>{g.visible=strip;if(!strip)return;const k=pop(B+.15+n*.10,t,.5),turn=Q(B+1.35+n*.48,B+2.05+n*.48,t),a=(n-2.5)*.215,R=2.05,join=Q(D+.35+n*.07,D+1.25+n*.07,t);
    place(g,R*sin(a),.02,R*(cos(a)-1)*-1*.55+.1);g.quaternion.copy(camera.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,-a*.75+PI*(1-turn),0)));
    let s=k*1.0;if(n===4){const bad2=S(C+.5,C+1.1,t)*(1-S(C+4.0,C+4.6,t));const p=g.position.clone();place(o1,-.34,.06,.95);g.position.lerp(o1.position,bad2);g.quaternion.slerp(camera.quaternion,bad2);const redo=S(C+2.4,C+3.2,t);g.rotateY(2*PI*redo);s*=mix(1,1.28,bad2)}
    else s*=1-.0;const dim=n===4?0:S(C+.5,C+1.1,t)*(1-S(C+4.0,C+4.6,t));place(o1,0,0,-.55);const back=g.position.clone();back.addScaledVector(eyeward,-.45*dim);back.addScaledVector(side,-.34*dim);g.position.copy(back);
    if(join>0){place(o1,.66,.02,.42);g.position.lerp(o1.position,join);s*=1-.55*join}g.scale.setScalar(max(.001,s*(1-S(D+1.1,D+1.5,t))));
    show(g.userData.good,n===4?pop(C+3.4,t,.4):pop(B+4.2+n*.06,t,.4))});
   {const now=t<C+2.8?badMap:fixedMap,m=frames[4].userData.b.userData.screen.material;if(m.map!==now){m.map=now;m.needsUpdate=true}}
   place(wrong,-.07,.40,1.05);show(wrong,pop(C+1.2,t,.45)*(1-S(C+2.4,C+2.7,t))*(1+.05*sin(t*9)));
   place(report,.62,.0,.75);show(report,pop(C+.9,t,.6)*(1-S(D-.5,D,t))*.72);report.userData.yaw=-.16;
   const cam3=S(B+.7,B+1.3,t)*(1-S(C-.2,C+.3,t));cine.visible=cam3>.01;if(cine.visible){const u=Q(B+1.2,B+4.5,t);place(cine,mix(-1.12,1.0,u),-.52,1.35);cine.rotation.y=c.turn+mix(.12,-.12,u);cine.scale.setScalar(cam3)}
   // Joined and played.
   place(clap,-.62,.40,.55);show(clap,pop(D+.35,t,.5)*(1-S(D+2.0,D+2.5,t))*.9);arm.rotation.z=.55*(1-S(D+1.0,D+1.14,t))*S(D+.4,D+.8,t);
   const p=pop(D+1.0,t,.6)*(1-S(E-.6,E-.15,t));place(screen,.74,.02,.42);show(screen,p*.86);screen.userData.yaw=-.14;if(p>.01)screen.userData.map.redraw(clamp((t-D-1.6)/3.0)*6.4);
   place(done,.74+.27,.50,.50);show(done,pop(D+4.0,t,.45)*(1-S(E-.6,E-.15,t)));
  };
 }
};
