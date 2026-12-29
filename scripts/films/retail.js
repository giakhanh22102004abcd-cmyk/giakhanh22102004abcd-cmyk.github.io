/* Sales forecast for an online fashion shop: ten years of orders stand in a warehouse as stacks of boxes, one
   stack for every month, a rhythm that comes back every year, next year in glass boxes, the error against last
   year's numbers, and stock that arrives in time. The height of every stack is a real figure of the project:
   revenue by month 2013 to 2022, the forecast for 2023, and the mean absolute errors of its three test periods. */
importScripts('/scripts/films/kit.js');
const A=5.2,B=11.2,C=15.8,D=21,E=26.8,CUTS=[A,C,D],P=D+2.0; // P: the cut from the plan on her tablet to the shop
/* Four scenes: the shop, the warehouse, the errors on their pallets, the shop again. */
const shopside=path([[0,.10,1.02,.10,4.6,.12,-.66],[2.6,.05,1.02,.15,3.8,.13,-.22],[A+.8,.05,1.06,.15,3.6,.12,.06],[A+2,.05,1.06,.15,3.6,.12,.06],
 [D-.3,.14,1.12,1.32,4.8,.11,4.72],[D+1.7,.14,1.14,1.32,4.5,.10,4.90],[E-1.0,.14,1.14,1.32,4.3,.10,5.30],[E,.10,1.02,.10,4.6,.12,2*PI-.66]]);
const depot=path([[A-.2,-.9,1.0,1.8,6.6,.17,-.66],[A+1.5,-.5,.95,1.0,9.2,.36,-.46],[A+3.4,.36,.75,.30,12.2,.54,-.14],[B-.3,.36,.75,.40,12.2,.52,.10],[B+1.7,.42,.75,1.0,11.9,.44,.18],[C-.6,.42,.80,1.1,11.6,.38,.03],[C+.8,.42,.80,1.1,11.5,.38,.0]]);
const pallets=path([[C-.2,.0,1.02,.0,8.2,.20,-.40],[C+2.2,.0,1.04,.0,7.5,.15,-.12],[D-.4,.0,1.04,.0,7.2,.13,.18],[D+.8,.0,1.04,.0,7.2,.13,.26]]);
const sceneAt=t=>{for(const [i,c] of CUTS.entries()){if(t<c-.1)return [i,0];if(t<c+.6)return [i,S(c-.1,c+.6,t)]}return [3,0]};
/* To try: a month. Its ten years and next year stay, the other months sink, and the view goes to the side of the row. */
let month=null,sunk=Array(12).fill(1),sinks=Array(12).fill(1),stood=null;
const rowView=k=>({at:[(k-5.5)*.70+.1,.92,.38],far:9.2,tilt:.19,turn:-1.16}),between3=(a,b,u)=>({at:a.at.map((v,i)=>mix(v,b.at[i],u)),far:mix(a.far,b.far,u),tilt:mix(a.tilt,b.tilt,u),turn:mix(a.turn,b.turn,u)});
/* The far view of the warehouse, 22 metres of it: racks full of boxes on pallets, lamps under the roof. */
const storePlate=()=>plateOfRoom(async s=>{
 shell(s,0xc4cac9,0x8f9392,0xdfe3e2,{high:9,skirt:0x9aa1a0,wide:46,deep:20});const blue=clay(0x2b4f7a,{roughness:.6}),beam=clay(0xd9722a,{roughness:.6}),tones=[0xc4935a,0xb98449,0xd0a26c,0xa8763f,0xdcb483],load=[],wood=[];
 for(let i=0;i<8;i++)for(const z of [.45,1.45])put(rbox(.10,7.1,.10,.015),blue,-9.8+i*2.8,3.55,z,s);
 for(let i=0;i<7;i++)for(let r=0;r<4;r++){const x=-8.4+i*2.8,y=.10+r*1.75;for(const z of [.45,1.45])if(r)put(rbox(2.7,.12,.06,.01),beam,x,y-.06,z,s);
  for(const q of [-.66,.66]){if(random()<.12)continue;for(let k=0;k<3;k++)wood.push([x+q,y+.02+k*.05,.95,1.15,.028,1.0,0xb08a58]);const high=2+floor(3*random()),t=tones[floor(5*random())];for(let k=0;k<high;k++)for(const u of [-.28,.28])for(const z of [-.24,.24])load.push([x+q+u,y+.15+(k+.5)*.32,.95+z,.545,.312,.46,random()<.8?t:tones[floor(5*random())]])}}
 boxes(load,s,{r:.02,rough:.9});boxes(wood,s,{r:.05,rough:.9});for(let i=0;i<5;i++)for(const z of [4,9])put(rbox(1.7,.10,.30,.03),lit(0xfff4dc,1.7,{userData:{glow:3}}),-8+i*4,8.7,z,s).userData.lamp=true;
},{fov:90,at:[0,2.2,0],from:[0,2.2,11],back:0xc4cac9,sky:1.45,sunny:2.0,light:{bright:.62,walls:[22.9,20,9.2],windows:[[-22.8,3.2,1.5,0,5.2,0,0,0,15,11,11.3,11.5],...[...Array(5)].flatMap((_,i)=>[4,9].map(z=>[-8.85+i*4,8.6,z-.15,1.7,0,0,0,0,.30,46,43,36]))],
 sun:{from:[-22.8,5.2,9.5],power:[7,5.4,3.6],soft:.007},panes:[...Array(4)].map((_,i)=>[-22.8,4.2,8.6,3.2+i*2.6,5.2+i*2.6])}});
self.film={
 name:'retail',cut:P,tone:'honey',steps:[A,B-A,C-B,D-C,E-D],reach:3.6,exposure:1.05,light:{sun:2.7,sky:1.5,fill:1.2,rim:1.9,warm:0xffefd8,above:0xf6f0e6,below:0x6a5a46,cool:0xe6ddd0},
 camera(t){if(month!==null)return {...between3(stood===null?depot(C-.9):rowView(stood),rowView(month),S(0,1.5,self.clock)),lens:35};const [i,x]=sceneAt(t),n=pass===1?i:pass===2?i+1:x>.5?i+1:i;
  // The plan on her tablet, as she sees it herself.
  if(n===3&&t<P&&self.held){const u=(t-D+.1)/(P-D+.1);return {...held,far:mix(.56,.50,u*u*(3-2*u)),turn:held.turn+mix(-.04,.04,u)}}
  return {...[shopside,depot,pallets,shopside][n](t),lens:n===1?35:26}},
 async build(scene){
  await useInter();
  const data=await(await fetch('/scripts/films/ui/retail.json')).json(),picture=await behind('shop',shopPlate),room=await indoors(scene,{picture,floorAt:ROOM.floorAt,power:1,feet:true,ground:0xd6cdc2,wood:['#b28a60','#c79d72','#9d7750']});
  const tones=[0xc4543a,0x2f6f8f,0xe0a33a,0x3f5a4a,0xe8e2d6,0x2b3440,0x9c6f8c,0xd98a5a];
  const front=group(scene);front.add(room.wall,room.ground);room.ground.material.roughness=orbit?.80:.72;const table=desk(1.5,.78,.80);table.position.set(-.05,0,0);scene.add(table);
  const plan=await photoOf('/scripts/films/ui/retail-plan.webp'),over=await photoOf('/scripts/films/ui/retail-overview.webp'),chartMap=texture(crop(over,[290,335,1130,430],1200));
  const pc=laptop(texture(crop(over,[0,0,1440,894],1300)));pc.position.set(-.52,.80,-.06);pc.rotation.y=PI+.25;scene.add(pc);
  const rack=rail(tones,{w:1.35,n:14});rack.position.set(1.62,0,-.75);rack.rotation.y=-.35;scene.add(rack);giveWay([rack,.95]);
  const owner=await man({who:'owner'});scene.add(owner.root);
  const box1=parcel(.34,.20,.26);scene.add(box1);const shelf=[];for(let i=0;i<7;i++){const p=parcel(.30+.04*(i%2),.20,.26,[0xc4935a,0xb98449,0xd0a26c][i%3]);p.position.set(-1.55+.02*sin(i*3)+(i>3?.36:0),(i%4)*.202,-.75+.02*cos(i*2));p.rotation.y=.12*sin(i*2.7)+.25;scene.add(p);shelf.push(p)}
  /* Orders: a printer beside the laptop gives a receipt for each, and the receipts leave in one line, over her head and
     behind it, so that none comes between her and the viewer. */
  const printer=group(scene);printer.position.set(-.145,.80,.07);printer.rotation.y=.10;{
   const shellOf=clay(0x2b3237,{roughness:.5}),lid=clay(0x3a4349,{roughness:.42});put(rbox(.135,.092,.17,.014),shellOf,0,.047,0,printer);put(rbox(.127,.026,.10,.010),lid,0,.104,-.028,printer);
   put(rbox(.090,.004,.007,.0015),clay(0x0c0f11,{roughness:.6}),0,.1185,.030,printer);put(new T.SphereGeometry(.0042,14,10),lit(0x57e39a,1.5),.048,.098,.056,printer)}
  const SLOT=v3(-.142,.935,.10),line=new T.CatmullRomCurve3([SLOT,v3(-.155,1.12,.09),v3(-.32,1.40,-.10),v3(-.68,1.60,-.52),v3(-.84,1.77,-1.02),v3(-.42,1.885,-1.36),v3(.25,1.895,-1.43),v3(.95,1.895,-1.43),v3(1.75,1.93,-1.36),v3(2.75,2.03,-1.20)],false,'centripetal');
  const slips=Array.from({length:22},(_,i)=>{const m=put(new T.PlaneGeometry(.075,.11),new T.MeshBasicMaterial({map:null,color:0xffffff,side:T.DoubleSide,toneMapped:false}),0,0,0,scene);m.castShadow=false;return m}),slipMap=sheet(120,176,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);pill(x,16,16,60,12,'#33424b',3);for(let i=0;i<5;i++){pill(x,16,46+i*18,50+14*sin(i*3),7,'#9aa8ae',3);pill(x,86,46+i*18,18,7,'#9aa8ae',3)}pill(x,16,146,88,14,'#e0862a',4)});slips.forEach(m=>{m.material.map=slipMap;m.material.needsUpdate=true});

  /* The warehouse. Ten years stand one behind the other, twelve months side by side, every stack as high as the
     revenue of its month. */
  /* The hall is a straight one: racks along its four walls, 38 by 38 metres. The picture of the racks was taken from
     11 metres; it is raised a little, so that their feet stand on the floor and not under it. */
  const hall=group(scene),far2=texture(await behind('hall',storePlate));far2.wrapS=T.MirroredRepeatWrapping;const SPAN=22,store=group(hall),racks=new T.MeshBasicMaterial({map:far2,toneMapped:false,color:new T.Color(.90,.89,.87)});
  for(const [x,z,turn,long,from] of [[0,-19,0,44,0],[0,19,PI,44,1],[-19,0,PI/2,44,.5],[19,0,-PI/2,44,.5]]){const g=new T.PlaneGeometry(long,SPAN),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,from+uv.getX(k)*long/SPAN);const m=new T.Mesh(g,racks);m.position.set(x,SPAN*.1+.30,z);m.rotation.y=turn;store.add(m)}
  {const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d');x.fillStyle='#8c8780';x.fillRect(0,0,1024,1024);for(let i=0;i<20000;i++){const v=110+70*random()|0;x.fillStyle=`rgba(${v},${v-5},${v-13},${.05+.12*random()})`;x.fillRect(1024*random(),1024*random(),1+3*random(),1+3*random())}for(let i=0;i<30;i++){x.globalAlpha=.03+.035*random();x.fillStyle=random()<.5?'#6c655c':'#b5aca0';x.beginPath();x.ellipse(1024*random(),1024*random(),60+180*random(),30+90*random(),PI*random(),0,2*PI);x.fill()}x.globalAlpha=1;x.strokeStyle='rgba(58,52,45,.60)';x.lineWidth=3;x.strokeRect(0,0,1024,1024);const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(8,8);const g=new T.Mesh(new T.PlaneGeometry(38,38),new T.MeshStandardMaterial({map,color:0xc0b9ae,roughness:.62}));g.name='slab';g.material.userData.env=true;g.material.envMapIntensity=.26;g.rotation.x=-PI/2;g.receiveShadow=true;hall.add(g)}
  const PX=.70,PZ=.72,U=.0088,X=k=>(k-5.5)*PX,Z=y=>(y-5)*PZ,SIDE=.50;
  // Cardboard: tape down the middle, a label on the side.
  const carton=(top,tone=['#c1976a','#b98d5e','#a87c4e'],tape='#dcc093')=>{const c=new OffscreenCanvas(256,256),x=c.getContext('2d');x.fillStyle=tone[0];x.fillRect(0,0,256,256);for(let i=0;i<160;i++){x.globalAlpha=.05+.10*random();x.fillStyle=random()<.5?tone[1]:tone[2];x.fillRect(0,256*random(),256,1+2*random())}x.globalAlpha=1;x.fillStyle=tape;x.globalAlpha=.85;if(top)x.fillRect(0,106,256,44);else x.fillRect(106,0,44,top?256:78);x.globalAlpha=1;if(!top){x.fillStyle='#f4f1ea';x.fillRect(166,150,64,56);x.fillStyle='#5a6266';for(let i=0;i<4;i++)x.fillRect(174,160+i*11,i%2?30:46,4)}x.strokeStyle='rgba(70,44,20,.55)';x.lineWidth=7;x.strokeRect(0,0,256,256);const m=texture(c);return new T.MeshStandardMaterial({map:m,roughness:.88})};
  const faces=(sides,tops)=>[sides,sides,tops,tops,sides,sides],plain=faces(carton(false),carton(true)),cube=new T.BoxGeometry(SIDE,1,SIDE);
  // All boxes of all stacks: which month, how high it lies, when it is set down.
  const boxes=[];for(let y=0;y<10;y++)for(let k=0;k<12;k++){const H=data.hist[y][k]*U,n=max(1,round(H/.27));for(let i=0;i<n;i++)boxes.push({x:X(k)+.014*sin(boxes.length*7.3),z:Z(y)+.014*cos(boxes.length*5.1),y:H*(i+.5)/n,h:H/n,k,turn:.05*sin(boxes.length*3.7),at:.35+y*.27+k*.035+i*.055})}
  const piles=new T.InstancedMesh(cube,plain,boxes.length),M=new T.Matrix4(),q0=new T.Quaternion(),e0=new T.Euler(),p0=v3(),s0=v3(),tone=new T.Color(),warm=new T.Color('#ffd27a'),usual=new T.Color('#ffffff'),dull=new T.Color('#a7aeb2');piles.castShadow=piles.receiveShadow=true;piles.frustumCulled=false;boxes.forEach((q,i)=>piles.setColorAt(i,usual));hall.add(piles);
  // White paint on the floor: the months in front, the years at the side, and a yellow lane for every year.
  const paintOf=(text,w,h,size)=>{const m=put(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:sheet(round(w*220),round(h*220),(x,a,b)=>{x.font=`700 ${size}px Inter,sans-serif`;x.textAlign='center';x.fillStyle='#f3f4ef';x.fillText(text,a/2,b/2+size*.36)}),transparent:true,opacity:.96,depthWrite:false,toneMapped:false,color:new T.Color(.93,.93,.91)}),0,.012,0,hall);m.rotation.x=-PI/2;m.castShadow=m.receiveShadow=false;return m};
  for(let k=0;k<12;k++)paintOf(String(k+1),.66,.5,92).position.set(X(k),.012,Z(11)+.02);for(let y=0;y<11;y++)paintOf(String(2013+y),1.0,.42,70).position.set(X(0)-.92,.012,Z(y));
  const lane=new T.MeshStandardMaterial({color:0xe6b422,roughness:.7});for(let y=0;y<=11;y++){const m=put(new T.PlaneGeometry(12*PX+.1,.030),lane,0,.008,Z(y)-PZ/2,hall);m.rotation.x=-PI/2;m.castShadow=false}
  const season=put(new T.PlaneGeometry(3*PX,10*PZ),new T.MeshBasicMaterial({color:0xffc24a,transparent:true,opacity:0,depthWrite:false,toneMapped:false}),X(4),.010,Z(4.5),hall);season.rotation.x=-PI/2;season.castShadow=false;
  // Next year: the forecast, in boxes of orange glass.
  const pane=new T.MeshPhysicalMaterial({color:0xff8a2b,roughness:.12,clearcoat:1,transparent:true,opacity:.62,emissive:0xb84a00,emissiveIntensity:.42,depthWrite:false}),edge=new T.LineBasicMaterial({color:0xffc48a,toneMapped:false}),glass2=[];data.fut.forEach((v,k)=>{const H=v*U,n=max(1,round(H/.27));for(let i=0;i<n;i++){const g=group(hall),m=put(new T.BoxGeometry(SIDE,H/n-.012,SIDE),pane,0,0,0,g);m.receiveShadow=false;g.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),edge));g.position.set(X(k),H*(i+.5)/n,Z(10));glass2.push({g,at:.55+k*.17+i*.07,k,y:H*(i+.5)/n})}});

  if(orbit){
   // A sign on every stack of the chosen month: the year and its millions. In odd years August has a sale at half price.
   const signs=Array.from({length:11},(_,y)=>{const g=card(.56,.37,sheet(224,148,(x,w,h)=>{const next=y===10,v=month===null?0:next?data.fut[month]:data.hist[y][month];x.fillStyle=next?'#c2560c':'#ffffff';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle=next?'#ffe9d6':'#5a676d';x.font='600 34px Inter,sans-serif';x.fillText(String(2013+y),w/2,42);x.fillStyle=next?'#ffffff':'#17262c';x.font='700 84px Inter,sans-serif';x.fillText(String(round(v)),w/2,124)}),{r:.035,thick:.014});hall.add(g);return g}),
    sales=Array.from({length:6},()=>{const g=card(.36,.17,sheet(180,85,(x,w,h)=>{x.fillStyle='#b3261e';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.font='700 58px Inter,sans-serif';x.fillText('−50%',w/2,63)}),{r:.03,thick:.012});hall.add(g);return g}),NAMES=['January','February','March','April','May','June','July','August','September','October','November','December'],vi=v=>v.toFixed(1).replace('.',',');
   self.signs=()=>{const c=self.clock;signs.forEach((g,y)=>{const u=month===null?0:pop(.75+y*.075,c,.35),top=(y===10?data.fut:data.hist[y])[month??0]*U;g.position.set(X(month??0),top+.26,Z(y));g.userData.yaw=0;show(g,u)});sales.forEach((g,n)=>{const y=2*n,top=(y===10?data.fut:data.hist[y])[7]*U;g.position.set(X(7)-.02,top+.56,Z(y));show(g,month===7?pop(1.7+n*.08,c,.35):0)})};
   self.act=key=>{
    if(key===null){month=stood=null;sunk.fill(1);sinks.fill(1);self.signs();return}
    const k=+key.slice(2)-1;stood=month;month=k;sunk=[...sinks];sinks=sinks.map((_,n)=>n===k?1:.035);signs.forEach(g=>g.traverse(o=>o.material?.map?.redraw?.()));const f=data.fut[k],last=data.hist[9][k];
    return {from:C-.9,to:C-.35,run:3,bare:true,say:[`Tháng ${k+1}/2023: dự báo ${vi(f)} triệu, năm 2022 đạt ${vi(last)}.${k>2&&k<6?' Năm nào cũng là mùa cao điểm.':k===7?' Tháng 8 năm lẻ có đợt giảm giá 50% nên doanh thu thấp hơn; máy tính cả lịch đó.':''}`,`${NAMES[k]} 2023: ${f.toFixed(1)} million forecast, 2022 had ${last.toFixed(1)}.${k>2&&k<6?' A busy month every single year.':k===7?' In odd years August has a half-price sale and brings in less, and the model takes that calendar into account.':''}`]};
   };
   self.touch=hit=>{if(!hall.visible)return;if(hit.object===piles)return 'm:'+(boxes[hit.instanceId].k+1);for(let o=hit.object;o;o=o.parent){const q=glass2.find(n=>n.g===o);if(q)return 'm:'+(q.k+1)}};
  }

  /* The errors: how many boxes too many or too few, on average, in the three test periods. Behind them stands the
     stack that last year's numbers would give. */
  const tests=[[837.704,643.700],[704.202,542.232],[799.740,604.593]],court=group(scene),H2=.00205,ply=clay(0xb48a5a,{roughness:.85}),orange=faces(carton(false,['#cf9a63','#c08a52','#a87444'],'#ff8a2b'),carton(true,['#cf9a63','#c08a52','#a87444'],'#ff8a2b')),greyed=faces(carton(false,['#a9a7a2','#9b9994','#8a8883'],'#c9c7c1'),carton(true,['#a9a7a2','#9b9994','#8a8883'],'#c9c7c1')),fade=new T.MeshStandardMaterial({color:0xffb070,transparent:true,opacity:.26,roughness:.4,depthWrite:false});
  court.add(store.clone(),hall.getObjectByName('slab').clone());
  const pallet=(x,parent)=>{const g=group(parent);g.position.x=x;for(let i=0;i<5;i++)put(rbox(.66,.022,.105,.004),ply,0,.122,(i-2)*.138,g);for(const q of [-1,0,1])put(rbox(.075,.085,.66,.006),ply,q*.28,.068,0,g);for(let i=0;i<3;i++)put(rbox(.66,.018,.10,.004),ply,0,.012,(i-1)*.27,g);return g};
  const pairs=tests.map(([a,b],i)=>{const g=group(court);g.position.x=(i-1)*1.74;const build=(x,v,mats)=>{pallet(x,g);const H=v*H2,n=round(H/.245),list=[];for(let j=0;j<n;j++){const m=new T.Mesh(cube,mats);m.castShadow=m.receiveShadow=true;m.scale.y=H/n;g.add(m);list.push({m,x,y:.134+H*(j+.5)/n,turn:.05*sin(i*5+j*3.1+x)})}return list};
   const last=build(-.40,a,greyed),ours=build(.40,b,orange),top=.134+a*H2,low=.134+b*H2,gap=put(new T.BoxGeometry(SIDE,(a-b)*H2,SIDE),fade,.40,(top+low)/2,0,g);gap.castShadow=false;gap.add(new T.LineSegments(new T.EdgesGeometry(gap.geometry),new T.LineBasicMaterial({color:0xffc48a,toneMapped:false})));
   const line=put(rbox(1.46,.014,.014,.004),lit(0xffe2c2,1.1),0,top,SIDE/2+.02,g);line.castShadow=false;const arrow=group(g);arrow.position.set(.40,0,SIDE/2+.06);const stem=put(new T.CylinderGeometry(.016,.016,1,14),lit(0x36c98c,1.15),0,0,0,arrow),tip=put(new T.ConeGeometry(.052,.10,24),lit(0x36c98c,1.15),0,0,0,arrow);tip.rotation.x=PI;stem.castShadow=tip.castShadow=false;return {last,ours,gap,line,arrow,stem,tip,top,low}});
  self.show=[piles,...glass2.map(q=>q.g)];self.floor=0;
  self.anchors={stack:p=>p.set(X(8),data.hist[8][8]*U+.02,Z(8)),season:p=>p.set(X(5),data.hist[9][5]*U+.02,Z(9)),next:p=>p.set(X(6)+.1,data.fut[6]*U*.6,Z(10)+SIDE/2),before:p=>{p.set(-.40,pairs[0].top-.10,SIDE/2);pairs[0].line.parent.localToWorld(p)},after:p=>{p.set(.40,pairs[0].low-.10,SIDE/2);pairs[0].line.parent.localToWorld(p)},plan:p=>own.localToWorld(p.set(.030,.012,.01))};
  const history=tablet(chartMap,1.34,.51,{rim:.016});scene.add(history);const own=give(owner,'R',device(texture(crop(plan,[250,207,1190,820],1600)),TABLET),ATEDGE);
  const done=badge('check','#2f8f6c',.20);scene.add(done);
  /* The new stock comes in on a hand truck. The origin of the truck is the axle of its wheels, the parcels stand on
     its toe plate, and the man holds the cross bar at the top. */
  const courier=await man({who:'courier'});scene.add(courier.root);
  const truck=group(scene),BAR=.93;truck.rotation.order='YXZ';{
   const steel=clay(0xb23a2c,{roughness:.42,metalness:.25}),dark=clay(0x1d2024,{roughness:.6}),zinc=clay(0xa9b0b4,{roughness:.35,metalness:.7});
   for(const x of [-1,1]){link(v3(x*.13,-.09,0),v3(x*.13,.80,0),.013,steel,truck);link(v3(x*.13,.80,0),v3(x*.17,BAR,-.055),.013,steel,truck);put(new T.SphereGeometry(.0132,14,10),steel,x*.13,.80,0,truck);put(new T.SphereGeometry(.0132,14,10),steel,x*.17,BAR,-.055,truck);
    const tyre=put(new T.CylinderGeometry(.098,.098,.042,36),dark,x*.205,0,-.045,truck);tyre.rotation.z=PI/2;const hub=put(new T.CylinderGeometry(.052,.052,.046,28),zinc,x*.205,0,-.045,truck);hub.rotation.z=PI/2;link(v3(x*.13,.09,0),v3(x*.17,0,-.045),.009,steel,truck)}
   link(v3(-.17,BAR,-.055),v3(.17,BAR,-.055),.013,steel,truck);for(const x of [-1,1])link(v3(x*.155,BAR,-.055),v3(x*.060,BAR,-.055),.0165,dark,truck);link(v3(-.205,0,-.045),v3(.205,0,-.045),.008,zinc,truck);
   for(const y of [.14,.42,.68])link(v3(-.13,y,0),v3(.13,y,0),.010,steel,truck);put(rbox(.32,.008,.25,.002),zinc,0,-.090,.125,truck);
   for(let i=0;i<4;i++){const b=parcel(.34,.205,.27,[0xc4935a,0xd0a26c][i%2]);b.position.set(.006*(i%2?1:-1),-.086+i*.206,.152);b.rotation.y=.03*sin(i*2.7);truck.add(b)}}
  const o1=new T.Object3D(),bar=v3();
  // How the tablet is held, and the finger that goes from the month with the most sales to the money for the stock.
  const heldAt=owner.read('R',1,{at:[-.02,1.17,.36],hold:ATEDGE,lean:.04,look:.66,grip:'tablet'}),onPlan=t=>{const k=S(D+.35,D+1.0,t)+S(D+1.15,D+1.75,t);return owner.tap('L',onGlass(heldAt,k<1?.0770:mix(.0770,.0260,k-1),k<1?mix(-.03,.006,k):.006,.0012+.010*(1-min(1,k))+.006*sin(PI*clamp(k-1))),[-.34,.02,.90],[-.80,.54,.14])};
  const standing=()=>{owner.root.position.set(-.05,0,.86);owner.root.rotation.y=-.80};
  standing();owner.pose({hands:{R:heldAt,L:onPlan(D+1)},nod:.32,bow:.03});self.held=onto(own,{side:-.02,over:.46,dx:.004,dy:-.010,frame:{wide:{cx:.70,cy:.50,zoom:1},square:{cx:.50,cy:.48,zoom:1.16}}});self.subject=[owner.root];
  return (t,i,c)=>{
   aim(c);owner.feel({smile:t>D?.4+.6*S(D+2.2,D+3.0,t):.5});const [i0,x0]=sceneAt(t),stageNow=i0+(dissolve(x0)>.5?1:0),seen=stageNow===0||stageNow===3,last=stageNow===3&&t<E-.02;
   front.visible=seen;hall.visible=stageNow===1;court.visible=stageNow===2;for(const o of [table,pc,printer,rack,...shelf])o.visible=o.userData.on=seen;box1.visible=seen&&!last;own.visible=last||stageNow===1;
   // The big rooms need a wider light.
   if(!c.soft){const wide=stageNow===1?7.6:stageNow===2?4.6:3.6,k=seen?1:2.6,q=sun.shadow.camera;if(q.right!==wide){Object.assign(q,{left:-wide,right:wide,top:wide,bottom:-wide,far:seen?24:52});q.updateProjectionMatrix()}if(!seen){sun.position.sub(look).multiplyScalar(k).add(look)}}
   owner.root.visible=stageNow!==2;
   if(stageNow===1){ // She stands in the aisle and looks at the stacks.
    if(month===null){owner.root.position.set(X(11)+.92,0,Z(8.7));owner.root.rotation.y=-1.9}else{owner.root.position.set(X(month)+2.3,0,4.28);owner.root.rotation.y=-1.87}
    const slate=owner.read('R',1,{at:[-.02,1.17,.36],hold:ATEDGE,lean:.04,look:.66,grip:'tablet'});owner.pose({hands:{R:slate,L:owner.tap('L',onGlass(slate,.030,-.010+.012*sin(t*3.1),.004+.012*max(0,sin(t*4))),[-.40,.02,.90],[-.55,.75,.15])},nod:mix(.30,-.06,S(A+2.4,A+3.2,t)),turn:.30*sin(t*.8)})}
   else if(!last){ // She packs an order and closes the box.
    const k=.5+.5*sin(t*2.2),u=S(0,.5,t);owner.root.position.set(.22,0,-.53);owner.root.rotation.y=.02;box1.position.set(.22,.80,-.13);const press=(k2,s,d)=>owner.arm(k2,1,{at:[s*mix(.150,.085,k),1.030+.012*d*sin(t*4.4),.40],hold:[.105,.0,.017],along:[-s*.50,-.34,1],up:[-s,.10,.10],pole:[s*.95,-.6,-.3],grip:'flat'});owner.pose({hands:{L:press('L',1,1),R:press('R',-1,-1)},nod:.36,bow:.10,turn:.05*sin(t*1.5)})}
   else{const w=S(P-.25,P+.45,t),shows=owner.arm('L',1,{at:[.36,1.14,.37],along:[.30,.20,1],up:[.8,.35,-.2],pole:[.9,-1,-.2],grip:'open'});standing();owner.pose({hands:{R:heldAt,L:t<P?onPlan(t):between(onPlan(D+1.8),shows,w)},nod:t<P?.32:mix(.32,.06,w),turn:t<P?0:.35*w,bow:.03})}
   // Orders leave the printer one after the other, all along one line.
   slips.forEach((m,n)=>{const out=.25+n*.24,u=(t-out-.34)/3.5;m.visible=stageNow===0&&t>out&&u<1;if(!m.visible)return;
    // First it comes out of the slot, then it goes along the line.
    const p=clamp((t-out)/.34);line.getPointAt(max(0,u)**1.12,m.position);m.quaternion.copy(camera.quaternion);const free=S(0,.10,u);m.rotateZ(free*.20*sin(n*2.4+t*.8));m.rotateY(free*.45*sin(n*1.7+t*1.3));m.scale.set(1,p,1);m.position.y-=.055*(1-p)});
   // The years: box after box is set down, then the busy months light up.
   if(stageNow===1){const glow=S(A+4.1,A+5.0,t)*(1-.55*S(B+.2,B+.9,t)),sinkNow=S(.15,1.15,self.clock),level=k=>month===null?1:mix(sunk[k],sinks[k],sinkNow);self.signs?.();boxes.forEach((q,n)=>{const u=clamp((t-A-q.at)/.42),e=u*u;const f=level(q.k);M.compose(p0.set(q.x,q.y*f+1.5*(1-e),q.z),q0.setFromEuler(e0.set(0,q.turn+.5*(1-e),0)),u>0?s0.set(1,q.h*f,1):s0.setScalar(1e-4));piles.setMatrixAt(n,M);if(month===null)tone.copy(usual).lerp(q.k>=3&&q.k<=5?warm:dull,glow*(q.k>=3&&q.k<=5?1:.75));else tone.copy(usual).lerp(q.k===month?warm:dull,q.k===month?.55:.8);piles.setColorAt(n,tone)});piles.instanceMatrix.needsUpdate=true;piles.instanceColor.needsUpdate=true;season.material.opacity=month===null?.42*glow:.34;season.position.set(month===null?X(4):X(month),.010,month===null?Z(4.5):Z(5));season.scale.set(month===null?1:1/3,month===null?1:1.1,1);
    glass2.forEach(({g,at,k,y})=>{const u=pop(B+at,t,.42),f=level(k);g.visible=u>.01;g.scale.setScalar(max(.001,u));g.scale.y*=f;g.position.y=y*f})}
   place(history,1.62,1.02,1.2);history.userData.yaw=-.10;show(history,stageNow===1&&month===null?pop(B+2.7,t,.6)*1.7:0);
   // The error, before and after.
   if(stageNow===2)pairs.forEach((q,n)=>{const s=C+.35+n*.40,drop=(l,t0)=>l.forEach(({m,x,y,turn},j)=>{const u=clamp((t-t0-j*.07)/.36),e=u*u;m.visible=u>0;m.position.set(x,y+1.2*(1-e),0);m.rotation.y=turn+.4*(1-e)});drop(q.last,s);drop(q.ours,s+.55);const b2=pop(s+1.05,t,.35),d=Q(s+1.55,s+2.25,t);q.gap.visible=b2>.01&&d<.99;q.gap.scale.setScalar(max(.001,min(1,b2)));q.gap.position.y=(q.top+q.low)/2+.55*d;q.gap.scale.multiplyScalar(1-.55*d);q.line.visible=t>s+1.0;q.line.scale.x=max(.01,S(s+1.0,s+1.35,t));const len=(q.top-q.low)*d;q.arrow.visible=d>.05;q.arrow.position.y=q.top-len/2;q.stem.scale.y=max(.001,len-.08);q.tip.position.y=-len/2+.05});
   // The plan, and the parcels that come in before the busy months.
   // He walks in from the back door, stops, and sets the truck upright.
   courier.root.visible=truck.visible=last;
   if(last){const go=clamp((t-P+.7)/2.3),way=1-(1-go)**1.7,far=2.5*way,stop=S(P+1.6,P+2.05,t),axle=mix(.70,.47,stop),tilt=mix(.40,.03,stop),z=4.98-far;
    courier.root.position.set(.62,0,z);courier.root.rotation.y=PI;truck.position.set(.62,.098,z-axle);truck.rotation.set(-tilt,PI,0);
    const step=courier.walk(far,1-S(.86,1,go)),grips=s=>[s*.105,.098+BAR*cos(tilt)+.055*sin(tilt)-.004,axle-BAR*sin(tilt)-.055*cos(tilt)];
    const holds=(k,s)=>courier.arm(k,1,{at:grips(s),hold:[.082,.030,0],along:[-s*.10,-.30,1],up:[-s,.05,0],pole:[s*.75,-.7,-.5],grip:'fist'});
    courier.feel({smile:.35+.4*stop});courier.pose({...step,hands:{L:holds('L',1),R:holds('R',-1)},swing:undefined,bow:mix(.12,.03,stop),nod:mix(.05,.10,stop),turn:.45*S(P+1.7,P+2.3,t)})}
   rack.userData.list.forEach((q,n)=>{q.visible=!last||n%3===0||t>P+1.9+n*.05});
   place(done,.60,-.04,.35);show(done,(last?1:0)*pop(P+1.95,t,.45)*(1-S(E-.70,E-.35,t)));
  };
 }
};
