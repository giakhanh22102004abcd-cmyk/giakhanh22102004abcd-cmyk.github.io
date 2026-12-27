/* Timesheets from chat: the team writes its overtime into the group chat, the AI splits every message
   into people, days and minutes and puts a card for each into the rack, a name that fits two people is
   held back, HR reads the first message and puts the card where it belongs, then the sheet is exported.
   The message is the one in the project's own tests. The other names in the rack are made up. */
importScripts('/scripts/films/kit.js');
const A=5,B=11.2,C=16.4,D=22,E=27.4,COL=.378,ROW=.318,MID=1.42;
/* Two places: the office where the message is written, and the rack behind the desk. */
const office=path([[0,.50,1.18,.55,4.6,.10,-.70],[2.6,.42,1.24,.62,3.9,.10,-.28],[A+.8,.30,1.24,.6,3.5,.08,.04],[A+2,.30,1.24,.6,3.5,.08,.04]]);
const rackside=path([[A-.2,-.40,1.02,.14,2.05,.10,-.26],[A+1.9,-.36,1.04,.14,1.96,.10,-.10],[A+3.2,.0,1.27,-.04,2.95,.10,.02],[B-.4,.02,1.29,-.05,2.86,.09,.10],
 [B+1.0,.10,1.39,-.08,2.70,.07,.09],[B+3.0,.13,1.34,-.08,2.66,.07,.02],[C-.2,.13,1.28,-.08,2.80,.07,-.08],[C+1.4,.13,1.22,-.02,3.10,.08,-.36],[D-.5,.17,1.24,-.05,2.96,.08,-.29],
 [D+1.6,.10,1.17,.06,3.25,.10,.02],[E-.5,.10,1.17,.06,3.12,.10,.15],[E,.10,1.17,.06,3.12,.10,.16]]);
self.film={
 name:'attend',tone:'honey',steps:[A,B-A,C-B,D-C,E-D],reach:3.0,swing:1.2,exposure:1.05,light:{sun:2.7,sky:1.5,fill:1.15,rim:1.8,warm:0xffefd8,above:0xf6f1e6,below:0x6a5a46},
 camera(t){const there=pass===1?false:pass===2?true:t>A+.3;return (there?rackside:office)(t)},
 async build(scene){
  await useInter();
  const write=(x,text,l,t,size,color,align='left')=>{x.font=`700 ${size}px Inter,sans-serif`;x.textAlign=align;x.textBaseline='alphabetic';x.fillStyle=color;x.fillText(text,l,t);return x.measureText(text).width};
  const picture=await officePlate(),room=await indoors(scene,{picture,floorAt:ROOM.floorAt,power:1.02,wood:['#a98457','#c09a6b','#94724a']}),dim=veil(scene,picture,{tone:.62,y:.2,tint:[1.02,.98,.92]});
  const pages=await Promise.all(['overview','summary'].map(async n=>photoOf('/scripts/films/ui/attend-'+n+'.webp'))),app=texture(crop(pages[0],[0,0,1600,994],1600));
  /* The office: a colleague with his phone, HR at the laptop. */
  const front=group(scene),table=desk(1.5,.76);table.position.set(-.55,0,-.1);front.add(table);const pc=laptop(app);pc.position.set(-.55,.74,-.06);pc.rotation.y=PI;front.add(pc);{const cup=mug(0xe0a33a);cup.position.set(-.05,.74,.12);front.add(cup);const pot=potPlant(.72);pot.position.set(-1.12,.74,-.24);front.add(pot);const c1=chair(0x3d4c59);c1.position.set(-.55,0,-.78);front.add(c1)}
  const hr=await man({shirt:0xf0e9dc,trousers:0x37424e,skin:0xd3a581,hair:0x231813,figure:'woman',style:'bob',cut:'long',shoes:0x6b4c3c,face:{long:.2,cheek:.2}});scene.add(hr.root);
  const staff=await man({shirt:0x3f7d6a,trousers:0x4a4f57,skin:0xc08f68,beard:.4,face:{jaw:-.1,nose:-.2,wide:.2}});scene.add(staff.root);

  /* The message, line by line. mark: the line that a person has to look at. */
  const lines=[['Team Demo: ',0],['15/10',2],['\n'],['Minh Quân',1],[' + ',0],['Đức Quân',1],[' ',0],['OT 2h',3],['\n'],['Quân',1],[' ',0],['OT 1h',3],['\n'],['Lan',1],[' ',0],['OT 30p',3]];
  const inks=['#33424b','#1668b8','#17805a','#c25a10'],glows=['','#cfe5fb','#cdeedd','#ffe0c2'];
  const message=sheet(1200,620,(x,w,h,on=0,mark=0)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#2f7d6b';x.beginPath();x.arc(76,72,38,0,2*PI);x.fill();icon(x,'person',76,72,50,'#fff');pill(x,136,48,200,18,'#54646c',5);pill(x,136,80,110,12,'#a9b4b9',4);
   if(mark>0){x.globalAlpha=mark;pill(x,26,352,w-52,100,'#fff1cf',20);x.strokeStyle='#e08a12';x.lineWidth=7;x.beginPath();x.roundRect(26,352,w-52,100,20);x.stroke();x.globalAlpha=1}
   let a=48,y=206;for(const [text,k] of lines){if(text==='\n'){a=48;y+=112;continue}x.font='700 64px Inter,sans-serif';const q=x.measureText(text).width;if(k&&on>0){x.globalAlpha=clamp(on*4-k+.6);pill(x,a-8,y-58,q+16,78,glows[k],14);x.globalAlpha=1}write(x,text,a,y,64,k&&on>0?inks[k]:inks[0]);a+=q}});
  const bubble=card(1.02,.527,message,{r:.055});scene.add(bubble);
  const small=Array.from({length:7},(_,i)=>{const g=card(.34,.17,sheet(340,170,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=['#2f7d6b','#b8573c','#2f6f8f','#8a6fb0'][i%4];x.beginPath();x.arc(36,40,20,0,2*PI);x.fill();icon(x,'person',36,40,27,'#fff');pill(x,68,32,110,14,'#54646c',4);pill(x,20,84,230+50*sin(i*3),14,'#9aa8ae',4);pill(x,20,116,150+60*sin(i*5),14,'#9aa8ae',4)}),{r:.026,thick:.014});scene.add(g);return g});
  const own=handset(.078,.165,(x,w,h)=>{x.fillStyle='#e9eef0';x.fillRect(0,0,w,h);x.fillStyle='#3c4a52';x.fillRect(0,0,w,110);for(let i=0;i<5;i++){pill(x,i%2?150:36,160+i*170,400,130,i%2?'#cfe9de':'#fff',26);pill(x,i%2?184:70,200+i*170,300,16,'#8d9aa0',6);pill(x,i%2?184:70,236+i*170,190,16,'#8d9aa0',6)}},false);own.scale.setScalar(1/staff.K);staff.hand('R').add(own);own.position.set(0,-.13,.055);

  /* The rack: a pocket for every person, a small lamp on each, and one pocket for cards that have to wait. */
  const back=group(scene),bench=desk(1.7,.60);bench.position.set(-.37,0,.12);back.add(bench);
  const rack=group(back);put(rbox(1.58,1.02,.024,.006),clay(0x33434b,{roughness:.8}),0,MID,-.420,rack);const oakF=timber();for(const s of [-1,1]){put(rbox(1.66,.045,.075,.010),oakF,0,MID+s*.525,-.405,rack);put(rbox(.045,1.095,.075,.010),oakF,s*.808,MID,-.405,rack);put(rbox(.05,1.0,.05,.008),metal(0x23292e),s*.74,.46,-.445,rack);put(rbox(.06,.03,.46,.008),metal(0x23292e),s*.74,.015,-.42,rack)}
  const names=[['An','Bình','Chi','Hà'],['Lan','Nam','Minh Quân','Đức Quân'],['Linh','Phúc','Thảo',null]],pocketAt=(c,r)=>[(c-1.5)*COL,MID+(1-r)*ROW],tin=clay(0xece8de,{roughness:.55}),wait=clay(0xe08a12,{roughness:.5});
  const glow=(rgb,size)=>{const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:sheet(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2);g.addColorStop(0,`rgba(${rgb},.95)`);g.addColorStop(.25,`rgba(${rgb},.45)`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));return m};
  const pockets=names.flatMap((row,r)=>row.map((name,c)=>{const [x,y]=pocketAt(c,r),g=group(rack),hold=name===null;g.position.set(x,y,0);
   const lip=put(rbox(.346,.150,.010,.004),hold?wait:tin,0,-.075,-.376,g);for(const s of [-1,1])put(rbox(.008,.150,.036,.003),hold?wait:tin,s*.169,-.075,-.392,g);put(rbox(.346,.008,.036,.003),hold?wait:tin,0,-.148,-.392,g);
   const tag=put(new T.PlaneGeometry(.336,.140),new T.MeshStandardMaterial({map:sheet(672,280,(q,w,h)=>{if(hold){q.fillStyle='#fff';q.fillRect(w/2-46,h/2-52,30,104);q.fillRect(w/2+16,h/2-52,30,104);return}write(q,name,34,h/2+30,84,'#26343c');pill(q,34,h-44,w-68,5,'#cfcabd',2)}),transparent:true,roughness:.6}),0,-.075,-.3702,g);tag.castShadow=false;
   if(!hold){const old=put(rbox(.30,.17,.0025,.001),clay([0xf4ecd8,0xefe3c8,0xf6f0e2][(r*4+c)%3],{roughness:.9}),.004*sin(c*3+r),-.045+.010*sin(r*5+c*2),-.402,g);old.rotation.z=.012*sin(r*7+c*3)}
   const bulb=put(ball3(.0125,18),new T.MeshStandardMaterial({color:0x7d8a8f,roughness:.3}),.146,-.024,-.370,g),halo2=glow(hold?'255,170,40':'70,240,160',.085);halo2.position.set(.146,-.024,-.360);g.add(halo2);const amber2=glow('255,170,40',.10);amber2.position.set(.146,-.024,-.359);g.add(amber2);
   const frame=put(rbox(.366,.172,.006,.004),lit(0xffa21f,1.15,{transparent:true}),0,-.075,-.3815,g);frame.castShadow=false;return {g,bulb,halo2,amber2,frame,name}}));
  const pocket=n=>pockets.find(p=>p.name===n),holder=pockets.at(-1);
  /* One card for each person in the message. state 1: the name is not clear. */
  const cards=[['Minh Quân','120′'],['Đức Quân','120′'],['Lan','30′'],['Quân','60′']].map(([who,min2],i)=>{const g=plate3(.312,.178,sheet(624,356,(x,w,h,state=0)=>{const amber=state===1;x.fillStyle=amber?'#fff4da':'#ffffff';x.fillRect(0,0,w,h);x.fillStyle=amber?'#e08a12':'#2f8f6c';x.fillRect(0,0,18,h);
    pill(x,44,26,236,112,'#cdeedd',20);write(x,'15/10',162,108,76,inks[2],'center');pill(x,304,26,236,112,'#ffe0c2',20);write(x,min2,422,108,76,inks[3],'center');
    x.fillStyle=amber?'#e08a12':'#1668b8';x.beginPath();x.arc(88,256,42,0,2*PI);x.fill();icon(x,'person',88,256,56,'#fff');write(x,state===2?'Đức Quân':who,152,282,78,amber?'#8a4d00':inks[1])}),{thick:.0045,r:.012,rim:.003,face:false,edge:0xf6f2e8});g.userData.screen.material.toneMapped=false;g.userData.body.castShadow=true;back.add(g);return g});let cardState=0;
  /* The message stands on the desk, on a small wooden easel. */
  const easel=group(back);easel.position.set(-.47,.74,.18);const note=plate3(.76,.3927,message,{thick:.012,r:.03,rim:.004,face:false,edge:0xf7f5ef});note.position.set(0,.232,.005);note.rotation.x=-.13;note.userData.body.castShadow=true;easel.add(note);put(rbox(.52,.020,.060,.005),oakF,0,.022,.030,easel);for(const s of [-1,1])link(v3(s*.17,.005,-.13),v3(s*.10,.40,-.030),.008,oakF,easel);
  // A pen pot and a stamp.
  const pots=group(back);{const p=put(new T.CylinderGeometry(.036,.034,.09,40,1,true),clay(0x2f6f5c,{roughness:.4,side:T.DoubleSide}),.30,.785,.28,pots);for(const [c,a,b] of [[0xd9a52e,.2,.1],[0x2f4f7f,-.25,.05],[0xc4543a,.05,-.22]]){const q=put(new T.CylinderGeometry(.004,.004,.15,10),clay(c),.30+.012*sin(a*9),.83,.28,pots);q.rotation.set(b,0,a)}const st=put(new T.CylinderGeometry(.020,.026,.02,32),clay(0x7a2f2a),.16,.75,.30,pots);put(ball3(.017,20),oakF,.16,.79,.30,pots);put(new T.CylinderGeometry(.007,.010,.03,16),oakF,.16,.768,.30,pots)}
  const tie=[pocket('Minh Quân'),pocket('Đức Quân')],amber=lit(0xffa21f,1.15),HOVER=v3(.378,1.735,.02);
  const arrows=tie.map((p,i)=>{const g=group(back),x=p.g.position.x,end=v3(x,MID+.118,-.345),from=v3(mix(HOVER.x,x,.72),HOVER.y-.10,-.04);const dir=v3(0,-1,0);tubeOf([from,v3(x,end.y+.075,-.27),end.clone().add(v3(0,.030,.004))],.0065,amber,g);const h=put(new T.ConeGeometry(.018,.042,24),amber,end.x,end.y,end.z,g);h.quaternion.setFromUnitVectors(v3(0,1,0),dir);g.traverse(o=>{o.castShadow=o.receiveShadow=false});return g});
  const ask=badge('warn','#e08a12',.13),ok=badge('check','#2f8f6c',.13);scene.add(ask,ok);
  /* The export: a laptop with the real app, and the workbook with its five sheets. */
  const pc2=laptop(app,{w:.40});pc2.position.set(.14,.74,.16);pc2.rotation.y=-.12;back.add(pc2);
  const grid=n=>sheet(900,600,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#1f7a4d';x.fillRect(0,0,w,64);for(let i=0;i<8;i++)pill(x,24+i*110,24,60+20*sin(i+n),16,'#d9f0e3',4);for(let r=0;r<9;r++){x.fillStyle=r%2?'#f2f7f4':'#fff';x.fillRect(0,64+r*54,w,54);for(let i=0;i<8;i++)pill(x,24+i*110,84+r*54,(i?34:80)+16*sin(i*3+r*5+n),14,i===7?'#c25a10':'#83939a',4)}x.fillStyle='#d6dfda';for(let i=0;i<8;i++)x.fillRect(i*112,64,1.6,486);x.fillStyle='#e4ece8';x.fillRect(0,550,w,50);for(let i=0;i<5;i++)pill(x,20+i*150,560,136,40,i===n?'#fff':'#c9d6cf',6)});
  const book=Array.from({length:5},(_,i)=>{const g=plate3(1.05,.70,grid(i),{r:.02,thick:.010,rim:.004,face:false,edge:0xf4f7f5});g.userData.screen.material.toneMapped=false;g.userData.body.castShadow=true;scene.add(g);return g});
  const summary=tablet(texture(crop(pages[1],[0,0,1350,513],1350)),1.3,.51,{rim:.018});scene.add(summary);
  const drops=pockets.filter(p=>p.name).map((p,i)=>{const m=put(rbox(.030,.018,.003,.002),lit(0xffffff,1),0,0,0,back);m.castShadow=false;return {m,p,i}});
  self.show=[rack,...cards,...arrows,ask];
  self.anchors={chat:p=>bubble.getWorldPosition(p),words:p=>note.localToWorld(p.set(.05,-.04,.02)),card:p=>cards[3].getWorldPosition(p),hold:p=>holder.g.localToWorld(p.set(.05,-.02,-.38)),reader:p=>p.copy(hr.root.position).setY(1.42),book:p=>book[4].localToWorld(p.set(.40,.25,.01))};

  const tone=new T.Color(),tmp=new T.Object3D(),q0=new T.Quaternion(),q1=new T.Quaternion(),p1=v3(),p2=v3(),rackDir=v3(-.55,-.10,-.80).normalize();
  // From a place in the room to the frame of a standing person.
  const near=(m,p)=>{const a=m.root.rotation.y,d=p.clone().sub(m.root.position);return [cos(a)*d.x-sin(a)*d.z,d.y,sin(a)*d.x+cos(a)*d.z]},aimed=(m,d)=>{const a=m.root.rotation.y;return [cos(a)*d.x-sin(a)*d.z,d.y,sin(a)*d.x+cos(a)*d.z]};
  const inside=(p,lift=0,z=-.386)=>v3(p.g.position.x,p.g.position.y+.004+lift,z);
  const flight=(g,from,to,u,face=.55)=>{ // out of the message, past the viewer, into the pocket
   const up=v3(to.x,to.y+.175,-.33),a=Q(0,.82,u),b=S(.82,1,u),mid=v3(mix(from.x,up.x,.40),max(from.y,up.y)+.02,.50);p1.lerpVectors(from,mid,a);p2.lerpVectors(mid,up,a);g.position.lerpVectors(p1,p2,a).lerp(to,b);q0.setFromEuler(new T.Euler(-.13*(1-a),0,.10*sin(PI*a)));g.quaternion.copy(q0).slerp(q1.copy(camera.quaternion),face*sin(PI*a))};
  const START=[A+2.35,A+3.05,A+3.75,A+4.75],LONG=1.55,rowY=[-.012,-.012,-.150,-.081],rowX=[-.22,.04,-.30,-.29];
  return (t,i,c)=>{
   aim(c);const away=dissolve(S(A-.1,A+.6,t)),first=away<.5;front.visible=staff.root.visible=first;back.visible=!first;dim(first?0:.55,c,-1.6);
   hr.feel({smile:.3+.5*S(C+3.8,C+4.4,t),worry:.35*hump(C+.9,C+1.3,C+2.3,C+2.8,t)});staff.feel({smile:.6});
   // A colleague writes the message, HR works at the laptop.
   staff.root.position.set(.95,0,.62);staff.root.rotation.y=-.35;const tap=.008*sin(t*17);
   staff.pose({hands:{R:{at:[-.09,1.17,.31],pole:[-.6,-1,-.3],point:[.25,.62,.6],roll:-2.0},L:{at:[.055+tap,1.21+abs(tap),.33],pole:[.7,-1,-.2],point:[-.55,.35,.25]}},nod:.36,turn:-.04,bow:.04+.01*sin(t*2)});
   hr.root.visible=first||t>C-.7;
   const gone=v3(.945,0,-.03);
   if(first){const w=.010*sin(t*14);hr.root.position.set(-.55,0,-.70);hr.root.rotation.y=0;hr.pose(sit({nod:.18,turn:.10*sin(t*.7),hands:{L:{at:[.10,.80+w,.50],pole:[.7,-.6,-.4]},R:{at:[-.10,.80-w,.50],pole:[-.7,-.6,-.4]}}}))}
   else{ // She walks up to the rack, reads the message, then moves the card herself.
    const g=clamp((t-(C-.7))/1.7),e=g*g*(3-2*g),far=1.15,walk=hr.walk(far*e,1-S(.80,1,g)),turn=S(.72,1,g);hr.root.position.copy(gone).add(v3(far*(1-e),0,.22*(1-e)));hr.root.rotation.y=mix(-PI/2-.18,-1.90,turn);
    const read=hump(C+.8,C+1.2,C+2.2,C+2.6,t),reach=S(C+2.3,C+2.85,t)*(1-S(C+4.15,C+4.8,t)),hand=v3();
    const p=[inside(holder,.078).add(v3(.150,.0,.004)),inside(holder,.078).add(v3(.150,.10,.12)),inside(pocket('Đức Quân')).add(v3(.150,.21,.10)),inside(pocket('Đức Quân')).add(v3(.150,.0,.004))],s=[C+2.85,C+3.25,C+3.70,C+4.05];
    if(t<s[1])hand.lerpVectors(p[0],p[1],S(s[0],s[1],t));else if(t<s[2])hand.lerpVectors(p[1],p[2],S(s[1],s[2],t));else hand.lerpVectors(p[2],p[3],S(s[2],s[3],t));hr.carry=hand;
    if(reach>0){const at=near(hr,hand.clone().addScaledVector(rackDir,-.135)),rest=[-.25,.88,.10],low=S(D+.2,D+1,t);walk.hands={R:{at:rest.map((q,k)=>mix(q,at[k],reach)),pole:[-.75,-.65,-.25],point:aimed(hr,rackDir).map((q,k)=>mix([.05,-1,.15][k],q,reach)),roll:mix(-.35,-1.2,reach),grip:mix(.36,.62,S(C+2.7,C+2.9,t)*(1-S(C+4.1,C+4.3,t)))}}}
    walk.turn=.40*read-.20*reach+.34*S(D+.9,D+1.6,t);walk.nod=.20*read+.06*reach+.02;hr.pose(walk)}
   // Messages rise from the phones and gather.
   small.forEach((g,n)=>{const s=.5+n*.42,k=first?pop(s,t,.5):0,u=Q(s+.2,s+2.6,t);tmp.position.set(.95+.02*n,1.25,.95);place(g,-.62+.30*(n%4)+.10*sin(n*3),.52-.22*floor(n/4)+.03*sin(t*1.4+n),.5);g.position.lerpVectors(tmp.position,g.position,u);show(g,k*mix(.3,1,u))});
   tmp.position.set(.95,1.30,.98);place(bubble,-.38,-.06,.62);bubble.position.lerpVectors(tmp.position,bubble.position,Q(2.7,3.8,t));show(bubble,first?pop(2.7,t,.7)*.80:0);bubble.userData.yaw=.10*sin(t*1.1);
   const reading=hump(C+.7,C+1.0,C+3.0,C+3.4,t);message.redraw(S(A+.8,A+2.0,t),reading*(.78+.22*sin(t*7)));
   if(first){for(const g of [ask,ok,summary,...book])g.visible=false;return}
   // The message gives one card for each person. Each card goes into the pocket of its owner.
   const state=t<A+4.9?0:t<C+3.9?1:2;if(state!==cardState){cardState=state;cards[3].userData.map.redraw(state)}
   easel.updateMatrixWorld(true);const second=S(C+3.5,C+4.0,t);
   cards.forEach((g,n)=>{const s=START[n],u=clamp((t-s)/LONG),from=note.localToWorld(v3(rowX[n],rowY[n],.02));show(g,S(0,.16,u)*mix(.55,1,S(0,.45,u)));if(!g.visible)return;
    if(n<3){flight(g,from,inside(pocket(['Minh Quân','Đức Quân','Lan'][n]),n===1?.074*second:0,n===1?-.392:-.386),u);return}
    // The fourth card stops in front of the rack, because two pockets would fit.
    const a=Q(0,1,u),down=Q(B+3.0,B+4.0,t),doubt=hump(B+2.1,B+2.3,B+2.75,B+3.0,t);p1.lerpVectors(from,v3(-.05,1.55,.55),a);p2.lerpVectors(v3(-.05,1.55,.55),HOVER,a);g.position.lerpVectors(p1,p2,a);q1.copy(camera.quaternion);g.quaternion.copy(q1);g.rotateZ(.05*sin(t*1.6)+.09*doubt*sin((t-B)*15));const big=mix(1,1.22,a);
    if(down>0){const to=inside(holder,.078),over=v3(to.x,to.y+.19,-.30),d1=S(0,.72,down),d2=S(.72,1,down);p1.lerpVectors(HOVER,over,d1);p1.z+=.10*sin(PI*d1);g.position.copy(p1.lerp(to,d2));g.quaternion.slerp(q0.identity(),d1)}g.scale.setScalar(max(.001,S(0,.16,u)*mix(.55,big,S(0,.45,u))*mix(1,1/1.22,S(0,.7,down))));
    if(t>C+2.85&&hr.carry){g.position.copy(hr.carry).add(v3(-.150,0,0));g.quaternion.identity();g.rotateX(-.10*hump(C+2.95,C+3.2,C+3.7,C+4.0,t))}if(t>C+4.05)g.position.copy(inside(pocket('Đức Quân')))});
   // Lamps: green when a card is in, amber where the software does not guess.
   const inAt={'Minh Quân':START[0]+LONG,'Đức Quân':START[1]+LONG,'Lan':START[2]+LONG},torn=hump(B+.5,B+.9,B+2.7,B+3.1,t),waiting=S(B+3.9,B+4.2,t)*(1-S(C+3.0,C+3.3,t)),blink=.72+.28*sin(t*6.5);
   pockets.forEach((p,n)=>{const own2=inAt[p.name],on=p.name===null?waiting*blink:own2?S(own2-.12,own2+.12,t):0,sent=p.name?hump(D+.25+n*.05,D+.4+n*.05,D+.9+n*.05,D+1.4+n*.05,t):0,tieOf=tie.includes(p)?torn:0,flare=own2?Math.exp(-max(0,t-own2)*3)*(t>own2?1:0):0,again=p.name==='Đức Quân'&&t>C+4.05?Math.exp(-(t-C-4.05)*2.2):0,k=max(on,sent);
    p.bulb.material.color.setHex(p.name===null?0xffa21f:0x38d996).lerp(tone.setHex(0x7d8a8f),1-k);p.bulb.material.emissive.setHex(p.name===null?0xffa21f:0x2fe08f);p.bulb.material.emissiveIntensity=1.3*k;p.halo2.material.opacity=k*(.55+.45*max(flare,again));p.halo2.scale.setScalar(1+1.2*max(flare,again));p.halo2.visible=k>.01;p.amber2.visible=tieOf>.01;p.amber2.material.opacity=tieOf*blink;p.frame.visible=tieOf>.01||p.name===null&&waiting>.01;p.frame.material.opacity=max(tieOf,p.name===null?waiting*.9:0)*(.55+.45*blink)});
   arrows.forEach((g,n)=>{const k=S(B+.7+n*.25,B+1.15+n*.25,t)*(1-S(B+2.65,B+2.95,t));g.visible=k>.01;g.scale.setScalar(1);g.position.set(0,.03*(1-k),0);g.traverse(o=>{if(o.isMesh){o.material.transparent=true;o.material.opacity=k}})});
   ask.position.set(HOVER.x+.215,HOVER.y+.115,HOVER.z+.04);show(ask,pop(B+.35,t,.45)*(1-S(B+2.85,B+3.05,t))*(1+.06*sin(t*6)));
   {const p=pocket('Đức Quân').g.position;ok.position.set(p.x+.17,p.y+.205,-.30)}show(ok,pop(C+4.15,t,.45)*(1-S(D+.1,D+.5,t)));
   // The export: what is in the rack goes into the laptop, and five sheets come out.
   const load=S(D-.4,D+.4,t);easel.position.y=.74;easel.scale.setScalar(max(.001,1-S(D-.1,D+.5,t)));pc2.visible=load>.01;pc2.scale.setScalar(max(.001,load));pots.visible=t<D+.3;
   drops.forEach(({m,p,i:n})=>{const s=D+.45+n*.055,u=clamp((t-s)/.85);m.visible=u>0&&u<1;if(!m.visible)return;const a=Q(0,1,u);p1.set(p.g.position.x,p.g.position.y+.03,-.35);p2.set(.14,.90,.10);m.position.lerpVectors(p1,p2,a);m.position.z+=.22*sin(PI*a);m.position.y+=.10*sin(PI*a);m.quaternion.copy(camera.quaternion);m.scale.setScalar(1.9-.9*a);m.material.color.setHex(n%2?0xffb070:0x7fe3b6)});
   book.forEach((g,n)=>{const s=D+1.35+(4-n)*.15,k=pop(s,t,.6),u=Q(s,s+.9,t);p1.set(.14,.90,.08);p2.set(-.60+n*.070,1.05+n*.050,.36-n*.095);g.position.lerpVectors(p1,p2,u);g.quaternion.setFromEuler(new T.Euler(-.10,.10,0));show(g,k*mix(.12,.60,u))});
   place(summary,.36,-.235,.72);show(summary,pop(D+2.5,t,.6)*.58);summary.userData.yaw=-.12;
  };
 }
};
