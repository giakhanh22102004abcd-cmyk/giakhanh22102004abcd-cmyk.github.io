/* Making an advert: the client sends the product and the photos, every photo gets its role, the scenes
   are built from a storyboard on a turntable, a scene in which the product looks wrong goes back, and only
   when all scenes pass are they joined. Product, frames and screens are the project's own sample film. */
importScripts('/scripts/films/kit.js');
const A=5.0,B=10.0,C=17.0,D=22.8,E=28.4,SIX=PI/3,TOP=.80,K=1.3; // K: the cut to the phone that takes the pictures
/* Two places in one room: the people round the product, and the table with the turntable next to it. */
const people=path([[0,.10,1.07,.10,3.95,.10,-.70],[2.4,.0,1.12,.2,2.9,.10,-.24],[A+.8,.0,1.16,.2,2.75,.09,.06],
 [A+1.8,.0,1.16,.2,2.7,.09,.1],[D-.3,.34,1.14,.98,4.5,.09,4.92],[D+1.6,.36,1.14,1.0,4.0,.07,5.02],[E-1.0,.36,1.16,1.0,3.75,.06,5.28],[E,.10,1.07,.10,3.95,.10,2*PI-.70]]);
const desktop=path([[A-.2,-2.34,.80,.03,2.52,.90,-.34],[A+1.6,-2.33,.80,.03,2.36,.82,-.10],[B-.5,-2.32,.82,.0,2.32,.74,.08],
 [B+.9,-.06,1.06,.0,2.62,.23,.05],[C-.6,-.08,1.06,.0,2.52,.20,-.05],[C+1.0,.22,1.07,.1,2.20,.15,-.10],[C+3.8,.22,1.07,.1,2.14,.15,.02],[D+.7,.0,1.02,.0,2.75,.24,.20]]);
self.film={
 name:'video',cut:K,tone:'teal',steps:[A,B-A,C-B,D-C,E-D],reach:3.0,exposure:1.05,light:{sun:2.7,sky:1.5,fill:1.15,rim:1.9,warm:0xfff0dc,above:0xf3f4ee,below:0x6a5a46,cool:0xdfe9e4},
 camera(t){const there=pass===1?false:pass===2?true:t>A+.3&&t<D+.25;
  // The phone that takes the pictures, as she sees it, and the product behind it.
  if(!there&&t>=K&&t<A+1&&self.held){const u=(t-K)/(A+.6-K);return {...held,far:mix(.40,.33,u*u*(3-2*u)),turn:held.turn+mix(-.06,.05,u)}}
  return (there?desktop:people)(t)},
 async build(scene){
  const picture=await behind('studio',studioPlate),room=await indoors(scene,{picture,floorAt:ROOM.floorAt,power:1,feet:true,ground:0xd2c9bf,wood:['#b0977a','#c4ad8f','#9f8567']}),dim=veil(scene,picture,{tone:.74,part:[.44,.375,.52],soft:.020});room.ground.material.roughness=orbit?.80:.70;
  const reel=await photoOf('/scripts/films/ui/video-27.webp'),check=await photoOf('/scripts/films/ui/video-19.webp'),X=[18,272,525,779,1033,1286,1540],shot=(i,W=484)=>crop(reel,[X[i],18,242,430],W);
  const gold=metal(0xe6bb62,{roughness:.27,metalness:.78,emissive:0x4a3108}),black=clay(0x111416,{roughness:.25}),iron=metal(0x171b1f,{roughness:.42});

  /* The product itself: a green bottle with a black cap and a gold diamond. Its faces are finely divided, so
     that a take can go wrong: bend(k) lets the bottle melt. */
  const smooth=(w,h,d,r,n=40)=>{const g=new T.BoxGeometry(w,h,d,14,n,8),p=g.attributes.position,q=g.attributes.normal,a=v3(),b=v3();for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);b.set(clamp(a.x,r-w/2,w/2-r),clamp(a.y,r-h/2,h/2-r),clamp(a.z,r-d/2,d/2-r));a.sub(b).normalize();q.setXYZ(i,a.x,a.y,a.z);b.addScaledVector(a,r);p.setXYZ(i,b.x,b.y,b.z)}return g};
  const bottle=()=>{const g=new T.Group(),glassy=new T.MeshPhysicalMaterial({color:0x0a4a38,roughness:.07,metalness:.0,clearcoat:1,clearcoatRoughness:.04,transparent:true,opacity:.86});
   const add=(geometry,material,y,z=0,turn=0,x=0)=>{geometry.rotateY(turn);geometry.translate(x,y,z);return put(geometry,material,0,0,0,g)};
   add(smooth(.086,.128,.050,.014),glassy,.066);add(smooth(.066,.100,.032,.010),clay(0x0f7355,{roughness:.25}),.062);
   for(const [r1,r2,h,m,y] of [[.021,.023,.012,black,.135],[.024,.024,.010,gold,.145],[.024,.024,.058,black,.179],[.0245,.0245,.006,gold,.210]])add(new T.CylinderGeometry(r1,r2,h,40,12),m,y);
   for(const s of [-1,1]){const t=s<0?PI:0,z=s*.0262;const dia=new T.CircleGeometry(.0105,4);dia.scale(.75,1.15,1);add(dia,gold,.066,z,t);for(const [w,h,x,y] of [[.052,.0014,0,.098],[.052,.0014,0,.034],[.0014,.0654,-.026,.066],[.0014,.0654,.026,.066]])add(new T.PlaneGeometry(w,h,1,h>.01?24:1),gold,y,z,t,x)}
   const parts=g.children.map(o=>[o.geometry,o.geometry.attributes.position.array.slice(),o.geometry.attributes.normal.array.slice()]);let was=0;
   g.userData.bend=k=>{if(k===was)return;was=k;for(const [q,p,n] of parts){const P=q.attributes.position,N=q.attributes.normal;for(let i=0;i<P.count;i++){const x=p[3*i],y=p[3*i+1],u=k*S(.0,.05,y),wave=u*(.020*sin(50*y)+.10*max(0,y-.10)),d1=u*(1.0*cos(50*y)+(y>.10?.10:0)),fat=1+u*.22*sin(38*y+.6),d2=u*8.36*cos(38*y+.6);P.setX(i,x*fat+wave);const nx=n[3*i]/fat,ny=n[3*i+1]-(d2*x+d1)*nx,nz=n[3*i+2],l=1/Math.hypot(nx,ny,nz);N.setXYZ(i,nx*l,ny*l,nz*l)}P.needsUpdate=N.needsUpdate=true}};
   return g};
  const stand=group(scene);put(new T.CylinderGeometry(.42,.42,.045,72),timber(),0,.86,0,stand);put(new T.CylinderGeometry(.04,.05,.84,28),metal(0x20262b),0,.42,0,stand);put(new T.CylinderGeometry(.24,.26,.03,48),metal(0x20262b),0,.015,0,stand);put(new T.CylinderGeometry(.15,.15,.05,64),clay(0xe9e4da,{roughness:.6}),0,.907,0,stand);
  const real=bottle();real.scale.setScalar(1.55);real.position.set(0,.932,0);scene.add(real);
  const client=await man({who:'client'});scene.add(client.root);
  const editor=await man({who:'producer'});scene.add(editor.root);
  /* The phone shows what its own lens sees: the scene is drawn once more from there. Over it lie the buttons of the
     camera, and the pictures that have been taken. */
  const finder=new T.WebGLRenderTarget(585,1266,{type:T.HalfFloatType,samples:4}),own=give(client,'R',device(finder.texture),INPALM),through=new T.PerspectiveCamera(56,585/1266,.05,60);own.userData.screen.material.toneMapped=true;
  const SNAPS=[1.95,2.55,3.15,3.75,4.35],pictures=[0,1,2,3,4].map(i=>shot([4,3,2,0,6][i],120));
  const buttons=sheet(780,1688,(x,w,h,k=0)=>{const u=w/390;x.clearRect(0,0,w,h);const n=SNAPS.filter(q=>k>=q).length,since=n?k-SNAPS[n-1]:9;x.fillStyle='rgba(8,12,14,.55)';x.fillRect(0,0,w,64*u);x.fillStyle='rgba(8,12,14,.72)';x.fillRect(0,h-176*u,w,176*u);statusBar(x,w,h,{time:'09:36',ink:'#f2f5f5'});
   x.strokeStyle='#ffffff55';x.lineWidth=1*u;for(const q of [1,2]){x.beginPath();x.moveTo(w*q/3,64*u);x.lineTo(w*q/3,h-176*u);x.moveTo(0,64*u+(h-240*u)*q/3);x.lineTo(w,64*u+(h-240*u)*q/3);x.stroke()}
   x.strokeStyle='#ffd35a';x.lineWidth=2*u;const f=96*u;x.strokeRect(w/2-f/2,h*.56-f/2,f,f);
   x.strokeStyle='#fff';x.lineWidth=4*u;x.beginPath();x.arc(w/2,h-88*u,37*u,0,2*PI);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(w/2,h-88*u,(since<.14?26:31)*u,0,2*PI);x.fill();
   x.save();x.beginPath();x.roundRect(34*u,h-114*u,52*u,52*u,10*u);x.clip();x.fillStyle='#222b2e';x.fillRect(34*u,h-114*u,52*u,52*u);if(n)x.drawImage(pictures[n-1],34*u,h-134*u,52*u,92*u);x.restore();x.strokeStyle='#fff';x.lineWidth=1.6*u;x.beginPath();x.roundRect(34*u,h-114*u,52*u,52*u,10*u);x.stroke();if(n){x.fillStyle='#ffd35a';x.beginPath();x.arc(86*u,h-114*u,11*u,0,2*PI);x.fill();x.fillStyle='#1b1f20';x.font=`700 ${14*u}px Inter,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),86*u,h-113.5*u)}
   x.strokeStyle='#fff';x.lineWidth=2.4*u;x.beginPath();x.arc(w-60*u,h-88*u,15*u,.5,PI*1.6);x.stroke();
   if(since<.16){x.fillStyle=`rgba(255,255,255,${(.85*(1-since/.16)).toFixed(3)})`;x.fillRect(0,64*u,w,h-240*u)}});
  {const m=new T.Mesh(own.userData.screen.geometry,new T.MeshBasicMaterial({map:buttons,transparent:true,toneMapped:false}));m.position.copy(own.userData.screen.position);m.position.z+=.00012;m.renderOrder=4;own.userData.screen.parent.add(m)}
  const flash=put(new T.PlaneGeometry(40,40),air(0xffffff,0,{depthTest:false}),0,0,0,scene);flash.renderOrder=99;
  /* Two soft boxes light the product. */
  const face=new T.MeshBasicMaterial({map:softboxFace(),toneMapped:false}),softbox=(x,z,turn,h=1.62)=>{const g=group(scene);g.position.set(x,0,z);g.rotation.y=turn;const head=group(g);head.position.y=h;head.rotation.x=.16;put(rbox(.62,.82,.10,.02),clay(0x14171a,{roughness:.8}),0,0,0,head);const l=put(new T.PlaneGeometry(.57,.77),face,0,0,.052,head);l.castShadow=false;link(v3(0,0,-.03),v3(0,h,-.03),.013,iron,g);for(let i=0;i<3;i++){const a=i/3*2*PI+.5;link(v3(0,.42,-.03),v3(.34*cos(a),.01,-.03+.34*sin(a)),.010,iron,g)}return g};
  const lamps=[softbox(-1.62,-1.25,.75,1.40),softbox(1.42,-1.35,-.72,1.46)];

  /* The table on which the photos are sorted: prints on wood, and a tray for each of the three roles. */
  const bench=desk(1.76,.96,.78);bench.position.set(-2.42,0,0);scene.add(bench);
  const square=(i,y=150)=>crop(reel,[X[i]+1,y,240,240],480),kinds=[[4,150,0],[3,170,0],[5,190,0],[0,90,1],[6,98,2]];
  const trayAt=[[-.37,.80],[.235,.37],[.645,.37]],trays=[['#1c7a62','image'],['#b07a1e','star'],['#2f5f9b','flag']].map(([c,n],i)=>{
   const g=new T.Group(),W=trayAt[i][1],L=.38,m=clay(new T.Color(c),{roughness:.72}),felt=clay(new T.Color(c).multiplyScalar(.42),{roughness:.95});
   put(rbox(W,.012,L,.004),felt,0,.006,0,g);for(const s of [-1,1]){put(rbox(W,.050,.014,.005),m,0,.025,s*(L/2-.007),g);put(rbox(.014,.050,L,.005),m,s*(W/2-.007),.025,0,g)}
   const b=badge(n,c,.115);facing.splice(facing.indexOf(b),1);b.rotation.x=-PI/2+.55;b.position.set(0,.062,L/2+.028);g.add(b);g.userData.badge=b;g.position.set(-2.42+trayAt[i][0],.781,-.16);scene.add(g);return g});
  const photos=kinds.map(([i,y])=>{const g=plate3(.235,.235,texture(square(i,y)),{r:.007,rim:.012,thick:.004,face:false,edge:0xfbfaf6});g.userData.screen.material.toneMapped=false;scene.add(g);return g});
  // Things that lie about: a pencil, a loupe and a cup.
  const pencil=group(scene);{const y=put(new T.CylinderGeometry(.0042,.0042,.150,6),clay(0xd9a52e,{roughness:.5}),0,0,0,pencil);y.rotation.z=PI/2;const tip=put(new T.ConeGeometry(.0042,.018,6),clay(0xe8cfa6),.084,0,0,pencil);tip.rotation.z=-PI/2;const end=put(new T.CylinderGeometry(.0044,.0044,.012,12),clay(0xc55a4a),-.080,0,0,pencil);end.rotation.z=PI/2;pencil.position.set(-3.10,.786,.30);pencil.rotation.y=.5}
  const cup=mug(0x23483f);cup.position.set(-1.62,.782,.43);scene.add(cup);
  const loupe=group(scene);{const r=put(new T.TorusGeometry(.040,.005,14,60),gold,0,.010,0,loupe);r.rotation.x=PI/2;const g=put(new T.CircleGeometry(.039,48),clay(0xdfeeee,{transparent:true,opacity:.28,roughness:.05}),0,.011,0,loupe);g.rotation.x=-PI/2;const h=put(new T.CylinderGeometry(.006,.007,.10,20),black,0,.010,.092,loupe);h.rotation.x=PI/2;loupe.position.set(-2.98,.782,.36);loupe.rotation.y=-.9}

  /* The turntable: six small sets round a column, each on its own sheet of paper that curves from the wall
     to the floor, the way products are filmed on a table. */
  const wheel=group(scene);wheel.position.y=TOP;const base=group(scene);
  const lacquer=clay(0xeee8dc,{roughness:.38});put(new T.CylinderGeometry(1.035,1.035,.045,120),[lacquer,timber(),lacquer],0,-.026,0,wheel);{const r=put(new T.TorusGeometry(1.035,.008,12,160),gold,0,-.006,0,wheel);r.rotation.x=PI/2}
  put(new T.CylinderGeometry(.34,.40,TOP-.09,64),lacquer,0,(TOP-.09)/2,0,base);put(new T.CylinderGeometry(.62,.64,.03,80),lacquer,0,.015,0,base);put(new T.CylinderGeometry(.46,.46,.022,80),metal(0x8d9498,{roughness:.3}),0,TOP-.062,0,base);
  const WALL=.40,BEND=.14,HIGH=.62;
  const cove=(()=>{const U=20,a=SIX/2-.010,z0=WALL+BEND,rows=[],pos=[],uv=[],index=[];for(let i=0;i<=8;i++)rows.push(q=>[mix(1.005*sin(q),z0*Math.tan(q),i/8),0,mix(1.005*cos(q),z0,i/8)]);for(let i=1;i<=12;i++){const f=i/12*PI/2;rows.push(q=>{const z=z0-BEND*sin(f);return [z*Math.tan(q),BEND*(1-cos(f)),z]})}for(let i=1;i<=6;i++)rows.push(q=>[WALL*Math.tan(q),mix(BEND,HIGH,i/6),WALL]);
   rows.forEach((f,j)=>{for(let i=0;i<=U;i++){const q=a*(i/U*2-1);pos.push(...f(q));uv.push(i/U,j/(rows.length-1))}});for(let j=0;j<rows.length-1;j++)for(let i=0;i<U;i++){const k=j*(U+1)+i;index.push(k,k+1,k+U+1,k+1,k+U+2,k+U+1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g})();
  const paper6=(inner,outer,cx=.5,cy=.40,r=.75)=>sheet(384,768,(x,w,h)=>{const g=x.createRadialGradient(w*cx,h*cy,10,w*cx,h*cy,h*r);g.addColorStop(0,inner);g.addColorStop(1,outer);x.fillStyle=g;x.fillRect(0,0,w,h)});
  const grounds=[['#164a39','#0a251c'],['#2f8f6e','#125341'],['#2c8566','#114e3d'],['#2f8a6a','#0f4a39'],['#3a9a77','#11503e'],['#1f6d53','#0b3427']];
  for(let i=0;i<6;i++){const a=i*SIX+SIX/2,f=put(rbox(.012,HIGH+.012,.022,.003),gold,.466*sin(a),HIGH/2,.466*cos(a),wheel);f.rotation.y=a}
  {const lid=put(new T.CylinderGeometry(.478,.478,.022,6),lacquer,0,HIGH+.010,0,wheel);lid.rotation.y=SIX/2;const cap=put(new T.CylinderGeometry(.30,.30,.012,64),gold,0,HIGH+.024,0,wheel);put(new T.CylinderGeometry(.292,.292,.013,64),lacquer,0,HIGH+.0245,0,wheel)}
  const sketch=n=>sheet(242,430,(x,w,h)=>{x.fillStyle='#f3efe4';x.fillRect(0,0,w,h);x.strokeStyle='#4d565b';x.lineWidth=3.4;x.lineCap='round';x.beginPath();
   if(n===0){x.arc(122,200,58,0,2*PI);for(let i=0;i<4;i++){x.moveTo(0,60+i*100);x.bezierCurveTo(80,20+i*100,140,150+i*100,242,90+i*100)}}
   if(n===1)for(const [a,b,r] of [[60,90,30],[150,70,20],[180,170,34],[80,210,40],[150,300,26],[60,340,20],[205,370,24]]){x.moveTo(a+r,b);x.arc(a,b,r,0,2*PI)}
   if(n===2){for(const [a,b,c] of [[30,250,-.7],[120,260,-1.9],[140,240,-1.1]]){x.moveTo(a,b);x.quadraticCurveTo(a+90*cos(c)-40*sin(c),b+90*sin(c)+40*cos(c),a+170*cos(c),b+170*sin(c));x.quadraticCurveTo(a+90*cos(c)+40*sin(c),b+90*sin(c)-40*cos(c),a,b)}}
   if(n===3){x.rect(70,120,106,190);x.moveTo(70,290);x.lineTo(176,290);x.rect(46,330,154,60)}
   if(n===4||n===5){const k=n===4?1.25:.8,cy=n===4?250:270;x.rect(121-38*k,cy-54*k,76*k,124*k);x.rect(121-21*k,cy-118*k,42*k,62*k);x.moveTo(121,cy-8*k);x.lineTo(121+10*k,cy+8*k);x.lineTo(121,cy+24*k);x.lineTo(121-10*k,cy+8*k);x.closePath();if(n===5){x.moveTo(121+92,235);x.arc(121,235,92,0,2*PI)}}
   x.stroke();pill(x,20,18,60,12,'#a7a18f',4)});
  /* What stands in the six sets. Heights are measured from the turntable, forward is towards the viewer. */
  // A drop of water on a green ground bends the light: dark above, a bright edge below, the lamp as a small spot.
  const dew=new T.MeshMatcapMaterial({matcap:texture((()=>{const c=new OffscreenCanvas(256,256),x=c.getContext('2d'),fill=g=>{x.fillStyle=g;x.fillRect(0,0,256,256)};let g=x.createLinearGradient(0,10,0,246);g.addColorStop(0,'#093528');g.addColorStop(.42,'#1b6b51');g.addColorStop(.78,'#4dbb93');g.addColorStop(1,'#c4f5e0');fill(g);
   g=x.createRadialGradient(128,112,70,128,128,128);g.addColorStop(0,'#0b3a2c00');g.addColorStop(.80,'#0b3a2c22');g.addColorStop(1,'#062a1fcc');fill(g);g=x.createRadialGradient(128,196,4,128,196,62);g.addColorStop(0,'#e6fff4d0');g.addColorStop(1,'#e6fff400');fill(g);
   g=x.createRadialGradient(88,70,2,88,70,26);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#fffffff0');g.addColorStop(1,'#ffffff00');fill(g);return c})())}),glossy=new T.MeshPhysicalMaterial({color:0x0b3a2d,roughness:.10,clearcoat:1,clearcoatRoughness:.04});
  const veins=sheet(256,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1f9a70');g.addColorStop(.5,'#0f7a58');g.addColorStop(1,'#0a5b43');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#7fe0b4';x.lineCap='round';x.globalAlpha=.75;x.lineWidth=5;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.globalAlpha=.42;x.lineWidth=2.2;for(let i=0;i<13;i++)for(const s of [-1,1]){const y=h-20-i*38;x.beginPath();x.moveTo(w/2,y);x.quadraticCurveTo(w/2+s*60,y-26,w/2+s*126,y-74);x.stroke()}});
  const tea=L=>{const g=new T.PlaneGeometry(1,1,16,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const s=p.getX(i)*2,t=p.getY(i)+.5,w=.23*L*sin(PI*t**.82)**.85*(1-.12*t);p.setXYZ(i,s*w,L*t,.30*abs(s)*w+.16*L*sin(PI*t*.85)-.10*L*t*t)}g.computeVertexNormals();return put(g,new T.MeshPhysicalMaterial({map:veins,side:T.DoubleSide,roughness:.46,clearcoat:.22,clearcoatRoughness:.4}))};
  const glowLine=(points,color,r,power,parent)=>{const c=new T.CatmullRomCurve3(points),n=points.length*8;put(new T.TubeGeometry(c,n,r,10),lit(color,power),0,0,0,parent);put(new T.TubeGeometry(c,n,r*3.6,10),air(color,.10*power),0,0,0,parent)};
  // The soft light round a bright ring: strongest on the ring itself, gone at the edge of the picture.
  const shine=(rgb,power,ring,wide)=>new T.MeshBasicMaterial({map:sheet(256,256,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);for(let i=0;i<=24;i++){const r=i/24,a=power*Math.exp(-(((r-ring)/(.20*wide))**2))*S(1,.86,r);g.addColorStop(r,`rgba(${rgb},${a.toFixed(3)})`)}x.fillStyle=g;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide});
  const make=[
   g=>{ // light: green lines and a gold ring
    const lines=group(g);for(let i=0;i<7;i++)glowLine(Array.from({length:9},(_,k)=>v3((k-4)*.052,.10+i*.072+.030*sin(k*.95+i*.8),WALL+.030)),0x3fe39a,.0021,1.0,lines);
    const ring=group(g);ring.position.set(0,.33,WALL+.10);put(new T.TorusGeometry(.115,.0055,14,96),lit(0xffc95e,1.35),0,0,0,ring);put(new T.PlaneGeometry(.46,.46),shine('255,176,72',.5,.115/.23,.62),0,0,-.002,ring);return [lines,ring]},
   g=>{ // dew on glass
    const list=[];let n=0;for(let tries=0;tries<900&&list.length<58;tries++){const r=.007+.034*random()**2.2,y=.07+.50*random(),half=.215-r;const x=half*(random()*2-1);if(list.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+r+.004))continue;list.push([x,y,r])}
    const two=[group(g),group(g)];for(const [x,y,r] of list){const m=put(ball3(r,26),dew,x,y,WALL+(y<BEND?BEND-sqrt(max(0,BEND*BEND-(BEND-y)**2)):0)+.30*r,two[n++%2]);m.scale.z=.62}return two},
   g=>[[.42,-.72,0,.05],[.44,.62,-.02,.03],[.36,.02,.03,.0]].map(([L,lean,x,z],i)=>{const h=group(g),m=tea(L);h.add(m);h.position.set(x,.05,WALL+.15+z);h.rotation.set(-.05,i===1?-.35:i?.1:.35,lean);return h}),
   g=>{ // the cap, very near
    const foot=group(g);put(rbox(.26,.075,.15,.016,6),new T.MeshPhysicalMaterial({color:0x13705a,roughness:.06,clearcoat:1,transparent:true,opacity:.86}),0,.038,WALL+.24,foot);
    const cap=group(g);cap.position.set(0,.076,WALL+.24);put(new T.CylinderGeometry(.092,.092,.034,72),gold,0,.017,0,cap);put(new T.CylinderGeometry(.0905,.0905,.215,72),black,0,.142,0,cap);put(new T.CylinderGeometry(.0925,.0925,.012,72),gold,0,.254,0,cap);put(new T.CylinderGeometry(.086,.086,.004,72),black,0,.2605,0,cap);return [foot,cap]},
   g=>{const foot=group(g);put(new T.CylinderGeometry(.150,.156,.030,72),glossy,0,.015,WALL+.25,foot);put(new T.TorusGeometry(.152,.0024,10,96),gold,0,.030,WALL+.25,foot).rotation.x=PI/2;const b=bottle(),h=group(g);b.scale.setScalar(1.95);h.add(b);h.position.set(0,.031,WALL+.25);h.userData.bottle=b;return [foot,h]},
   g=>{const foot=group(g);put(new T.CylinderGeometry(.185,.19,.020,72),glossy,0,.010,WALL+.26,foot);put(new T.CylinderGeometry(.115,.12,.045,72),glossy,0,.042,WALL+.26,foot);const moon=group(g);moon.position.set(0,.30,WALL+.035);put(new T.CircleGeometry(.155,72),new T.MeshBasicMaterial({map:sheet(256,256,(x,w)=>{const q=x.createRadialGradient(w/2,w/2,6,w/2,w/2,w/2);q.addColorStop(0,'#9fe3c1');q.addColorStop(.55,'#3f9f7c');q.addColorStop(1,'#1a6a50');x.fillStyle=q;x.fillRect(0,0,w,w)}),toneMapped:false}),0,0,0,moon);put(new T.RingGeometry(.152,.160,72),lit(0xffd98a,1.1),0,0,.002,moon);put(new T.PlaneGeometry(.56,.56),shine('111,224,176',.34,.156/.28,.9),0,0,-.006,moon);const b=bottle(),h=group(g);b.scale.setScalar(1.38);h.add(b);h.position.set(0,.065,WALL+.26);return [foot,moon,h]}];
  const sets=[0,1,2,3,4,5].map(n=>{
   const g=group(wheel);g.rotation.y=n*SIX;const wall=put(cove,new T.MeshStandardMaterial({map:paper6(...grounds[n]),roughness:.78,side:T.DoubleSide}),0,0,0,g);wall.castShadow=false;
   const thing=group(g),parts=make[n](thing),hinge=group(g);hinge.position.set(0,.012,WALL+.022);const page=plate3(.250,.444,sketch(n),{r:.006,rim:.004,thick:.003,face:false,edge:0xf3efe4});page.position.set(0,.262,0);hinge.add(page);{const rear=page.userData.screen.clone();rear.rotation.set(0,PI,PI);rear.position.z*=-1;page.add(rear)}page.userData.body.castShadow=true;
   const ok=badge('check','#1f9b6f',.105);ok.position.set(.165,.515,WALL+.05);facing.splice(facing.indexOf(ok),1);g.add(ok);return {g,parts,hinge,ok,thing}});
  self.show=[wheel];
  const wrong=badge('cross','#d83a2b',.165);scene.add(wrong);

  /* A cinema camera films the set in front. The screen on top of it shows the finished picture. */
  const cine=group(scene);{const g=group(cine),k=iron;put(rbox(.135,.155,.27,.016),k,0,0,0,g);put(rbox(.10,.12,.10,.010),metal(0x23282d),0,-.005,.17,g);const l=put(new T.CylinderGeometry(.048,.055,.15,48),k,0,.005,-.205,g);l.rotation.x=PI/2;for(const z of [-.17,-.22,-.26]){const r=put(new T.CylinderGeometry(.057,.057,.012,48),metal(0x2f353b,{roughness:.6}),0,.005,z,g);r.rotation.x=PI/2}put(rbox(.19,.13,.05,.010),black,0,.005,-.295,g);
   put(rbox(.024,.024,.20,.008),k,0,.125,-.01,g);for(const z of [-.09,.07])put(rbox(.020,.05,.020,.005),k,0,.095,z,g);put(ball3(.0075,14),lit(0xff4433,1.7),.045,.052,.137,g);for(const y of [-.03,.0,.03])put(rbox(.03,.012,.004,.002),metal(0x59626a),-.03,y,.222,g);
   for(let i=0;i<3;i++){const a=i/3*2*PI+PI/2;link(v3(0,-.10,0),v3(.30*cos(a),-1.03,.30*sin(a)),.011,k,cine)}put(new T.CylinderGeometry(.05,.06,.05,32),k,0,-.10,0,cine);link(v3(0,.13,.0),v3(.0,.20,.02),.007,k,cine)}
  const sketches=[0,1,2,3,4,5].map(i=>sketch(i).image),film6=[0,1,2,3,4,5,6].map(i=>shot(i,484));
  // The wrong take: the bottle has melted.
  const bad=(()=>{const src=shot(4),c=new OffscreenCanvas(484,860),x=c.getContext('2d');x.fillStyle='#03110d';x.fillRect(0,0,484,860);for(let y=0;y<860;y+=2){const k=S(200,640,y)*(1-S(660,760,y));x.drawImage(src,0,y,484,2,46*k*sin(y*.021),y,484*(1+.14*k*sin(y*.05)),2)}return c})();
  const viewer=plate3(.196,.348,sheet(484,860,(x,w,h,k=0,done=0,wrongTake=true)=>{x.drawImage(sketches[k||0],0,0,w,h);if(done>0){x.globalAlpha=done;x.drawImage(k===4&&wrongTake?bad:film6[k],0,0,w,h);x.globalAlpha=1}x.fillStyle='#ff4a3a';x.beginPath();x.arc(w-34,34,11,0,2*PI);x.fill()}),{thick:.020,r:.010,edge:0x0d1114,rim:.008});viewer.userData.nod=.5;viewer.traverse(o=>{o.castShadow=false});cine.add(viewer);viewer.position.set(0,.385,.03);
  /* The check list of the project. The first line fails for the wrong take. */
  await useInter();
  const list=fails=>{const W=858,H=680,k=1000/W,c=new OffscreenCanvas(1000,round(H*k)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(k,k);x.translate(-292,-18);x.drawImage(check,292,18,W,H,292,18,W,H);
   x.fillStyle='#fff';x.fillRect(306,30,300,38);x.fillStyle='#17191b';x.font='700 22px Inter,sans-serif';x.letterSpacing='-.5px';x.fillText('Kiểm định · SH-05 · take '+(fails?1:2),313,56.5);x.letterSpacing='0px';
   if(fails){const button=(l,w,text,ground,line,ink)=>{x.fillStyle='#fff';x.fillRect(l-2,249,w+4,37);x.fillStyle=ground;x.strokeStyle=line;x.lineWidth=line==='#c9cdd0'?1:1.6;x.beginPath();x.roundRect(l,251,w,32,4.5);x.fill();x.stroke();x.fillStyle=ink;x.font='700 14px Inter,sans-serif';x.textAlign='center';x.fillText(text,l+w/2,272);x.textAlign='left'};button(328.5,51,'Đạt','#fff','#c9cdd0','#33383c');button(386.5,94,'Không đạt','#fdd9d3','#c8301f','#8f1d10');x.strokeStyle='#c8301f';x.lineWidth=2;x.beginPath();x.roundRect(313.5,200,813,98,8);x.stroke();x.fillStyle='#fff';x.fillRect(330,194,148,13);x.fillStyle='#17191b';x.font='700 14px Inter,sans-serif';x.fillText('Sản phẩm đúng mẫu',334,205)}
   return texture(c)};
  const lists=[list(true),list(false)],report=group(scene),slate=tablet(lists[0],.44,.44*.7925+.007,{face:false});report.add(slate);link(v3(0,-.16,-.02),v3(0,-1.10,-.02),.009,iron,report);put(new T.CylinderGeometry(.15,.16,.02,48),iron,0,-1.095,-.02,report);

  /* The finished film on an upright screen: six scenes lie down on one line and play. passed: the visitor has let the
     wrong take through, so that it is in the film. */
  let passed=false;const inFilm=n=>n===4&&passed?bad:film6[n];
  const playing=(x,w,h,join=0,k=0)=>{x.fillStyle='#050a09';x.fillRect(0,0,w,h);const n=min(6,floor(k)),f=S(.80,1,k-n);
   const fill=(im,l,t,W,H,a=1,z=1)=>{x.save();x.beginPath();x.roundRect(l,t,W,H,W>500?0:10);x.clip();x.globalAlpha=a;const s=max(W/im.width,H/im.height)*z;x.drawImage(im,l+(W-im.width*s)/2,t+(H-im.height*s)/2,im.width*s,im.height*s);x.restore();x.globalAlpha=1};
   const seen=S(.30,.80,join);if(seen>0){fill(inFilm(n),0,0,w,h,seen,1+.06*(k-n));if(f>0&&n<6)fill(inFilm(n+1),0,0,w,h,f)}
   const g=x.createLinearGradient(0,h-300,0,h);g.addColorStop(0,'#04100c00');g.addColorStop(1,'#04100ce0');if(seen>0){x.globalAlpha=seen;x.fillStyle=g;x.fillRect(0,h-300,w,300);x.globalAlpha=1}
   for(let i=0;i<6;i++){const u=Q(i*.07,.62+i*.07,join),c=i%2,r=floor(i/2),W0=(w-90)/2,H0=(h-120)/3,L=mix(30+c*(W0+30),34+i*110,u),Y=mix(30+r*(H0+30),h-172,u),W=mix(W0,102,u),H=mix(H0,136,u);fill(inFilm(i),L,Y,W,H);if(u<.6){x.globalAlpha=1-u/.6;x.fillStyle='#1f9b6f';x.beginPath();x.arc(L+W-40,Y+H-40,27,0,2*PI);x.fill();icon(x,'check',L+W-40,Y+H-40,36,'#fff');x.globalAlpha=1}}
   if(join>=1){const p=34+min(6,k)*110-4;pill(x,34,h-24,652,6,'#ffffff44');pill(x,34,h-24,max(1,p-34),6,'#fff');pill(x,p,h-180,5,152,'#ffd98a')}};
  const display=group(scene),glassOf=plate3(.76,1.352,sheet(720,1280,playing),{thick:.034,r:.014,edge:0x0d1114,rim:.013,face:false});glassOf.position.y=1.20;display.add(glassOf);put(rbox(.09,.62,.05,.01),iron,0,.31,-.035,display);put(rbox(.66,.022,.42,.008),iron,0,.011,-.02,display);
  const done=badge('check','#1f9b6f',.2);scene.add(done);const o1=new T.Object3D(),q1=new T.Quaternion(),flat=new T.Euler();

  self.anchors={product:p=>real.localToWorld(p.set(0,.12,0)),shot:p=>photos[1].getWorldPosition(p),tray0:p=>trays[0].getWorldPosition(p),tray1:p=>trays[1].getWorldPosition(p),tray2:p=>trays[2].getWorldPosition(p),monitor:p=>viewer.getWorldPosition(p),sketch:p=>sets[2].hinge.getWorldPosition(p),bad:p=>sets[4].g.localToWorld(p.set(0,.30,WALL+.22)),list:p=>slate.localToWorld(p.set(-.16,.06,.01)),reel:p=>display.localToWorld(p.set(.10,.62,.03))};
  if(orbit)self.act=key=>{
   passed=key==='pass';if(key===null)return;
   return passed?{from:D+2.3,to:D+3.94,run:4.6,bare:true,say:['Cho qua: chai méo lên phim và khách thấy ngay. Luật tự động không nhìn ra hình sai, phải có người duyệt từng cảnh.','Let through: the melted bottle is in the film and the client sees it. Automatic rules cannot see a wrong picture, so a person approves every take.']}
    :{from:C+1.7,to:C+4.4,run:3.8,bare:true,say:['Trả lại: sửa chỉ dẫn rồi quay lại đúng cảnh này. Take 2 giống sản phẩm thật nên được ghép vào phim.','Sent back: the instruction is mended and only this scene is shot again. Take 2 looks like the product, so it goes into the film.']};
  };
  // She holds the phone upright and bends it down to the bottle; a finger of the left hand is over the button.
  const aims=client.read('R',1,{at:[.0,1.25,.40],look:.215,up:1,lean:.03,grip:'side'}),takes=t=>{const p=max(0,...SNAPS.map(q=>hump(q-.16,q-.02,q+.05,q+.22,t)));return {hands:{R:aims,L:client.tap('L',onGlass(aims,.006,-.0455,.0012+.012*(1-p)),[-.34,.02,.90],[-.80,.54,.14])},nod:.30,bow:.05}};
  const waits=()=>{client.root.position.set(.03,0,-.95);client.root.rotation.y=-.03};
  waits();client.pose(takes(K));self.held=onto(own,{side:-.15,over:.52,dx:-.012,dy:.034,lens:36,frame:{wide:{cx:.70,cy:.50,zoom:1},square:{cx:.52,cy:.48,zoom:1.02}}});self.subject=[client.root];let shown=-1;
  // When each set stands in front, and how far the turntable has turned.
  self.inner=[finder,[client.root,editor.root,display,bench,...trays,pencil,cup,loupe,wheel,base,cine,report,done,wrong],2];
  const front=[0,1,2,3,4,5].map(n=>B+1.15+n*.98),turnOf=t=>{let a=0;for(let n=1;n<6;n++)a+=Q(front[n]-.60,front[n]-.02,t);a-=Q(C+.25,C+1.05,t);a+=1.6*S(D-.9,D+.9,t);return a};
  giveWay(...lamps.map(g=>[g,.72]),[display,.55]);
  return (t,i,c)=>{
   aim(c);client.feel({smile:passed?.1:t>D?.9:.5},hump(D+1.6,D+1.8,D+3.0,D+3.2,t));editor.feel({smile:.6},hump(D+3.3,D+3.5,D+4.4,D+4.6,t)*.8);
   const away=dissolve(S(A-.1,A+.6,t)*(1-S(D-.1,D+.6,t))),seen=away<.5,last=t>D-.2&&t<E-.02;
   dim(seen?0:1,c,-1.9,true);
   for(const g of [stand,real])g.visible=seen&&!last||t>E-.05;for(const g of lamps)g.visible=g.userData.on=seen;client.root.visible=seen;editor.root.visible=seen&&last;own.visible=!last;display.visible=display.userData.on=seen&&last;
   for(const g of [bench,...trays,pencil,cup,loupe,wheel,base,cine,report])g.visible=!seen;
   real.rotation.y=.25+t*.55;
   // The client photographs her product.
   if(!last){waits();client.pose(takes(t));
    if(c.soft&&seen&&t<A+.7){const k=Math.round(t*60);if(k!==shown){shown=k;buttons.redraw(t)}
     client.root.visible=false;own.updateWorldMatrix(true,false);const q=own.getWorldQuaternion(new T.Quaternion());own.localToWorld(through.position.set(.018,.058,-.006));through.quaternion.copy(q);{const up=v3(0,1,0).applyQuaternion(q);through.up.copy(up);through.lookAt(.006,1.135,0)}
     renderer.setRenderTarget(finder);renderer.clear();renderer.render(scene,through);renderer.setRenderTarget(null);client.root.visible=seen}}
   else{const g=S(D+.8,D+1.6,t);client.root.position.set(-.30,0,.52);client.root.rotation.y=.42;// One hand at the chin, the other under the elbow: she is looking and thinking.
    client.pose({hands:{R:client.arm('R',g,{at:[-.004,1.392,.112],hold:[.090,.046,.034],along:[.46,.86,-.12],up:[-.80,.46,-.05],pole:[-.62,-1,.30],grip:'hold'}),L:client.arm('L',g,{at:[-.150,1.035,.150],hold:[.085,.0,.020],along:[-1,.02,.02],up:[0,1,.35],pole:[.85,-.9,-.1],grip:'rest'})},nod:passed?.05:.04+.09*max(0,sin((t-D-2.6)*5))*S(D+2.4,D+2.7,t)*(1-S(D+4.0,D+4.4,t)),turn:.12+(passed?.20*sin((self.clock-3.75)*11)*S(3.75,4.0,self.clock):0)});
    editor.root.position.set(.30,0,.95);editor.root.rotation.y=.10;editor.pose({hands:{L:editor.arm('L',g,{at:[.37,1.16+.012*sin(t*2.6),.40],along:[.34,.20,1],up:[.8,.35,-.2],pole:[.9,-1,-.2],grip:'open'})},nod:.03,turn:.30*g})}
   const f=c.soft?0:0;flash.visible=f>.02;flash.material.opacity=.42*f;flash.position.copy(eye).lerp(look,.12);flash.quaternion.copy(camera.quaternion);
   // With the client the pictures rise from the phone. On the table they fall down, and each one goes into the tray of its role.
   photos.forEach((g,n)=>{const role=kinds[n][2];
    if(seen){show(g,0);return}
    const fall=S(A+.05+n*.10,A+.75+n*.10,t),go=Q(A+1.25+n*.46,A+1.95+n*.46,t),leave=Q(B-.55+n*.05,B+.45+n*.05,t),lie=.784+.0045*n;
    const from=[-2.42-.62+n*.31+.02*sin(n*5),lie+.55*(1-fall),.31+.02*cos(n*7)],to=role?[-2.42+trayAt[role][0],.797,-.16]:[-2.42+trayAt[0][0]-.250+n*.250,.797+.003*n,-.16+.012*sin(n*3)];
    g.position.set(mix(from[0],to[0],go),mix(from[1],to[1],go)+.17*sin(PI*go),mix(from[2],to[2],go));flat.set(-PI/2+.5*(1-fall)-.35*sin(PI*go),0,mix(.16*sin(n*4+1),.035*sin(n*9),go)+.9*(1-fall));g.quaternion.setFromEuler(flat);
    if(leave>0){place(o1,(n-2)*.135,.13+.02*sin(n*2),1.02);g.position.lerp(o1.position,leave);g.quaternion.slerp(q1.copy(camera.quaternion),S(0,.5,leave))}
    show(g,fall*mix(1,.46,leave)*(1-S(B+.50+n*.05,B+.85+n*.05,t)))});
   trays.forEach((g,n)=>{const last=kinds.reduce((b,k,j)=>k[2]===n?j:b,0),hit=t-(A+1.85+last*.46);g.userData.badge.scale.setScalar(1+.35*(hit>0?Math.exp(-hit*5)*sin(min(PI,hit*9)):0))});
   // The turntable turns set after set to the front. The sketch folds down and the scene grows out of it.
   wheel.rotation.y=-SIX*turnOf(t);
   sets.forEach(({g,parts,hinge,ok},n)=>{const s=front[n],down=Q(s-.52,s-.04,t);hinge.rotation.x=down*(PI/2-.012);hinge.position.z=mix(WALL+.022,WALL+.040,down);hinge.position.y=mix(.0,.008,down);hinge.visible=true;
    parts.forEach((q,k)=>{let grow=pop(s-.20+k*.12,t,.46);if(n===4&&k===1){grow*=1-S(C+2.75,C+3.05,t);grow+=pop(C+3.2,t,.55)*(t>C+3.2?1:0);q.userData.bottle.userData.bend(t<C+3.1?1:0)}show(q,grow)});
    if(n===0){parts[1].rotation.y=.35*sin(t*1.7);parts[1].position.y=.33+.006*sin(t*2.1)}if(n===4)parts[1].rotation.y=.30*sin((t-s)*1.1);if(n===5)parts[2].rotation.y=.4*sin((t-s)*.9);
    ok.scale.setScalar(1);show(ok,n===4?pop(C+3.95,t,.45):pop(C+.12+n*.07,t,.4))});
   place(wrong,.0,.0,0);{const b=sets[4].g.localToWorld(v3(.165,.515,WALL+.10));wrong.position.copy(b)}show(wrong,!seen?pop(C+1.25,t,.45)*(1-S(C+2.75,C+3.0,t))*(1+.05*sin(t*9)):0);
   if(!seen){const k=clamp(round(turnOf(t)),0,5);cine.position.set(mix(-.325,-.95,Q(C+.1,C+1.1,t)),.985,1.40);cine.rotation.y=-.40;const go=S(front[k]-.08,front[k]+.16,t);viewer.userData.map.redraw(k,go,t<C+3.4);
    const come=Q(C+.55,C+1.45,t);report.position.set(mix(1.7,.50,come),1.10,mix(1.4,.74,come));report.rotation.y=-.16;slate.userData.screen.material.map=t<C+3.5?lists[0]:lists[1]}
   // Joined and played.
   if(last){display.position.set(.60,0,1.80);display.rotation.y=PI+.92;glassOf.userData.map.redraw(clamp((t-D-.75)/1.05),clamp((t-D-1.8)/2.9)*6.4)}
   o1.position.set(.40,1.64,.05);if(last){display.updateMatrixWorld(true);done.position.copy(display.localToWorld(o1.position.clone()))}show(done,last?pop(D+4.3,t,.45)*(1-S(E-.6,E-.15,t)):0);if(passed){wrong.position.copy(done.position);show(wrong,last?pop(3.75,self.clock,.4)*1.15:0)}
  };
 }
};
