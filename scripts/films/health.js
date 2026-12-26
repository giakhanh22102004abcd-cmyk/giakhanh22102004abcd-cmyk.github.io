/* Health record: a member of the medical staff enters a record, 300 decision trees score it together,
   the score lands on a dial, every answer shows how much it added or took away, and the staff compare
   the reasons with the record and invite this person first. The screens are the project's own. */
importScripts('/scripts/films/kit.js');
const A=5.2,B=10.6,C=15,D=21,E=26.6;
self.film={
 name:'health',tone:'teal',steps:[A,B-A,C-B,D-C,E-D],reach:3.4,exposure:1.08,light:{sun:2.6,sky:1.5,fill:1.2,rim:1.9,warm:0xfff1dd,above:0xe6f4f4,below:0x5a5248},
 camera(t){
  self.way??=path([
   [0,-.12,1.02,.05,4.5,.14,-.72],[2.6,-.05,.98,.15,3.5,.20,-.20],[A-.5,-.02,1.18,.25,3.1,.16,.20],
   [A+1.4,0,1.25,.2,4.2,.08,.42],[A+3.0,0,1.25,.2,4.2,.12,.60],[A+4.2,0,1.25,.2,4.2,.52,.80],[B-.3,0,1.25,.2,4.1,.50,1.05],[C-.3,0,1.25,.2,4.0,.08,1.50],[C+1.4,0,1.25,.2,4.2,.17,1.72],[D-.4,0,1.25,.2,4.1,.12,2.35],
   [D+1.5,.04,1.20,1.42,4.1,.06,4.95],[E-1.1,.04,1.20,1.42,3.9,.06,5.35],[E,-.12,1.02,.05,4.5,.14,2*PI-.72]]);
  return way(t);
 },
 async build(scene){
  const room=await indoors(scene,{plate:1,power:1.02,wood:['#8b8f8e','#a5a9a6','#777c7b']}),hide=veil(scene,room.picture,{tone:.20,y:.2,tint:[.55,1,1.05]});
  const shot=await photoOf('/scripts/films/ui/health-08.webp'),why=texture(crop(shot,[634,12,684,612],1100)),answer=texture(crop(shot,[124,12,490,282],980)),both=texture(crop(shot,[112,8,1212,740],1212));
  const table=desk(1.6,.78,.74,{legs:0x3b4a50});scene.add(table);
  const pc=laptop(both);pc.position.set(.16,.74,.02);pc.rotation.y=PI-.05;scene.add(pc);const cup=mug(0x2b7f86);cup.position.set(.62,.74,.18);scene.add(cup);const pot=potPlant(.7);pot.position.set(.66,.74,-.20);scene.add(pot);
  const form=sheet(620,877,(x,w,h)=>{x.fillStyle='#fdfcf8';x.fillRect(0,0,w,h);x.fillStyle='#0d5f66';x.fillRect(0,0,w,74);pill(x,40,26,250,22,'#e9f6f5',4);icon(x,'heart',w-60,37,44,'#e9f6f5');for(let i=0;i<19;i++){const y=112+i*39.5,yes=[0,3,4,10].includes(i);pill(x,40,y,150+90*abs(sin(i*7.7)),12,'#7c8a8f',4);pill(x,330,y,60+70*abs(sin(i*3.1)),12,'#b9c3c6',4);x.lineWidth=3;x.strokeStyle='#8c999d';x.strokeRect(540,y-6,24,24);if(yes){x.fillStyle='#d8452f';x.fillRect(541,y-5,22,22)}icon(x,yes?'check':'cross',552,y+6,yes?22:15,yes?'#fff':'#aab4b7')}});
  const record=paper(form);scene.add(record);record.children[0].castShadow=true;
  const nurse=await man({shirt:0xf4f6f6,trousers:0x39505c,skin:0xc99a72,cut:'coat',under:0xb9d6dc,style:'side',glasses:true,beard:.1,face:{jaw:-.2,long:.4,chin:.4}});scene.add(nurse.root);
  nurse.pose(sit());stethoscope(nurse);
  const guest=await man({shirt:0xa9784d,trousers:0x54595c,skin:0xb98a66,hair:0x8f8c88,grey:.6,belly:.10,age:1,beard:.3,face:{jaw:.3,cheek:-.5,long:.4,nose:.5,flare:.3}});scene.add(guest.root);
  const c1=chair(0x2f5d66),c2=chair(0x3a4348);c1.position.set(.14,0,-.68);c2.position.set(-1.12,0,.34);c2.rotation.y=1.25;scene.add(c1,c2);

  /* Nineteen answers leave the form. Four of them will push the score up. */
  const names=['calendar','person','heart','gauge','drop','heart','drop','cross','cross','cross','smoke'],chips=group(scene),chip=Array.from({length:19},(_,i)=>{const hot=[0,3,4,10].includes(i),r=hot?.082:i<11?.064:.036,g=plate3(2*r,2*r,sheet(160,160,(x,w)=>{x.fillStyle=hot?'#d8452f':'#1f8a80';x.fillRect(0,0,w,w);if(names[i]&&names[i]!=='cross')icon(x,names[i],w/2,w/2,104,'#fff')}),{r,edge:0xffffff,thick:.022,rim:.007});g.userData.nod=0;g.traverse(o=>{o.castShadow=false});scene.add(g);return g});

  /* Three hundred trees. Every tree sends the record up one path to a leaf that adds or takes away. */
  const NX=20,NZ=15,TREES=NX*NZ,GX=.185,GZ=.185,H=.23,forest=group(scene),edges=[],roads=[],ends=[],rnd=n=>abs(sin(n*127.1)*43758.5453)%1;
  const node=(l,i,a)=>{const x=((i+.5)/2**l-.5)*.155*(l/4)**.3;return [x*cos(a),l/4*H*(1-.10*abs(x)*9),x*sin(a)]};
  for(let n=0;n<TREES;n++){const cx=(n%NX-(NX-1)/2)*GX+.03*(rnd(n)-.5),cz=(floor(n/NX)-(NZ-1)/2)*GZ+.03*(rnd(n+500)-.5),a=-.5+rnd(n+90),leafAt=floor(rnd(n+7)*16);
   for(let l=0;l<4;l++)for(let i=0;i<2**(l+1);i++){const p0=node(l,i>>1,a),p1=node(l+1,i,a),on=(leafAt>>(3-l))===i;(on?roads:edges).push([cx+p0[0],.05+p0[1],cz+p0[2],cx+p1[0],.05+p1[1],cz+p1[2],l,n])}
   edges.push([cx,0,cz,cx,.05,cz,0,n]);const e=node(4,leafAt,a);ends.push([cx+e[0],.05+e[1],cz+e[2],rnd(n+33)<.62,n])}
  const seg=new T.CylinderGeometry(.8,1,1,6),twigs=new T.InstancedMesh(seg,clay(0x8fd0c4,{roughness:.7}),edges.length),lights=new T.InstancedMesh(seg,lit(0xffffff,1),roads.length),dots=new T.InstancedMesh(ball3(1,14),lit(0xffffff,1.1),TREES);
  const M=new T.Matrix4(),q=new T.Quaternion(),p=v3(),s=v3(),up=v3(0,1,0),dir=v3(),tone=new T.Color();
  const lay=(mesh,i,e,r,k=1)=>{dir.set(e[3]-e[0],e[4]-e[1],e[5]-e[2]).multiplyScalar(k);const l=dir.length();p.set(e[0],e[1],e[2]).addScaledVector(dir,.5);dir.divideScalar(l||1);M.compose(p,q.setFromUnitVectors(up,l?dir:up),s.set(k>0?r:0,max(1e-6,l),k>0?r:0));mesh.setMatrixAt(i,M)};
  edges.forEach((e,i)=>lay(twigs,i,e,.0032-.0005*e[6]));roads.forEach((e,i)=>{lay(lights,i,e,.0046,0);lights.setColorAt(i,tone.set(0xffd27a))});ends.forEach((e,i)=>dots.setColorAt(i,tone.set(e[3]?0xff6a4d:0x4fe0b0)));for(const m of [twigs,lights,dots])m.frustumCulled=false;twigs.castShadow=false;forest.add(twigs,lights,dots);
  put(rbox(NX*GX+.16,.05,NZ*GZ+.16,.02),clay(0x0a2529,{roughness:.8}),0,-.026,0,forest);
  // One tree, large: at every fork it asks one question about the record.
  const giant=group(scene),fork=(l,i)=>v3(((i+.5)/2**l-.5)*2.0*(l/3)**.35,l*.44,0),bark2=clay(0x3e7f7b,{roughness:.6}),ask3=[['gauge'],['smoke','calendar'],['heart','drop','person','heart']],route=[[0,0],[1,0],[2,1],[3,2]];
  link(v3(0,-.22,0),v3(0,0,0),.020,bark2,giant);
  for(let l=0;l<3;l++)for(let i=0;i<2**(l+1);i++)link(fork(l,i>>1),fork(l+1,i),.017-.003*l,bark2,giant);
  const shine=route.slice(1).map(([l,i],n)=>{const a=fork(...route[n]),b=fork(l,i),m=link(a,b,.026,lit(0xffd27a,1.1),giant);m.userData={a,b,l:a.distanceTo(b)};return m});
  const plates=[];ask3.forEach((row,l)=>row.forEach((name,i)=>{const g=badge(name,'#1f7f7c',.24);g.position.copy(fork(l,i)).z=.03;giant.add(g);const hot=badge(name,'#d8452f',.27);hot.position.copy(fork(l,i)).z=.05;giant.add(hot);const n=route.findIndex(([a,b])=>a===l&&b===i);plates.push({hot,n})}));
  for(let i=0;i<8;i++)put(ball3(.052,24),clay(i%3===1?0x3fae7d:0xe06a50,{roughness:.4}),fork(3,i).x,fork(3,i).y,0,giant);const fruit=put(ball3(.085,28),lit(0xff5a3c,1.15),fork(3,2).x,fork(3,2).y,.02,giant);giant.traverse(o=>{o.castShadow=false});
  const runner=paper(form);runner.scale.setScalar(.62);giant.add(runner);

  /* The dial of the app: low, to be watched, high. */
  const arc=(r0,r1,a0,a1,color)=>{const sh=new T.Shape();sh.absarc(0,0,r1,a0,a1,false);sh.absarc(0,0,r0,a1,a0,true);const g=new T.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3,curveSegments:60});g.translate(0,0,-.035);return put(g,clay(color,{roughness:.4}))};
  const dial=group(scene),angle=v=>PI-(v<3.5?v/3.5:v<7.8?1+(v-3.5)/4.3:2+min(1,(v-7.8)/42))*PI/3; // three equal parts, as in the app
  dial.add(arc(.62,.86,2*PI/3+.02,PI,0x3fae7d),arc(.62,.86,PI/3+.02,2*PI/3-.02,0xf0b13c),arc(.62,.86,0,PI/3-.02,0xd9472f));
  const hand=group(dial),needle=put(new T.ConeGeometry(.028,.70,24),clay(0xf5f8f8,{roughness:.3}),0,.35,.06,hand);needle.castShadow=true;const hub=put(new T.CylinderGeometry(.075,.075,.10,40),clay(0xf5f8f8,{roughness:.3}),0,0,.04,dial);hub.rotation.x=PI/2;
  for(const v of [3.5,7.8]){const a=angle(v),m=put(rbox(.02,.34,.08,.006),clay(0xffffff),.74*cos(a),.74*sin(a),.012,dial);m.rotation.z=a-PI/2}
  dial.traverse(o=>{o.castShadow=false});

  /* Every answer as a step: red goes up, green comes down, exactly as in the chart of the app. */
  const parts=[[1.6,'gauge'],[1.5,'smoke'],[.9,'calendar'],[.7,'drop'],[-.5],[-.4],[-.3],[-.3],[-.6]],stairs=group(scene),U=.125,BW=.20;let at=3.8;
  const base=put(rbox(BW,3.8*U,BW,.012),clay(0x2d5d6b),-1.02,3.8*U/2,0,stairs);
  const steps=parts.map(([v,name],i)=>{const g=group(stairs),h=abs(v)*U,lo=min(at,at+v)*U;at+=v;g.position.set(-1.02+(i+1)*.205,lo+h/2,0);const b=put(rbox(BW*.94,h,BW,.012),clay(v>0?0xe04a31:0x3aa777,{roughness:.42}),0,0,0,g);if(name){const tag=badge(name,'#d8452f',.17);tag.position.set(0,h/2+.13,0);g.add(tag);g.userData.tag=tag}return {g,v}});
  const total=put(rbox(BW,6.3*U,BW,.012),clay(0xf0b13c),-1.02+10*.205,6.3*U/2,0,stairs);const deck=put(rbox(2.5,.03,.42,.012),clay(0x0f3a42),0,-.016,0,stairs);
  self.show=[stairs];
  const chart=tablet(why,1.10,.984);scene.add(chart);const card=tablet(answer,1.0,.575);scene.add(card);const page=tablet(both,.30,.186,{face:false});page.scale.setScalar(1/nurse.K);nurse.hand('R').add(page);
  const ask=badge('calendar','#0d7f86',.2),tick=badge('check','#2fa36f',.11);scene.add(ask,tick);
  const rest=v3(-.30,.742,.10);
  self.anchors={record:p=>record.getWorldPosition(p),chip:p=>chip[3].getWorldPosition(p),fork0:p=>giant.localToWorld(p.copy(fork(0,0))),needle:p=>hand.localToWorld(p.set(0,.72,.06)),dial:p=>dial.getWorldPosition(p),r1:p=>steps[0].g.getWorldPosition(p),r2:p=>steps[1].g.getWorldPosition(p),r3:p=>steps[2].g.getWorldPosition(p),r4:p=>steps[3].g.getWorldPosition(p),low:p=>steps[6].g.getWorldPosition(p),chart:p=>chart.getWorldPosition(p),card:p=>card.getWorldPosition(p),ask:p=>ask.getWorldPosition(p),guest:p=>guest.root.getWorldPosition(p)};
  return (t,i,c)=>{
   aim(c);nurse.feel({smile:.5},hump(D+1.0,D+1.3,E-1.7,E-1.4,t));guest.feel({smile:t>D?.45:.15},hump(.5,.7,1.7,1.9,t));const talk=t>D-.6&&t<E-.02,show1=t<A+1.2||t>=E-.02,away=dissolve((self.wide?S(2.5,3.3,t):S(A+.2,A+1.1,t))*(1-S(D-.1,D+.7,t)));hide(away,c,-.55);if(self.wide)room.ground.visible=away<.98;
   for(const o of [table,pc,cup,pot,c1,c2])o.visible=away<.98;
   // The record is entered at the desk, then rises.
   const lift=Q(1.7,3.0,t),down=Q(A-.1,A+.8,t);record.visible=t<A+.8||t>E-.3;
   record.position.copy(rest);record.rotation.set(-PI/2,0,.25);if(lift>0&&t<E-.4){const o=new T.Object3D();place(o,-.44,.0,.9);record.position.lerp(o.position,lift);record.quaternion.slerp(camera.quaternion,lift);record.scale.setScalar(mix(1,2.35,lift)*(1-down)+.001)}else record.scale.setScalar(1);
   chip.forEach((g,n)=>{const k=pop(2.9+n*.07,t,.5)*(1-S(A+.35+n*.02,A+.95+n*.02,t));const a=n<11?n:n-11,col=a%4,row=floor(a/4);show(g,k);if(k>.01){if(n<11)place(g,-.03+col*.185+(row%2)*.05,.30-row*.20,.92);else place(g,-.06+(n-11)*.098,-.30,.92);const m=Q(A+.2+n*.02,A+1.0+n*.02,t);if(m>0){const o=new T.Object3D();place(o,0,-.5,.6);g.position.lerp(o.position,m)}}});
   if(show1||!talk){nurse.root.visible=away<.98;guest.root.visible=away<.98;nurse.root.position.set(.14,0,-.62);nurse.root.rotation.y=0;guest.root.position.set(-1.08,0,.36);guest.root.rotation.y=1.25;page.visible=false;
    const w=.012*sin(t*13);nurse.pose(sit({hands:{L:{at:[.10,.80+w,.52],pole:[.7,-.6,-.4]},R:{at:[-.08,.80-w,.52],pole:[-.7,-.6,-.4]}},nod:.20,turn:-.35*S(.5,1.1,t)*(1-S(2,2.6,t))}));
    guest.pose(sit({hands:{L:{at:[.14,.56,.36],pole:[.6,-.4,-.6],point:[-.3,-.1,1]},R:{at:[-.14,.56,.36],pole:[-.6,-.4,-.6],point:[.3,-.1,1]}},nod:.04+.05*sin(t*2.2),bow:.02}))}
   else{nurse.root.visible=guest.root.visible=away<.985;page.visible=true;page.position.set(-.07,-.19,.10);page.rotation.set(0,0,PI/2);
    const g=S(D+.3,D+1.2,t),e=S(D+2.3,D+3.0,t);nurse.root.position.set(.14,0,1.62);nurse.root.rotation.y=-1.95;guest.root.position.set(-.38,0,.86);guest.root.rotation.y=.0;
    nurse.pose({hands:{R:{at:[-.12,1.13,.33],pole:[-.6,-1,-.2],point:[.45,.42,.7],roll:-2.0},L:{at:[mix(.18,.24,e),mix(1.02,1.10,e)+.02*sin(t*3),mix(.34,.46,e)],pole:[.8,-1,-.2],point:[-.35*(1-e)+.2*e,.25,1]}},nod:mix(.30,.06,e),turn:mix(-.05,.12,e),bow:.03});
    guest.pose({hands:{L:{at:[.13,1.0,.24],pole:[.8,-.8,-.2],point:[-1,.1,.2]},R:{at:[-.24,.86,.06],pole:[-.6,-1,-.4]}},nod:.24-.10*e+.08*sin((t-D-3)*6)*e*(1-S(D+4.2,D+4.6,t)),turn:.05,bow:.03})}
   // One tree first, then all of them.
   const g0=pop(A+.5,t,.7)*(1-Q(A+3.0,A+3.8,t));giant.visible=g0>.01;if(giant.visible){place(giant,0,-.62,.2);giant.scale.setScalar(max(.01,g0*.92));giant.rotation.y=c.turn+.30*sin((t-A)*.9);
    const w=clamp((t-A-1.0)/1.75)*3;shine.forEach((m,n)=>{const k=clamp(w-n),{a,b,l}=m.userData;m.visible=k>0;m.position.copy(a).lerp(b,k/2);m.scale.y=max(1e-4,l*k)});plates.forEach(({hot,n})=>{show(hot,n<0?0:pop(A+.95+n*.58,t,.3))});
    const n=min(2,floor(w)),k=w-n;runner.position.copy(fork(...route[n])).lerp(fork(...route[n+1]),S(0,1,k)).add(v3(.16,.02,.12));show(runner,.62*(1-S(A+2.7,A+2.95,t))*S(A+.7,A+1,t));show(fruit,pop(A+2.72,t,.35))}
   const f=Q(A+3.1,A+4.0,t)*(1-S(B+.6,B+1.3,t));forest.visible=f>.01;
   if(forest.visible){place(forest,0,-.12,0);forest.scale.setScalar(max(.01,f)*.60);forest.rotation.y=c.turn+.5*sin((t-A)*.45)-.3;
    const go=n=>A+3.7+.9*rnd(n+61);roads.forEach((e,i2)=>{const k=clamp((t-go(e[7])-e[6]*.13)/.14);lay(lights,i2,e,.0050,k)});lights.instanceMatrix.needsUpdate=true;
    ends.forEach((e,n)=>{const k=pop(go(n)+.52,t,.3),fly=Q(B-.1+.35*rnd(n+3),B+.75+.35*rnd(n+3),t);M.compose(p.set(mix(e[0],0,fly),mix(e[1],.9,fly),mix(e[2],.4,fly)),q.identity(),s.setScalar(max(1e-5,.0165*k*(1-.6*fly))));dots.setMatrixAt(n,M)});dots.instanceMatrix.needsUpdate=true}
   // The score.
   const d=pop(B+.45,t,.8)*(1-S(C-.1,C+.5,t));place(dial,0,-.42,.35);show(dial,d*1.12);dial.rotation.y=c.turn+.34*sin((t-B)*.8);hand.rotation.z=angle(mix(mix(.4,3.8,Q(B+.6,B+1.4,t)),6.3,Q(B+1.7,B+3.0,t))+.05*sin(t*9)*(1-S(B+3,B+3.6,t)))-PI/2;
   // The reasons.
   const r=pop(C+.35,t,.7)*(1-S(D-.35,D+.25,t));const slide=Q(C+3.7,C+4.7,t);place(stairs,mix(0,-.60,slide),mix(-.60,-.36,slide),.2);show(stairs,r*mix(1.02,.62,slide));stairs.rotation.y=c.turn+.30*sin((t-C)*.6)-.12;
   steps.forEach(({g},n)=>{const k=pop(C+1.0+n*.26,t,.45);g.visible=k>.01;g.scale.set(1,max(.01,k),1)});{const k=pop(C+3.4,t,.45);total.visible=k>.01;total.scale.y=max(.01,k);total.position.y=6.3*U/2*k}
   place(chart,.50,.02,.75);show(chart,pop(C+3.9,t,.7)*(1-S(D-.3,D+.2,t))*.94);chart.userData.yaw=-.16;
   // What the staff read, and the invitation.
   const v=pop(D+.8,t,.6)*(1-S(E-.9,E-.4,t));place(card,.74,.22,.35);show(card,v*.80);card.userData.yaw=-.12;const b=pop(D+2.6,t,.5)*(1-S(E-.9,E-.4,t));place(ask,-.10,.60,.5);show(ask,b*1.1);place(tick,.01,.52,.56);show(tick,pop(D+3.1,t,.4)*(1-S(E-.9,E-.4,t)));
  };
 }
};
