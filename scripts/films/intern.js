/* Internship planner: interns come in by half days, the tool counts every half day, skips holidays and
   stops at the right one, shows the next twelve weeks, and HR hires in time. Numbers and screens are
   the sample data of the project: 88 half days, and 7 to 2 interns over twelve weeks. */
importScripts('/scripts/films/kit.js');
const A=5.2,B=10.8,C=15.6,D=21,E=26.4;
self.film={
 name:'intern',tone:'indigo',steps:[A,B-A,C-B,D-C,E-D],reach:3.6,exposure:1.05,light:{sun:2.7,sky:1.55,fill:1.2,rim:1.8,warm:0xfff0dc,above:0xf2f1ee,below:0x6a5a46},
 camera(t){
  self.way??=path([
   [0,.15,1.10,.35,4.9,.10,-.66],[2.8,.20,1.12,.50,4.3,.10,-.22],[A-.4,.10,1.18,.5,4.1,.08,.06],
   [A+1.3,0,1.25,.2,4.3,.14,.20],[B-.2,0,1.25,.2,4.2,.10,.62],[C-.3,0,1.25,.2,4.0,.13,1.10],
   [C+1.5,0,1.20,.2,4.3,.30,1.45],[D-.4,0,1.22,.2,4.1,.16,2.25],[D+1.6,.51,1.16,1.27,4.1,.06,4.85],[E-1,.51,1.17,1.27,3.95,.06,5.25],[E,.15,1.10,.35,4.9,.10,2*PI-.66]]);
  return way(t);
 },
 async build(scene){
  const picture=await officePlate(),room=await indoors(scene,{picture,floorAt:.727,power:1.02,wood:['#9c7a55','#b8946a','#866646']}),hide=veil(scene,picture,{tone:.15,y:.2,tint:[.85,.95,1.25]});
  const [dash,note,list]=await Promise.all(['dashboard','notifications','interns'].map(n=>photoOf('/scripts/films/ui/intern-'+n+'.webp')));
  const table=desk(1.5,.76);table.position.set(-.75,0,-.1);scene.add(table);const screenMap=texture(crop(list,[0,34,1400,841],1400)),pc=laptop(screenMap);pc.position.set(-.75,.74,-.06);pc.rotation.y=PI;scene.add(pc);const pot=potPlant(.72);pot.position.set(-1.32,.74,-.24);const cup=mug(0x2b4c9b);cup.position.set(-.24,.74,.10);scene.add(pot,cup);
  const hr=await man({shirt:0xdfe7ee,trousers:0x2f3a55,skin:0xd3a581,hair:0x241914,figure:'woman',style:'long',cut:'long',print:'stripe',shoes:0x6b4c3c,glasses:0x5a3a28,face:{long:.2}});scene.add(hr.root);const c1=chair(0x33425c);c1.position.set(-.75,0,-.78);scene.add(c1);
  const tag=m=>{const g=new T.Group(),c=sheet(200,280,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#22409a';x.fillRect(0,0,w,64);icon(x,'person',w/2,140,110,'#8fa3c4');pill(x,40,206,120,14,'#5a6b86',4);pill(x,60,234,80,12,'#a9b5c8',4)}),q=card(.105,.147,c,{r:.012,thick:.05,edge:0xf4f6fa,face:false});facing.splice(facing.indexOf(q),1);
   const line=drape(m,[[-.10,.94,-.07],[-.135,.88,.04],[-.115,.78],[-.07,.62],[-.012,.47]],.0065,clay(0x22409a,{roughness:.8}));drape(m,[[.10,.94,-.07],[.135,.88,.04],[.115,.78],[.07,.62],[.012,.47]],.0065,clay(0x22409a,{roughness:.8}));const e=line[line.length-1];q.position.set(0,e.y-.08,e.z+.018);q.rotation.x=-.05;m.torso.add(q)};
  const first=await man({shirt:0x5b86b8,trousers:0x41464f,skin:0xc08f68,style:'side',beard:.15,face:{jaw:-.4,wide:-.2,eye:.7},shoes:0xe4e2dc,soles:0xf2f1ec});first.pose();tag(first);scene.add(first.root);
  const next=await man({shirt:0xc46a4a,trousers:0x3c4450,skin:0xd3a581,hair:0x3a2418,figure:'woman',style:'tail',face:{cheek:.7,chin:-.6},shoes:0xe4e2dc,soles:0xf2f1ec});next.pose();tag(next);scene.add(next.root);

  /* The calendar: ten weeks side by side, five days each, every day a morning and an afternoon. */
  const WK=10,P=.262,board=group(scene),free=new Set([17,18,33]),tiles=[];put(rbox(WK*P+.12,5*P+.12,.05,.03),clay(0x16203c,{roughness:.6}),0,0,-.03,board);
  const white=clay(0xf2f1ea,{roughness:.7}),red=clay(0xd8452f,{roughness:.55});
  for(let d=0;d<50;d++){const w=floor(d/5),q=d%5,m=put(rbox(P-.026,P-.026,.022,.012),free.has(d)?red:white,(w-(WK-1)/2)*P,(2-q)*P,.008,board);tiles.push(m);if(free.has(d)){const b=badge('cross','#b2301d',.13,0xd8452f);facing.splice(facing.indexOf(b),1);b.position.set(m.position.x,m.position.y,.035);board.add(b)}}
  const slots=[];for(let d=0;d<50&&slots.length<88;d++)if(!free.has(d))for(let k=0;k<2&&slots.length<88;k++)slots.push([tiles[d].position.x+(k?1:-1)*.056,tiles[d].position.y,k,d]);
  const half=new T.InstancedMesh(rbox(.094,.20,.06,.012),new T.MeshStandardMaterial({roughness:.42}),88),M=new T.Matrix4(),q0=new T.Quaternion(),p0=v3(),s0=v3(),tone=new T.Color();half.frustumCulled=false;slots.forEach((s,i)=>half.setColorAt(i,tone.set(s[2]?0x3f74d8:0xf2b33d)));board.add(half);board.traverse(o=>{o.castShadow=false});
  const flagAt=slots[87],goal=badge('flag','#2f8f6c',.24);scene.add(goal);
  const count=card(.62,.24,sheet(620,240,(x,w,h,n=0)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle=n>=88?'#23845f':'#22409a';x.font='700 128px "DejaVu Sans",sans-serif';const a=String(n).padStart(2,'0')+'/88';x.fillText(a,w/2,142);pill(x,40,186,540,24,'#dde3ee',12);pill(x,40,186,540*n/88,24,n>=88?'#2f8f6c':'#2b4fb8',12)}),{r:.05});scene.add(count);let shown=-1;
  // When does each half day fall? The count waits a moment at a holiday.
  const beat=slots.map(([,, ,d],i)=>{const skipped=[...free].filter(f=>f<d).length;return i*.074+skipped*.25});const lastBeat=beat[87],T0=A+1.25;

  /* Twelve weeks: one small figure for every intern. */
  const plan=[7,6,5,5,5,5,4,3,3,3,3,2],hall=group(scene),FIG=.30,DX=.235;put(rbox(12*DX+.16,.05,1.36,.02),clay(0x16203c,{roughness:.6}),0,-.028,-.36,hall);
  const enough=person({shirt:0x3f74d8,trousers:0x25324f}),short=person({shirt:0xf08a2a,trousers:0x4a3524}),crowd=[];
  plan.forEach((n,w)=>{put(rbox(DX-.03,.012,1.26,.006),clay(w?0x24335c:0x35509a),(w-5.5)*DX,.0,-.36,hall);for(let k=0;k<n;k++){const g=(n<4?short:enough).root.clone();g.scale.setScalar(FIG);g.position.set((w-5.5)*DX,.008,.17-k*.165);hall.add(g);crowd.push({g,w,k})}});
  const line=put(rbox(12*DX+.12,.012,.012,.004),lit(0xffb347,1.2),0,.012,.17-3.5*.165,hall);hall.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
  const chart=tablet(texture(crop(dash,[731,358,637,282],1280)),1.24,.56,{rim:.018});scene.add(chart);
  const inbox=tablet(texture(crop(note,[258,42,1120,440],1300)),1.36,.546,{rim:.016});scene.add(inbox);const bell=badge('bell','#d8452f',.18),done=badge('check','#2f8f6c',.20);scene.add(bell,done);
  return (t,i,c)=>{
   aim(c);first.feel({smile:.8});next.feel({smile:t>D+1.6?1:.5},hump(D+3.4,D+3.6,E-1.2,E-1.0,t)*.8);hr.feel({smile:t>D+1.6?.9:.3},hump(D+2.2,D+2.4,D+3.3,D+3.5,t));const away=dissolve(S(A+.1,A+.9,t)*(1-S(D-.15,D+.6,t)));hide(away,c,-.95);const real=away<.985,last=t>D-.2&&t<E-.02;
   for(const o of [table,pc,pot,cup,c1,hr.root,first.root])o.visible=real;next.root.visible=real&&last;
   // The intern walks in. HR enters the schedule.
   if(!last){const g=clamp((t-.1)/3.2),e=1-(1-g)**1.25,from=v3(2.5,0,-.55),to=v3(.62,0,.52),way2=to.clone().sub(from),far=way2.length(),w=far*e;first.root.position.copy(from).addScaledVector(way2,e);const turn=S(3.0,3.6,t);first.root.rotation.y=mix(Math.atan2(way2.x,way2.z),-.62,turn);
    const p=first.walk(w,1-S(.88,1,g));if(turn>0)p.hands={L:{at:[mix(.25,.20,turn),mix(.86,1.08,turn),mix(.10,.36,turn)],pole:[.6,-1,-.3],point:[-.2,.5,1]}};p.nod=.06*turn;first.pose(p);
    const k=.010*sin(t*14);hr.root.position.set(-.75,0,-.70);hr.root.rotation.y=0;hr.pose(sit({nod:mix(.18,.02,S(2.6,3.2,t)*(1-S(4.0,4.5,t))),turn:.55*S(2.6,3.2,t)*(1-S(4.0,4.5,t)),hands:{L:{at:[.10,.80+k,.50],pole:[.7,-.6,-.4]},R:{at:[-.10,.80-k,.50],pole:[-.7,-.6,-.4]}}}))}
   else{ // HR gets up and welcomes a new intern with a handshake.
    const g=clamp((t-D-.1)/1.9),e=1-(1-g)**1.3,shake=S(D+2.0,D+2.6,t),mv=.018*sin((t-D)*9)*S(D+2.5,D+2.9,t)*(1-S(E-1.6,E-1.1,t)),from=v3(1.3,0,-2.1),to=v3(.213,0,.567),way2=to.clone().sub(from),far=way2.length();
    hr.root.position.set(.487,0,1.233);hr.root.rotation.y=-2.52;next.root.position.copy(from).addScaledVector(way2,e);next.root.rotation.y=mix(Math.atan2(way2.x,way2.z),.10,S(.75,1,g));const p=next.walk(far*e,1-S(.85,1,g));first.root.visible=false;
    const mid=v3().addVectors(hr.root.position,next.root.position).multiplyScalar(.5);mid.y=1.02+mv;const local2=(m,q)=>{const o=q.clone().sub(m.root.position).applyAxisAngle(v3(0,1,0),-m.root.rotation.y);return [o.x,o.y,o.z]},a1=local2(hr,mid),a2=local2(next,mid);const reach=(v,s)=>[mix(-.25,v[0]-.01,s),mix(.88,v[1],s),mix(.08,v[2]-.085,s)];
    hr.pose({hands:{R:{at:reach(a1,shake),pole:[-.7,-.8,-.4],point:[.05,-.02,1],roll:-1.2}},nod:.05,bow:.05*shake});if(shake>0){p.hands={R:{at:reach(a2,shake),pole:[-.7,-.8,-.4],point:[.05,-.02,1],roll:-1.2}};p.nod=.05}next.pose(p)}
   // The count.
   const b=pop(A+.3,t,.8)*(1-S(C-.2,C+.5,t));board.visible=b>.01;const run=t-T0,n=beat.filter(s=>run>=s).length;
   if(board.visible){place(board,0,-.12,.0);board.scale.setScalar(max(.01,b)*.85);board.rotation.set(-.10,c.turn+.30*sin((t-A)*.55)-.12,0);slots.forEach(([x,y],k)=>{const u=pop(beat[k],run,.34);M.compose(p0.set(x,y,.05+(1-min(1,u))*.35),q0,s0.setScalar(max(1e-4,u)));half.setMatrixAt(k,M)});half.instanceMatrix.needsUpdate=true}
   if(n!==shown){shown=n;count.userData.map.redraw(n)}place(count,0,.66,.35);show(count,pop(A+.7,t,.6)*(1-S(C-.2,C+.3,t))*.92);
   if(board.visible){board.updateMatrixWorld(true);goal.position.copy(board.localToWorld(v3(flagAt[0]+.05,flagAt[1]-.02,.24)))}show(goal,pop(T0+lastBeat+.35,t,.5)*(1-S(C-.2,C+.3,t))*(1+.06*sin(t*6)));
   // The next twelve weeks.
   const h=pop(C+.35,t,.7)*(1-S(D-.35,D+.3,t)),slide=Q(C+3.0,C+4.0,t);hall.visible=h>.01;if(hall.visible){place(hall,mix(0,-.44,slide),mix(-.46,-.30,slide),.1);hall.scale.setScalar(max(.01,h)*mix(.90,.60,slide));hall.rotation.y=c.turn+.34*sin((t-C)*.55)-.2;crowd.forEach(({g,w,k})=>{const u=pop(C+.7+w*.13+k*.03,t,.4);g.visible=u>.01;g.scale.setScalar(max(.001,FIG*u*(w>6?1+.06*sin(t*6+w):1)))});line.visible=t>C+2.4;line.scale.x=max(.01,S(C+2.4,C+3.0,t))}
   place(chart,.56,.10,.6);show(chart,pop(C+3.2,t,.7)*(1-S(D-.3,D+.2,t))*.80);chart.userData.yaw=-.16;
   const v=pop(D+.5,t,.6)*(1-S(E-1.0,E-.5,t));place(inbox,.76,.34,.25);show(inbox,v*.76);inbox.userData.yaw=-.12;place(bell,1.24,.55,.32);show(bell,pop(D+.8,t,.5)*(1-S(E-1.0,E-.5,t))*(1+.07*sin(t*22)*(1-S(D+1.3,D+2.1,t))));
   place(done,-.42,.60,.3);show(done,pop(D+2.8,t,.45)*(1-S(E-1.0,E-.5,t)));
  };
 }
};
