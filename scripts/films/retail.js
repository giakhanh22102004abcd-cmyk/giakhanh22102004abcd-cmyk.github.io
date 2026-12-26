/* Sales forecast for an online fashion shop: ten years of orders, a rhythm that comes back every year,
   next year's days, the error against last year's numbers, and stock that arrives in time. Every
   column is a real figure of the project: revenue by month 2013 to 2022, the forecast for 2023, and
   the mean absolute errors of its three test periods. */
importScripts('/scripts/films/kit.js');
const A=5.2,B=10.6,C=15.2,D=20.2,E=26;
self.film={
 name:'retail',tone:'honey',steps:[A,B-A,C-B,D-C,E-D],reach:3.6,exposure:1.05,light:{sun:2.7,sky:1.5,fill:1.2,rim:1.9,warm:0xffefd8,above:0xf6f0e6,below:0x6a5a46},
 camera(t){
  self.way??=path([
   [0,.10,1.02,.10,4.6,.12,-.66],[2.6,.05,1.02,.15,3.8,.13,-.22],[A-.4,.05,1.08,.15,3.9,.12,.04],
   [A+1.5,0,1.15,.0,4.6,.52,.10],[B-.2,0,1.15,.0,4.5,.46,.62],[B+1.4,0,1.15,.15,4.3,.38,.74],[C-.3,0,1.15,.15,4.2,.34,1.18],
   [C+1.4,0,1.20,.0,4.3,.12,1.42],[D-.4,0,1.20,.0,4.2,.10,2.15],[D+1.7,.14,1.14,1.32,4.5,.10,4.90],[E-1.0,.14,1.14,1.32,4.3,.10,5.30],[E,.10,1.02,.10,4.6,.12,2*PI-.66]]);
  return way(t);
 },
 async build(scene){
  const data=await(await fetch('/scripts/films/ui/retail.json')).json(),picture=await shopPlate(),room=await indoors(scene,{picture,floorAt:.727,power:1.02,wood:['#b28a60','#c79d72','#9d7750']}),hide=veil(scene,picture,{tone:.15,y:.2,tint:[1.05,.98,.9]});
  const tones=[0xc4543a,0x2f6f8f,0xe0a33a,0x3f5a4a,0xe8e2d6,0x2b3440,0x9c6f8c,0xd98a5a];
  const table=desk(1.5,.78,.80);table.position.set(-.05,0,0);scene.add(table);
  const plan=await photoOf('/scripts/films/ui/retail-plan.webp'),over=await photoOf('/scripts/films/ui/retail-overview.webp'),chartMap=texture(crop(over,[290,335,1130,430],1200)),planMap=texture(crop(plan,[276,420,1140,370],1200));
  const pc=laptop(texture(crop(over,[0,0,1440,894],1300)));pc.position.set(-.52,.80,-.06);pc.rotation.y=PI+.25;scene.add(pc);
  const rack=rail(tones,{w:1.35,n:14});rack.position.set(1.62,0,-.75);rack.rotation.y=-.35;scene.add(rack);
  const owner=await man({shirt:0x2f5a6a,trousers:0x3b3a42,skin:0xd3a581,hair:0x3a2116,figure:'woman',style:'long',face:{cheek:.6,jaw:-.5},shoes:0xe4e2dc,soles:0xf2f1ec});scene.add(owner.root);
  const box1=parcel(.34,.20,.26);scene.add(box1);const shelf=[];for(let i=0;i<7;i++){const p=parcel(.30+.04*(i%2),.20,.26,[0xc4935a,0xb98449,0xd0a26c][i%3]);p.position.set(-1.55+.02*sin(i*3)+(i>3?.36:0),(i%4)*.202,-.75+.02*cos(i*2));p.rotation.y=.12*sin(i*2.7)+.25;scene.add(p);shelf.push(p)}
  /* Orders: small receipts that leave the table. */
  const slips=Array.from({length:46},(_,i)=>{const m=put(new T.PlaneGeometry(.075,.11),new T.MeshBasicMaterial({map:null,color:0xffffff,side:T.DoubleSide,toneMapped:false}),0,0,0,scene);m.castShadow=false;return m}),slipMap=sheet(120,176,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);pill(x,16,16,60,12,'#33424b',3);for(let i=0;i<5;i++){pill(x,16,46+i*18,50+14*sin(i*3),7,'#9aa8ae',3);pill(x,86,46+i*18,18,7,'#9aa8ae',3)}pill(x,16,146,88,14,'#e0862a',4)});slips.forEach(m=>{m.material.map=slipMap;m.material.needsUpdate=true});

  /* Ten years, twelve months: 120 columns, then the twelve of the forecast. */
  const PX=.215,PZ=.205,U=.0033,land=group(scene),top=new T.BoxGeometry(PX*.72,1,PZ*.70);top.translate(0,.5,0);
  const bars=new T.InstancedMesh(top,new T.MeshStandardMaterial({roughness:.45}),120),M=new T.Matrix4(),q0=new T.Quaternion(),p0=v3(),s0=v3(),tone=new T.Color(),cool=new T.Color('#2f7fb0'),pale=new T.Color('#a9d5e6'),hot=new T.Color('#ffd166'),grey=new T.Color('#7f98a4');bars.castShadow=bars.receiveShadow=true;bars.frustumCulled=false;land.add(bars);
  put(rbox(12*PX+.16,.05,11.4*PZ+.16,.02),clay(0x1c2a33,{roughness:.7}),0,-.028,.10,land);
  const next=Array.from({length:12},(_,k)=>{const m=put(rbox(PX*.74,1,PZ*.74,.012),new T.MeshStandardMaterial({color:0xff8a2b,roughness:.25,transparent:true,opacity:.92,emissive:0x8a3500,emissiveIntensity:.35}),0,0,0,land);return m}),X=k=>(k-5.5)*PX,Z=y=>(y-5)*PZ;
  /* Mean absolute error of the three test periods, in thousands: last year's number, the model. */
  const tests=[[837.704,643.700],[704.202,542.232],[799.740,604.593]],court=group(scene),H=.00135,plain=clay(0x8fa1aa,{roughness:.6}),fresh=clay(0xff8a2b,{roughness:.35});put(rbox(2.5,.05,.62,.02),clay(0x1c2a33,{roughness:.7}),0,-.026,0,court);
  const pairs=tests.map(([a,b],i)=>{const x=(i-1)*.80,m=put(rbox(.24,a*H,.24,.014),plain,x-.15,a*H/2,0,court),n=put(rbox(.24,b*H,.24,.014),fresh,x+.15,b*H/2,0,court),gap=put(rbox(.24,(a-b)*H,.24,.014),new T.MeshStandardMaterial({color:0xffc48a,transparent:true,opacity:.20,roughness:.3}),x+.15,(a+b)*H/2,0,court);gap.castShadow=false;const line=put(rbox(.60,.010,.262,.003),lit(0xffe2c2,1.05),x,a*H,0,court);const arrow=group(court);arrow.position.set(x+.15,0,.14);put(new T.CylinderGeometry(.011,.011,1,12),lit(0x4fe3a2,1.1),0,0,0,arrow);const tip=put(new T.ConeGeometry(.036,.07,20),lit(0x4fe3a2,1.1),0,0,0,arrow);tip.rotation.x=PI;return {m,n,gap,line,arrow,tip,a,b}});court.traverse(o=>{if(o.material?.toneMapped===false)o.castShadow=false});
  const history=tablet(chartMap,1.34,.51,{rim:.016});scene.add(history);const orders=tablet(planMap,1.34,.435,{rim:.016});scene.add(orders);const own=tablet(planMap,.27,.10,{face:false});own.scale.setScalar(1/owner.K);owner.hand('R').add(own);own.position.set(-.05,-.19,.09);own.rotation.z=PI/2;
  const bell=badge('calendar','#d9772a',.18),done=badge('check','#2f8f6c',.20);scene.add(bell,done);
  const late=Array.from({length:4},(_,i)=>{const p=parcel(.34,.22,.28,[0xc4935a,0xd0a26c][i%2]);scene.add(p);return p}),o1=new T.Object3D();
  return (t,i,c)=>{
   aim(c);owner.feel({smile:t>D?.4+.6*S(D+2.2,D+3.0,t):.5});const away=dissolve(S(A-.1,A+.8,t)*(1-S(D-.1,D+.6,t)));hide(away,c,-1.0);const seen=away<.985,last=t>D-.2&&t<E-.02;
   for(const o of [table,pc,rack,owner.root,...shelf])o.visible=seen;box1.visible=seen&&!last;own.visible=last;
   if(!last){ // He packs an order and closes the box.
    const k=.5+.5*sin(t*2.2),u=S(0,.5,t);owner.root.position.set(.22,0,-.62);owner.root.rotation.y=.02;box1.position.set(.22,.80,-.04);owner.pose({hands:{L:{at:[mix(.17,.10,k),1.09+.05*sin(t*4.4),.52],pole:[.9,-.6,-.4],point:[-.3,-.45,.8]},R:{at:[mix(-.17,-.10,k),1.09-.05*sin(t*4.4),.52],pole:[-.9,-.6,-.4],point:[.3,-.45,.8]}},nod:.36,bow:.10,turn:.05*sin(t*1.5)})}
   else{const u=S(D+.7,D+1.5,t),w=S(D+2.4,D+3.1,t);owner.root.position.set(-.05,0,.86);owner.root.rotation.y=-.80;owner.pose({hands:{R:{at:[mix(-.25,-.12,u),mix(.88,1.13,u),mix(.1,.33,u)],pole:[-.6,-1,-.2],point:[.45*u,mix(-1,.42,u),.7],roll:mix(-.35,-2.0,u)},L:{at:[mix(.25,mix(.12,.34,w),u),mix(.88,mix(1.13,1.24,w),u),mix(.1,mix(.36,.36,w),u)],pole:[.9,-.8,-.2],point:[mix(-.4,.75,w),.25,.7]}},nod:mix(.32,.06,w),turn:.35*w,bow:.03})}
   // Orders fly up, one after the other, and rain onto the calendar of ten years.
   slips.forEach((m,n)=>{const s=.4+n*.105,u=clamp((t-s)/2.6);m.visible=t>s&&u<1&&t<A+1.9;if(!m.visible)return;o1.position.set(.22,1.02,-.04);place(m,-.95+1.9*((n*.618)%1),-.18+.62*((n*.37)%1),.35);m.position.lerpVectors(o1.position,m.position,Q(0,.62,u));m.position.y+=.30*sin(PI*u);const drop=Q(A+.5,A+1.6,t);if(drop>0){place(o1,-.9+1.8*((n*.618)%1),-.45,0);m.position.lerp(o1.position,drop)}m.quaternion.copy(camera.quaternion);m.rotateZ(.5*sin(n*2+t));m.rotateY(.6*sin(n+t*1.6));m.scale.setScalar(max(.001,S(0,.15,u)*(1-S(A+1.2,A+1.7,t))))});
   // The years.
   const g=pop(A+.4,t,.8)*(1-S(C-.25,C+.45,t));land.visible=g>.01;
   if(land.visible){place(land,0,mix(-.34,-.44,S(B,B+1.4,t)),0);land.scale.setScalar(max(.01,g)*mix(.80,.72,S(B,B+1.4,t)));land.rotation.y=c.turn+.30*sin((t-A)*.42)-.28;const season=S(A+3.7,A+4.7,t),step=S(B-.1,B+.6,t);
    for(let y=0;y<10;y++)for(let k=0;k<12;k++){const n=y*12+k,v=data.hist[y][k],up=Q(A+1.1+y*.23+k*.03,A+1.8+y*.23+k*.03,t);M.compose(p0.set(X(k),0,Z(y)),q0,s0.set(1,max(.002,v*U*up),1));bars.setMatrixAt(n,M);tone.copy(cool).lerp(pale,clamp((v-45)/225));if(k>=3&&k<=5)tone.lerp(hot,season*.92);else tone.lerp(grey,season*.35);bars.setColorAt(n,tone)}bars.instanceMatrix.needsUpdate=true;bars.instanceColor.needsUpdate=true;
    next.forEach((m,k)=>{const up=Q(B+.5+k*.16,B+1.15+k*.16,t),h=max(.002,data.fut[k]*U*up);m.visible=up>.002;m.position.set(X(k),h/2,Z(10));m.scale.y=h})}
   place(history,.42,.62,.30);history.userData.yaw=-.10;show(history,pop(B+2.5,t,.6)*(1-S(C-.4,C+.1,t))*.86);
   // The error, before and after.
   const e=pop(C+.35,t,.7)*(1-S(D-.35,D+.25,t));court.visible=e>.01;if(court.visible){place(court,0,-.56,0);court.scale.setScalar(max(.01,e)*.98);court.rotation.y=c.turn+.32*sin((t-C)*.6)-.12;
    pairs.forEach((q,n)=>{const s=C+.9+n*.42,a=Q(s,s+.7,t),b=Q(s+.75,s+1.3,t),d=Q(s+1.35,s+2.0,t),h=mix(q.a,q.b,d)*H;q.m.scale.y=max(.002,a);q.m.position.y=q.a*H*a/2;q.n.scale.y=max(.002,b*h/(q.b*H));q.n.position.y=b*h/2;q.line.visible=b>.5;q.gap.visible=d>.05;q.gap.scale.y=max(.002,d);q.gap.position.y=q.a*H-(q.a-q.b)*H*d/2;q.arrow.visible=d>.3;const len=(q.a-q.b)*H*d;q.arrow.position.y=q.a*H-len/2;q.arrow.children[0].scale.y=max(.001,len-.05);q.tip.position.y=-len/2+.035})}
   // The plan, and the parcels that come in before the busy months.
   const v=pop(D+.6,t,.6)*(1-S(E-1.0,E-.5,t));place(orders,.72,.42,.25);show(orders,v*.86);orders.userData.yaw=-.12;place(bell,.13,.63,.32);show(bell,pop(D+1.0,t,.5)*(1-S(E-1.0,E-.5,t))*.9);
   late.forEach((p,n)=>{const s=D+1.8+n*.42,u=clamp((t-s)/.9),k=u<1?u:1;p.visible=last&&t>s&&t<E-.45;p.position.set(.45+(n%2)*.17-.03*(n>>1),0,1.50+(n%2)*.40);p.position.y=mix(2.2,(n>>1)*.222,S(0,.75,k));p.rotation.y=-1.15+.12*sin(n*2.7);p.scale.setScalar(max(.01,S(0,.2,k)*(1-S(E-.9,E-.5,t))))});
   rack.userData.list.forEach((q,n)=>{q.visible=!last||n%3===0||t>D+3.6+n*.05});
   place(done,1.02,.0,.35);show(done,pop(D+4.1,t,.45)*(1-S(E-1.0,E-.5,t)));
  };
 }
};
