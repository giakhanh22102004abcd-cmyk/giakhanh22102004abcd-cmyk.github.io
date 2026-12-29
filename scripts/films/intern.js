/* Internship planner: interns come in by half days, the tool counts every half day on a wall calendar, skips
   holidays and stops at the right one, sets up the next twelve weeks as a model on the desk, and HR hires in
   time. Numbers and screens are the sample data of the project: 88 half days, and 7 to 2 interns over twelve
   weeks. */
importScripts('/scripts/films/kit.js');
const A=5.2,B=11,C=15.6,D=21.4,E=26.8,WK=10,P=.157,BY=1.44,BZ=-.42,K=D+2.1; // K: the cut from the messages on the laptop to the handshake
/* Two places: the office where people meet, and the wall calendar behind the planning desk. */
const office=path([[0,.15,1.10,.35,4.9,.10,-.66],[2.8,.20,1.12,.50,4.3,.10,-.22],[A+.8,.10,1.16,.5,3.9,.08,.06],[A+2,.10,1.16,.5,3.9,.08,.06],
 [D-.3,.51,1.16,1.27,4.3,.07,4.72],[K,.42,1.14,1.05,3.5,.06,4.85],[E-1,.42,1.15,1.05,3.4,.06,5.25],[E,.15,1.10,.35,4.9,.10,2*PI-.66]]);
const planning=path([[A-.2,-.20,1.56,-.10,2.60,.05,-.40],[A+1.8,-.08,1.58,-.08,2.98,.06,-.20],[B-.4,.04,1.58,-.08,2.98,.06,.06],[B+1.9,.08,1.58,-.10,2.80,.05,.16],[C-.5,.08,1.54,-.08,2.86,.07,.10],
 [C+1.2,.0,.93,.20,2.36,.50,-.16],[D-.4,.05,.96,.20,2.42,.46,.12],[D+.7,.05,.96,.20,2.46,.45,.16]]);
self.film={
 name:'intern',cut:K,tone:'indigo',steps:[A,B-A,C-B,D-C,E-D],reach:3.0,exposure:1.05,light:{sun:2.7,sky:1.5,fill:1.15,rim:1.8,warm:0xfff0dc,above:0xf2f1ee,below:0x6a5a46,cool:0xdde4e6},
 camera(t){const there=pass===1?false:pass===2?true:t>A+.3&&t<D+.25;
  // The messages on her laptop, as she sees them herself.
  if(!there&&t>D-1&&t<K&&self.held){const u=(t-D+.1)/(K-D+.1);return {...held,far:mix(.60,.48,u*u*(3-2*u)),turn:held.turn+mix(-.05,.04,u)}}
  return (there?planning:office)(t)},
 async build(scene){
  const picture=await behind('office',officePlate),room=await indoors(scene,{picture,floorAt:ROOM.floorAt,power:1,feet:true,ground:0xd2c9bf,wood:['#9c7a55','#b8946a','#866646']}),dim=veil(scene,picture,{tone:.60,y:.2,tint:[.96,.99,1.04]});room.ground.material.roughness=orbit?.80:.72;
  await useInter();
  const write=(x,text,l,t,size,color,align='center')=>{x.font=`700 ${size}px Inter,sans-serif`;x.textAlign=align;x.textBaseline='alphabetic';x.fillStyle=color;x.fillText(text,l,t)};
  const [dash,note,list]=await Promise.all(['dashboard','notifications','interns'].map(n=>photoOf('/scripts/films/ui/intern-'+n+'.webp')));
  const table=desk(1.5,.76);table.position.set(-.75,0,-.1);scene.add(table);const screenMap=texture(crop(list,[0,34,1400,841],1400)),pc=laptop(screenMap);pc.position.set(-.75,.74,-.12);pc.rotation.y=PI;scene.add(pc);const pot=potPlant(.72);pot.position.set(-1.32,.74,-.24);const cup=mug(0x2b4c9b);cup.position.set(-.24,.74,.10);scene.add(pot,cup);
  const hr=await man({who:'hr'});scene.add(hr.root);const c1=chair(0x33425c);c1.position.set(-.75,0,-.78+hr.closer);scene.add(c1);
  const tag=m=>{const g=new T.Group(),c=sheet(200,280,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#22409a';x.fillRect(0,0,w,64);icon(x,'person',w/2,140,110,'#8fa3c4');pill(x,40,206,120,14,'#5a6b86',4);pill(x,60,234,80,12,'#a9b5c8',4)}),q=card(.105,.147,c,{r:.012,thick:.05,edge:0xf4f6fa,face:false});facing.splice(facing.indexOf(q),1);
   const line=drape(m,[[-.10,.94,-.07],[-.135,.88,.04],[-.115,.78],[-.07,.62],[-.012,.47]],.0065,clay(0x22409a,{roughness:.8}));drape(m,[[.10,.94,-.07],[.135,.88,.04],[.115,.78],[.07,.62],[.012,.47]],.0065,clay(0x22409a,{roughness:.8}));const e=line[line.length-1];q.position.set(0,e.y-.08,e.z+.018);q.rotation.x=-.05;m.torso.add(q)};
  const first=await man({who:'intern'});first.pose();tag(first);scene.add(first.root);
  const next=await man({who:'newcomer'});next.pose();tag(next);scene.add(next.root);

  /* The calendar: ten weeks side by side, five days each, every day a morning and an afternoon. */
  const back=group(scene),oakF=timber(),steel=metal(0x23292e),board=group(back),free=new Set([17,18,33]),tiles=[];board.position.set(0,BY,BZ);
  put(rbox(WK*P+.10,5*P+.155,.022,.006),clay(0x2b3658,{roughness:.8}),0,.022,-.012,board);for(const s of [-1,1]){put(rbox(WK*P+.19,.042,.066,.010),oakF,0,.022+s*(2.5*P+.095),0,board);put(rbox(.042,5*P+.232,.066,.010),oakF,s*(5*P+.072),.022,0,board);put(rbox(.05,BY-.2,.05,.008),steel,s*.70,-BY/2-.10,-.035,board);put(rbox(.06,.03,.46,.008),steel,s*.70,-BY+.015,0,board)}
  backOf(board,oakF,WK*P+.09,5*P+.145,0,.022,-.023);pinned(board,dash,.86,0,.022,-.044);
  const white=clay(0xf4f3ee,{roughness:.75}),red=clay(0xd8452f,{roughness:.55}),X=w=>(w-(WK-1)/2)*P,Y=q=>(2-q)*P-.012;
  for(let w=0;w<WK;w++){const m=put(new T.PlaneGeometry(.10,.045),new T.MeshBasicMaterial({map:sheet(200,90,(x,a,h)=>write(x,String(w+1),a/2,h/2+24,64,'#c9d4f2')),transparent:true,toneMapped:false}),X(w),2.5*P+.026,.003,board);m.castShadow=false}
  for(let d=0;d<50;d++){const w=floor(d/5),q=d%5,m=put(rbox(P-.014,P-.014,.008,.004),free.has(d)?red:white,X(w),Y(q),.003,board);tiles.push(m);if(free.has(d)){const b=put(new T.PlaneGeometry(.10,.10),new T.MeshBasicMaterial({map:sheet(160,160,(x,a)=>icon(x,'cross',a/2,a/2,130,'#fff')),transparent:true,toneMapped:false}),X(w),Y(q),.0085,board);b.castShadow=false}}
  const slots=[];for(let d=0;d<50&&slots.length<88;d++)if(!free.has(d))for(let k=0;k<2&&slots.length<88;k++)slots.push([tiles[d].position.x+(k?1:-1)*.0345,tiles[d].position.y,k,d]);
  // Magnets: yellow for a morning, blue for an afternoon.
  const half=new T.InstancedMesh(rbox(.060,.122,.018,.007),new T.MeshPhysicalMaterial({roughness:.30,clearcoat:.5,clearcoatRoughness:.2}),88),M=new T.Matrix4(),q0=new T.Quaternion(),e0=new T.Euler(),p0=v3(),s0=v3(),tone=new T.Color();half.frustumCulled=false;half.castShadow=true;half.receiveShadow=true;slots.forEach((s,i)=>half.setColorAt(i,tone.set(s[2]?0x3f74d8:0xf2b33d)));board.add(half);
  const flagAt=slots[87],goal=group(board);{link(v3(0,0,0),v3(0,.0,.085),.0045,steel,goal);const f=put(rbox(.105,.066,.004,.002),clay(0x2f9a6c,{roughness:.6}),.052,.0,.080,goal);put(ball3(.010,18),clay(0x2f9a6c),0,0,.088,goal);const i2=put(new T.PlaneGeometry(.05,.05),new T.MeshBasicMaterial({map:sheet(96,96,(x,a)=>icon(x,'check',a/2,a/2,92,'#fff')),transparent:true,toneMapped:false}),.056,0,.0826,goal);i2.castShadow=false;goal.position.set(flagAt[0],flagAt[1],.012)}
  /* A counter with falling digits hangs above the calendar. */
  const counter=group(board);counter.position.set(0,2.5*P+.232,.006);put(rbox(.58,.188,.055,.014),clay(0x191f2e,{roughness:.45}),0,0,0,counter);
  const digit=n=>sheet(200,300,(x,w,h,v=0)=>{x.fillStyle='#f7f6f1';x.beginPath();x.roundRect(0,0,w,h,22);x.fill();write(x,String(v),w/2,h/2+82,232,'#1c2740');x.fillStyle='#0b0f18';x.fillRect(0,h/2-2.5,w,5)}),wheels=[-.205,-.105].map(x=>{const map=digit(0),g=group(counter);g.position.set(x,0,.0285);const face2=put(new T.PlaneGeometry(.092,.138),new T.MeshBasicMaterial({map,toneMapped:false,transparent:true}),0,0,.0015,g);face2.castShadow=false;const flap=group(g),fl=put(new T.PlaneGeometry(.092,.069),new T.MeshStandardMaterial({color:0xf7f6f1,side:T.DoubleSide,roughness:.6}),0,.0345,0,flap);fl.castShadow=false;flap.position.z=.004;return {map,flap,v:0,at:-9}});
  {const m=put(new T.PlaneGeometry(.265,.138),new T.MeshBasicMaterial({map:sheet(576,300,(x,w,h)=>{write(x,'/',70,h/2+76,214,'#8fa0c9');write(x,'88',330,h/2+82,232,'#f7f6f1')}),transparent:true,toneMapped:false}),.105,0,.030,counter);m.castShadow=false}
  let shown=-1;
  // When does each half day fall? The count waits a moment at a holiday.
  const beat=slots.map(([,, ,d],i)=>{const skipped=[...free].filter(f=>f<d).length;return i*.076+skipped*.30}),lastBeat=beat[87],T0=A+1.0;

  /* To try: the visitor makes a day free, or a working day again. All half days after it move on by one day, and the
     flag goes to the new last one. free holds the days of the film, off those of the visitor. */
  let off=null,was=null,now2=null,offs=null;const crossMat=new T.MeshBasicMaterial({map:sheet(160,160,(x,a)=>icon(x,'cross',a/2,a/2,130,'#fff')),transparent:true,toneMapped:false}),DAYS=[['thứ Hai','Monday'],['thứ Ba','Tuesday'],['thứ Tư','Wednesday'],['thứ Năm','Thursday'],['thứ Sáu','Friday']];
  const lay2=days=>{const l=[];for(let d=0;d<50&&l.length<88;d++)if(!days.has(d))for(let k=0;k<2&&l.length<88;k++)l.push([tiles[d].position.x+(k?1:-1)*.0345,tiles[d].position.y,k,d]);return l};
  if(orbit){
   offs=tiles.map((m,d)=>{const b=put(new T.PlaneGeometry(.10,.10),crossMat,m.position.x,m.position.y,.0092,board);b.castShadow=false;b.visible=false;return b});
   const dayOf=hit=>hit.object===half?(now2||slots)[hit.instanceId]?.[3]:tiles.indexOf(hit.object)>=0?tiles.indexOf(hit.object):offs.includes(hit.object)?offs.indexOf(hit.object):undefined;
   self.touch=hit=>{const d=back.visible?dayOf(hit):undefined;return d===undefined||d<0?undefined:'day:'+d};
   self.act=key=>{
    if(key===null){off=was=now2=null;tiles.forEach((m,d)=>{m.material=free.has(d)?red:white});offs.forEach(o=>{o.visible=false});return}
    was=now2||slots;const days=new Set(off||free);let full=false;if(key==='clear')days.clear();else{const d=+key.slice(4);if(days.has(d))days.delete(d);else if(days.size<6)days.add(d);else full=true}
    off=days;now2=lay2(days);tiles.forEach((m,d)=>{m.material=days.has(d)?red:white});offs.forEach((o,d)=>{o.visible=days.has(d)&&!free.has(d)});
    const [,,k,d]=now2[87],n=days.size,[vi,en]=DAYS[d%5],w=floor(d/5)+1;
    return {from:B+3.9,run:1.5,on:['day:7','day:24'].filter(q=>days.has(+q.slice(4))).concat(n?[]:['clear']),say:full?['Lịch mẫu chỉ có 10 tuần, hãy bấm lại một ô đỏ để bỏ bớt ngày nghỉ.','This sample calendar has 10 weeks. Press a red day again to free a place.']:[`${n?`Nghỉ ${n} ngày`:'Không nghỉ ngày nào'}: đủ 88 buổi vào ${k?'chiều':'sáng'} ${vi}, tuần ${w}.`,`${n?`${n} day${n>1?'s':''} off`:'No day off'}: half day 88 is ${en} ${k?'afternoon':'morning'}, week ${w}.`]}};
  }

  /* Twelve weeks as a model on the desk: one small figure for every intern, from the back to the front. The
     line stands behind the fourth place. Where one is missing there is only a red shape. */
  const bench=desk(1.72,.74);bench.position.set(0,0,.27);back.add(bench);
  const plan=[7,6,5,5,5,5,4,3,3,3,3,2],hall=group(back),FIG=.128,DX=.124,DZ=.080,Z0=.285;hall.position.set(0,.742,.27);put(rbox(12*DX+.05,.014,.660,.006),clay(0x2b3658,{roughness:.7}),0,.007,-.010,hall);
  const ghost=new T.MeshBasicMaterial({color:0xff6a3d,transparent:true,opacity:.42,depthWrite:false,toneMapped:false}),enough=person({shirt:0x3f74d8,trousers:0x25324f}),short=person({shirt:0xf0a02a,trousers:0x4a3524}),missing=person({});missing.root.traverse(o=>{if(o.isMesh){o.material=ghost;o.castShadow=false;o.receiveShadow=false}});
  const crowd=[];plan.forEach((n,w)=>{const x=(w-5.5)*DX;put(rbox(DX-.012,.006,.560,.003),clay(n<4?0x5b4a3a:0x3a4a78,{roughness:.7}),x,.016,.028,hall);const l=put(new T.PlaneGeometry(.075,.050),new T.MeshBasicMaterial({map:sheet(150,100,(q,a,h)=>write(q,String(w+1),a/2,h/2+26,72,n<4?'#ffc27a':'#dbe4ff')),transparent:true,toneMapped:false}),x,.0205,.292-.0,hall);l.rotation.x=-PI/2;l.position.z=.335-.02;l.castShadow=false;
   for(let k=0;k<max(n,4);k++){const g=(k>=n?missing:n<4?short:enough).root.clone();g.scale.setScalar(FIG);g.position.set(x,.019,k*DZ-.262);hall.add(g);crowd.push({g,w,k,gone:k>=n})}});
  const need=put(rbox(12*DX+.03,.0045,.0065,.002),lit(0xffb347,1.25),0,.022,3.5*DZ-.262,hall);need.castShadow=false;
  self.show=[board,bench,hall];
  self.anchors={morning:p=>board.localToWorld(p.set(slots[0][0],slots[0][1],.03)),afternoon:p=>board.localToWorld(p.set(slots[21][0],slots[21][1],.03)),counter:p=>counter.localToWorld(p.set(.27,0,.03)),holiday:p=>tiles[33].getWorldPosition(p),end:p=>goal.localToWorld(p.set(.05,0,.08)),line:p=>hall.localToWorld(p.set(-.70,.03,3.5*DZ-.262)),missing:p=>{const q=crowd.find(q=>q.w===9&&q.gone);q.g.getWorldPosition(p);p.y+=.08},intern:p=>p.copy(first.root.position).setY(1.30)};
  const chart=tablet(texture(crop(dash,[731,358,637,282],1280)),1.24,.56,{rim:.018});scene.add(chart);
  const done=badge('check','#2f8f6c',.20);scene.add(done);const front=group(scene);front.add(table,pc,pot,cup,c1);
  // Her finger goes to the first message: someone new starts tomorrow.
  const news=texture(crop(note,[0,34,1400,841],1400)),onScreen=(u,v,lift=0,o=v3())=>{const q=pc.userData.screen;q.updateWorldMatrix(true,false);return q.localToWorld(o.set((u-.5)*.342,(.5-v)*.2124,lift))};
  const reads=t=>{const k=S(D+.5,D+1.15,t),p=hr.here(onScreen(mix(.62,.55,k),mix(.86,.290,k),.004+.030*(1-k)));return {nod:.26,bow:.28,fore:.035,turn:.02,hands:{R:hr.tap('R',p,[.05,.26,.95],[.86,.46,-.10],{pole:[-.85,-1,-.15]}),L:hr.type('L',0)}}};
  hr.root.position.set(-.75,0,-.70+hr.closer);hr.root.rotation.y=0;hr.pose(sit(reads(D+2)));self.held=onto(pc.userData.screen,{side:-.05,over:.10,dy:-.004,lay:0,frame:{wide:{cx:.70,cy:.50,zoom:1},square:{cx:.5,cy:.48,zoom:1.15}}});self.subject=[hr.root,front];
  return (t,i,c)=>{
   aim(c);first.feel({smile:.8});next.feel({smile:t>D+1.6?1:.5},hump(D+3.7,D+3.9,E-1.0,E-.8,t)*.8);hr.feel({smile:t>D+1.6?.9:.3},hump(K+.5,K+.7,K+1.5,K+1.7,t));const away=dissolve(S(A-.1,A+.6,t)*(1-S(D-.1,D+.6,t))),real=away<.5,last=t>D-.2&&t<E-.02;dim(real?0:.55*(1-S(.20,.44,c.tilt)),c,-1.6,true); // from above there is only floor behind the table
   
   front.visible=hr.root.visible=real;first.root.visible=real&&!last;next.root.visible=real&&last&&t>=K;pc.userData.screen.material.map=last?news:screenMap;back.visible=!real;
   // The intern walks in. HR enters the schedule.
   if(!last){const g=clamp((t-.1)/3.2),e=1-(1-g)**1.25,from=v3(2.5,0,-.55),to=v3(.62,0,.52),way2=to.clone().sub(from),far=way2.length(),w=far*e;first.root.position.copy(from).addScaledVector(way2,e);const turn=S(3.0,3.6,t);first.root.rotation.y=mix(Math.atan2(way2.x,way2.z),-.62,turn);
    const p=first.walk(w,1-S(.88,1,g));if(turn>0)p.hands={R:first.arm('R',turn,{at:[-.27,1.29+.012*sin(t*6),.27],along:[-.10+.10*sin(t*7),1,.10],up:[.75,.05,-.6],pole:[-.6,-1,-.3],grip:'open'})};p.nod=.06*turn;first.pose(p);
    const k=.010*sin(t*14);hr.root.position.set(-.75,0,-.70+hr.closer);hr.root.rotation.y=0;hr.pose(sit({nod:mix(.18,.02,S(2.6,3.2,t)*(1-S(4.0,4.5,t))),turn:.55*S(2.6,3.2,t)*(1-S(4.0,4.5,t)),hands:{L:hr.type('L',k),R:hr.type('R',-k)}}))}
   else if(t<K){hr.root.position.set(-.75,0,-.70+hr.closer);hr.root.rotation.y=0;hr.pose(sit(reads(t)))}
   else{ // HR gets up and welcomes a new intern with a handshake.
    const g=clamp((t-K+1.0)/1.9),e=1-(1-g)**1.3,shake=S(K+.8,K+1.35,t),mv=.018*sin((t-D)*9)*S(K+1.3,K+1.6,t)*(1-S(E-1.3,E-.9,t)),from=v3(1.3,0,-2.1),to=v3(.213,0,.567),way2=to.clone().sub(from),far=way2.length();
    hr.root.position.set(.487,0,1.233);hr.root.rotation.y=-2.52;next.root.position.copy(from).addScaledVector(way2,e);next.root.rotation.y=mix(Math.atan2(way2.x,way2.z),.10,S(.75,1,g));const p=next.walk(far*e,1-S(.85,1,g));first.root.visible=false;
    const mid=v3().addVectors(hr.root.position,next.root.position).multiplyScalar(.5);mid.y=1.02+mv;const local2=(m,q)=>{const o=q.clone().sub(m.root.position).applyAxisAngle(v3(0,1,0),-m.root.rotation.y);return [o.x,o.y,o.z]},a1=local2(hr,mid),a2=local2(next,mid);// Palm to palm, the thumbs up: both hands meet in one point, each along the line between the two.
    const line=next.root.position.clone().sub(hr.root.position).setY(0).normalize(),clasp=(m,at,dir)=>m.arm('R',shake,{at,hold:[.086,.002,.0225],along:dir.clone().applyAxisAngle(v3(0,1,0),-m.root.rotation.y).add(v3(0,-.05,0)).toArray(),up:[0,1,0],pole:[-.65,-1,-.35],grip:'shake'});
    hr.pose({hands:{R:clasp(hr,a1,line)},nod:.05,bow:.05*shake});if(shake>0){p.hands={R:clasp(next,a2,line.clone().negate())};p.nod=.05}next.pose(p)}
   // The count.
   if(!real){const run=t-T0,n=beat.filter(s=>run>=s).length;slots.forEach(([x,y],k)=>{const u=clamp((run-beat[k]+.30)/.30),e=1-(1-u)**3;M.compose(p0.set(x,y+.05*(1-e),.016+.42*(1-e)),q0.setFromEuler(e0.set(-.5*(1-e),0,.3*sin(k*2.3)*(1-e))),s0.setScalar(u>0?1:1e-4));half.setMatrixAt(k,M)});if(now2){const c=self.clock;for(let k=0;k<88;k++){const [x0,y0]=was[k],[x1,y1,,d]=now2[k],u=S(.10+d*.012,.62+d*.012,c),up=.10*sin(PI*u)*(abs(x0-x1)+abs(y0-y1)>.01?1:0);M.compose(p0.set(mix(x0,x1,u),mix(y0,y1,u),.016+up),q0.identity(),s0.setScalar(1));half.setMatrixAt(k,M)}}half.instanceMatrix.needsUpdate=true;half.instanceColor.needsUpdate=true;
    if(n!==shown){const still=shown<0;shown=n;const text=String(n).padStart(2,'0');wheels.forEach((q,k)=>{if(q.v!==text[k]){q.v=text[k];q.at=still?-9:t;q.map.redraw(text[k])}})}wheels.forEach(q=>{const u=clamp((t-q.at)/.10);q.flap.visible=u<1;q.flap.rotation.x=PI*u});
    const g=pop(T0+lastBeat+.25,t,.45);goal.visible=g>.01;goal.scale.setScalar(max(.001,g));goal.position.z=.012+.10*(1-min(1,g));if(now2){const u=S(.55,1.35,self.clock);goal.position.set(mix(was[87][0],now2[87][0],u),mix(was[87][1],now2[87][1],u),.012+.16*sin(PI*u))}else goal.position.set(flagAt[0],flagAt[1],goal.position.z);
    // The next twelve weeks.
    hall.visible=t>B+2.6;crowd.forEach(({g,w,k,gone})=>{const u=pop(gone?C+2.5+w*.10:C+.35+w*.12+k*.035,t,.4);g.visible=u>.01;g.scale.setScalar(max(.001,FIG*u));g.rotation.y=.10*sin(w*3+k*5)});ghost.opacity=.56+.16*sin(t*5);need.visible=t>C+1.9;need.scale.x=max(.01,S(C+1.9,C+2.5,t))}
   place(chart,.45,.315,.10);show(chart,real?0:pop(C+3.3,t,.7)*.56);chart.userData.yaw=-.14;
   place(done,-.02,.58,.3);show(done,(real?1:0)*pop(K+1.35,t,.45)*(1-S(E-1.0,E-.5,t)));
  };
 }
};
