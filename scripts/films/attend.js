/* Timesheets from chat: the team writes its overtime into the group chat, the AI splits every message
   into people, days and minutes, a name that fits two people is held back, HR opens the first message
   and confirms, then the sheet is exported. The message is the one in the project's own tests. */
importScripts('/scripts/films/kit.js');
const A=5,B=10.6,C=15.6,D=20.6,E=25.6;
self.film={
 name:'attend',tone:'honey',steps:[A,B-A,C-B,D-C,E-D],reach:3.4,exposure:1.05,light:{sun:2.7,sky:1.55,fill:1.2,rim:1.8,warm:0xffefd8,above:0xf6f1e6,below:0x6a5a46},
 camera(t){
  self.way??=path([
   [0,.50,1.18,.55,4.6,.10,-.70],[2.6,.42,1.24,.62,3.9,.10,-.28],[A-.4,.30,1.26,.6,3.8,.08,.02],
   [A+1.3,0,1.25,.2,4.2,.05,.16],[B-.3,0,1.25,.2,4.1,.09,.62],[C-.3,0,1.25,.2,4.0,.06,1.12],
   [C+1.4,-.10,1.12,-.05,3.7,.13,2.55],[D-.4,-.10,1.12,-.05,3.4,.12,3.05],[D+1.4,.08,1.20,.25,3.9,.10,4.55],[E-.9,.12,1.20,.3,3.9,.10,5.30],[E,.50,1.18,.55,4.6,.10,2*PI-.70]]);
  return way(t);
 },
 async build(scene){
  const picture=await officePlate(),room=await indoors(scene,{picture,floorAt:.727,power:1.02,wood:['#a98457','#c09a6b','#94724a']}),hide=veil(scene,picture,{tone:.17,y:.2,tint:[1.05,.98,.9]});
  const table=desk(1.5,.76);table.position.set(-.55,0,-.1);scene.add(table);
  const pages=await Promise.all(['overview','summary'].map(async n=>photoOf('/scripts/films/ui/attend-'+n+'.webp')));
  const app=texture(crop(pages[0],[0,0,1600,994],1600)),pc=laptop(app);pc.position.set(-.55,.74,-.06);pc.rotation.y=PI;scene.add(pc);const cup=mug(0xe0a33a);cup.position.set(-.05,.74,.12);scene.add(cup);const pot=potPlant(.72);pot.position.set(-1.12,.74,-.24);scene.add(pot);
  const hr=await man({shirt:0xf0e9dc,trousers:0x37424e,skin:0xd3a581,hair:0x231813,figure:'woman',style:'bob',cut:'long',shoes:0x6b4c3c,face:{long:.2,cheek:.2}});scene.add(hr.root);const c1=chair(0x3d4c59);c1.position.set(-.55,0,-.78);scene.add(c1);
  const staff=await man({shirt:0x3f7d6a,trousers:0x4a4f57,skin:0xc08f68,beard:.4,face:{jaw:-.1,nose:-.2,wide:.2}});scene.add(staff.root);

  /* The message, line by line. */
  const lines=[['Team Demo: ',0],['15/10',2],['\n'],['Minh Quân',1],[' + ',0],['Đức Quân',1],[' ',0],['OT 2h',3],['\n'],['Quân',1],[' ',0],['OT 1h',3],['\n'],['Lan',1],[' ',0],['OT 30p',3]];
  const inks=['#33424b','#1668b8','#17805a','#c25a10'],glows=['','#cfe5fb','#cdeedd','#ffe0c2'];
  const message=sheet(1200,620,(x,w,h,on=0,only=16)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#2f7d6b';x.beginPath();x.arc(76,72,38,0,2*PI);x.fill();icon(x,'person',76,72,50,'#fff');pill(x,136,48,200,18,'#54646c',5);pill(x,136,80,110,12,'#a9b4b9',4);
   let a=48,y=206,n=0;for(const [text,k] of lines){if(text==='\n'){a=48;y+=112;continue}x.font='600 62px "DejaVu Sans","Liberation Sans",sans-serif';const q=x.measureText(text).width;if(k&&on>0){x.globalAlpha=clamp(on*4-k+.6);pill(x,a-8,y-58,q+16,78,glows[k],14);x.globalAlpha=1}words(x,text,a,y,62,k&&on>0?inks[k]:inks[0]);a+=q;n++}});
  const bubble=card(1.02,.527,message,{r:.055});scene.add(bubble);
  // More messages of the group, small.
  const small=Array.from({length:7},(_,i)=>{const g=card(.34,.17,sheet(340,170,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=['#2f7d6b','#b8573c','#2f6f8f','#8a6fb0'][i%4];x.beginPath();x.arc(36,40,20,0,2*PI);x.fill();icon(x,'person',36,40,27,'#fff');pill(x,68,32,110,14,'#54646c',4);pill(x,20,84,230+50*sin(i*3),14,'#9aa8ae',4);pill(x,20,116,150+60*sin(i*5),14,'#9aa8ae',4)}),{r:.026,thick:.014});scene.add(g);return g});
  /* The rows that come out of it: person, day, minutes. */
  const rows=[['Minh Quân','15/10','120′'],['Đức Quân','15/10','120′'],['Lan','15/10','30′'],['Quân','15/10','60′']].map(([who,day,min2],i)=>{const last=i===3,g=card(1.46,.225,sheet(1460,225,(x,w,h,state=0)=>{const c=!last||state>1?['#ffffff','#2f8f6c']:state===1?['#fff3d6','#e08a12']:['#ffffff','#2f8f6c'];x.fillStyle=c[0];x.fillRect(0,0,w,h);x.fillStyle=c[1];x.fillRect(0,0,22,h);x.beginPath();x.arc(112,h/2,58,0,2*PI);x.fill();icon(x,'person',112,h/2,78,'#fff');words(x,last&&state>1?'Đức Quân':who,200,h/2+27,76,inks[1]);words(x,day,790,h/2+25,68,inks[2]);words(x,min2,1110,h/2+25,68,inks[3]);if(last&&state===1){pill(x,1290,h/2-52,104,104,'#e08a12',52);x.fillStyle='#fff';x.fillRect(1322,h/2-26,14,52);x.fillRect(1350,h/2-26,14,52)}else{pill(x,1290,h/2-52,104,104,'#2f8f6c',52);icon(x,'check',1342,h/2,70,'#fff')}}),{r:.036});scene.add(g);return g});
  let rowState=-1;
  // Two people of the same name.
  const either=group(scene),amber=lit(0xffa21f,1.1);for(const y of [.055,-.17]){link(v3(-.80,.33,0),v3(-.80,y,0),.0075,amber,either);link(v3(-.80,y,0),v3(-.70,y,0),.0075,amber,either);const h=put(new T.ConeGeometry(.026,.055,20),amber,-.675,y,0,either);h.rotation.z=-PI/2}link(v3(-.80,.33,0),v3(-.72,.33,0),.0075,amber,either);either.traverse(o=>{o.castShadow=o.receiveShadow=false});
  const ask=badge('warn','#e08a12',.24),ok=badge('check','#2f8f6c',.22);scene.add(ask,ok);
  const own=handset(.078,.165,(x,w,h)=>{x.fillStyle='#e9eef0';x.fillRect(0,0,w,h);x.fillStyle='#3c4a52';x.fillRect(0,0,w,110);for(let i=0;i<5;i++){pill(x,i%2?150:36,160+i*170,400,130,i%2?'#cfe9de':'#fff',26);pill(x,i%2?184:70,200+i*170,300,16,'#8d9aa0',6);pill(x,i%2?184:70,236+i*170,190,16,'#8d9aa0',6)}},false);own.scale.setScalar(1/staff.K);staff.hand('R').add(own);own.position.set(0,-.13,.055);
  /* The workbook: five sheets behind each other, the last page is the summary. */
  const grid=n=>sheet(900,600,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#1f7a4d';x.fillRect(0,0,w,64);for(let i=0;i<8;i++)pill(x,24+i*110,24,60+20*sin(i+n),16,'#d9f0e3',4);for(let r=0;r<9;r++){x.fillStyle=r%2?'#f2f7f4':'#fff';x.fillRect(0,64+r*54,w,54);for(let i=0;i<8;i++)pill(x,24+i*110,84+r*54,(i?34:80)+16*sin(i*3+r*5+n),14,i===7?'#c25a10':'#83939a',4)}x.fillStyle='#d6dfda';for(let i=0;i<8;i++)x.fillRect(i*112,64,1.6,486);x.fillStyle='#e4ece8';x.fillRect(0,550,w,50);for(let i=0;i<5;i++)pill(x,20+i*150,560,136,40,i===n?'#fff':'#c9d6cf',6)});
  const book=Array.from({length:5},(_,i)=>{const g=card(1.05,.70,grid(4-i),{r:.03,thick:.016});scene.add(g);return g});
  const summary=tablet(texture(crop(pages[1],[0,0,1350,513],1350)),1.3,.51,{rim:.018});scene.add(summary);
  const q4=new T.Quaternion(),tmp=new T.Object3D();
  return (t,i,c)=>{
   aim(c);staff.feel({smile:.6},hump(2.2,2.4,3.4,3.6,t)*.0);hr.feel({smile:.3+.5*S(C+3.0,C+3.6,t),worry:.6*hump(C+.8,C+1.2,C+2.7,C+3.1,t)});const veiled=dissolve(S(A+.1,A+.9,t)*(1-S(C-.2,C+.6,t)))+S(D+.6,D+1.3,t)*(1-S(E-1.0,E-.4,t))*.55;hide(veiled,c,-.75);const full=veiled>.985;
   for(const o of [table,pc,cup,pot,c1,hr.root])o.visible=!full;staff.root.visible=!full&&(t<A+.9||t>E-.55);
   // A colleague writes the message.
   staff.root.position.set(.95,0,.62);staff.root.rotation.y=-.35;const tap=.008*sin(t*17);
   staff.pose({hands:{R:{at:[-.09,1.17,.31],pole:[-.6,-1,-.3],point:[.25,.62,.6],roll:-2.0},L:{at:[.055+tap,1.21+abs(tap),.33],pole:[.7,-1,-.2],point:[-.55,.35,.25]}},nod:.36,turn:-.04,bow:.04+.01*sin(t*2)});
   // HR works at the laptop; with the open message he takes the mouse hand to the screen.
   const press=S(C+2.5,C+2.8,t)*(1-S(C+3.0,C+3.3,t)),w=.010*sin(t*14)*(t<A?1:.3);hr.root.position.set(-.55,0,-.70);hr.pose(sit({nod:.18,turn:.10*sin(t*.7),hands:{L:{at:[.10,.80+w,.50],pole:[.7,-.6,-.4]},R:{at:[mix(-.10,-.05,press),mix(.80,.98,press)-w,mix(.50,.60,press)],pole:[-.7,-.6,-.4],point:press>.1?[.05,.35,1]:undefined}}}));
   // Messages rise from the phones and gather.
   small.forEach((g,n)=>{const s=.5+n*.42,k=pop(s,t,.5)*(1-S(A+.05,A+.55,t)),u=Q(s+.2,s+2.6,t);tmp.position.set(.95+.02*n,1.25,.95);place(g,-.62+.30*(n%4)+.10*sin(n*3),.52-.22*floor(n/4)+.03*sin(t*1.4+n),.5);g.position.lerpVectors(tmp.position,g.position,u);show(g,k*mix(.3,1,u))});
   const m=pop(2.7,t,.7)*(1-S(B-.35,B+.15,t)),big=Q(A,A+1,t),up=Q(A+2.2,A+3.0,t);tmp.position.set(.95,1.30,.98);place(bubble,mix(-.38,-.02,big)*(1-up)+up*0,mix(-.06,.0,big)+.42*up,.62);bubble.position.lerpVectors(tmp.position,bubble.position,Q(2.7,3.8,t));show(bubble,m*mix(.80,1.12,big)*mix(1,.72,up));bubble.userData.yaw=.10*sin(t*1.1);message.redraw(S(A+.9,A+2.1,t));
   // Rows come out of the message one after the other.
   const held=S(B+.2,B+1.0,t),back=Q(C+3.0,C+3.8,t),state=t<A+4.6?0:t<C+2.9?1:2;if(state!==rowState){rowState=state;rows[3].userData.map.redraw(state)}
   rows.forEach((g,n)=>{const s=A+2.7+n*.42,k=pop(s,t,.5)*(1-S(C-.35,C+.15,t))*(n<3?1:1),u=Q(s,s+.7,t);const last=n===3;place(g,0,mix(.40,.08-n*.225,u)-(last?0:.10*held)+(last?.0:0),.45+(last?.12*held:0));if(last){place(g,0,mix(mix(.40,.08-.675,u),.345,held),.45+.2*held)}show(g,k*mix(.6,.86,u)*(last?mix(1,1.08,held):mix(1,.80,held)));});
   // The held row, and the two people that it could mean.
   const tw=S(B+.8,B+1.6,t)*(1-S(C-.4,C+.1,t));place(either,0,0,.50);either.quaternion.copy(camera.quaternion);either.visible=tw>.01;either.scale.set(1,max(.01,tw),1);place(ask,-.80,.345,.68);show(ask,pop(B+1.0,t,.5)*(1-S(C-.4,C,t))*(1+.06*sin(t*6)));
   // HR opens the first message and confirms.
   const o=pop(C+.9,t,.6)*(1-S(D-.1,D+.4,t));if(o>.01&&t>C){place(bubble,-.56,.30,.55);show(bubble,o*.62);bubble.userData.yaw=.16;message.redraw(1);place(rows[3],.42,.40-.0*back,.62);show(rows[3],o*.62)}
   place(ok,.90,.41,.70);show(ok,.8*pop(C+3.0,t,.45)*(1-S(D-.1,D+.4,t)));
   // The workbook.
   book.forEach((g,n)=>{const k=pop(D+.7+n*.16,t,.6)*(1-S(E-1.0,E-.5,t));place(g,mix(-.10,-.52+n*.12,Q(D+1,D+2.2,t)),.12+n*.045,.10-n*.10);show(g,k*.92);g.userData.yaw=.22+.10*sin(t*.9)});
   place(summary,.52,-.30,.62);show(summary,pop(D+2.2,t,.6)*(1-S(E-1.0,E-.5,t))*.80);summary.userData.yaw=-.14;
  };
 }
};
