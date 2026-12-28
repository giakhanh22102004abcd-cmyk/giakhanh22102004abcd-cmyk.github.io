/* Choking: a person at the table suddenly cannot speak or cough and holds his throat. Inside, a small
   object closes the way of the air, the lungs get nothing. The goal of the project is that air reaches
   the lungs again. Someone next to him calls for help at once. General facts only. */
importScripts('/scripts/films/kit.js','/anatomy-kit.js','/chest-model.js');
const A=5.4,B=10.6,C=15.2,D=20.4,E=25.4,P=D+2.35; // P: the cut from the phone in her hand to both of them
self.film={
 name:'airway',cut:P,tone:'deep',steps:[A,B-A,C-B,D-C,E-D],reach:3.4,exposure:1.06,light:{sun:2.7,sky:1.5,fill:1.2,rim:1.9,warm:0xffe6c4,above:0xf3ece0,below:0x5a4a3a},
 camera(t){
  self.way??=path([
   [0,-.02,1.02,.12,4.1,.12,-.78],[2.4,.05,1.10,.0,3.2,.10,-.36],[A-.7,.02,1.22,-.40,2.0,.06,-.10],
   // First the whole chest. Then close to the throat, where the object gets stuck. Then back, to see what that does to the lungs.
   [A+1.1,0,1.25,.1,4.2,.03,.10],[A+2.9,0,1.44,.13,2.30,.03,.50],[B-.6,0,1.46,.13,2.05,.04,.92],[B+1.3,0,1.25,.1,3.8,.04,.50],[C-.3,0,1.25,.1,3.9,.03,-.42],[D-.4,0,1.25,.1,4.0,.04,.42],
   ...(self.wide?.cx?.[0]>.6?[[P,-.10,1.10,.02,3.75,.09,-1.20],[E-.8,-.08,1.09,.06,3.75,.10,-.98]]:[[P,.20,1.08,-.26,3.25,.09,-1.20],[E-.8,.10,1.07,-.08,3.45,.10,-.98]]),[E,-.02,1.02,.12,4.1,.12,-.78]]);
  // Out of the body the film comes back to the phone in her hand, as she sees it herself.
  const x=S(D-.2,D+.6,t),real=pass===1?true:pass===2?false:x>.5;
  if(t>D-.2&&t<P&&real&&self.held){const u=(t-D+.2)/(P-D+.2);return {...held,far:mix(.47,.40,u*u*(3-2*u)),turn:held.turn+mix(-.05,.04,u)}}
  return way(t);
 },
 async build(scene){
  const room=await indoors(scene,{plate:0,power:1.0,wood:['#7a5b3e','#96734f','#684b31']}),hide=veil(scene,room.picture,{tone:.10,y:.24,tint:[.55,1.05,1.35]});
  const table=desk(1.5,.80,.74,{legs:0x5a4231});scene.add(table);
  const china=clay(0xf4f1ea,{roughness:.22,side:T.DoubleSide}),bowlOf=(r,h)=>put(new T.LatheGeometry([[0,.006],[r*.45,.004],[r*.55,.02],[r*.86,h*.55],[r,h],[r*.96,h],[r*.80,h*.52],[r*.5,.03],[0,.026]].map(p=>new T.Vector2(...p)),64),china,0,0,0);
  const bowl=group(scene,bowlOf(.085,.068));bowl.position.set(.02,.74,-.12);
  const rice=put(new T.SphereGeometry(.070,40,14,0,2*PI,0,PI/2),clay(0xfbf8ee,{roughness:.8}),0,.046,0,bowl);rice.scale.y=.42;
  const dish=group(scene,bowlOf(.13,.030));dish.position.set(-.30,.74,-.04);for(let i=0;i<9;i++){const m=put(rbox(.04,.022,.032,.009),clay([0xa65b2c,0x8f4a22,0xc27a3c][i%3],{roughness:.5}),.07*cos(i*2.4)*sqrt(i/9),.034+.004*(i%2),.07*sin(i*2.4)*sqrt(i/9),dish);m.rotation.y=i}
  const greens=group(scene,bowlOf(.11,.032));greens.position.set(.33,.74,-.02);for(let i=0;i<16;i++){const m=put(new T.SphereGeometry(.03,14,8),clay([0x3f8f3a,0x5ea845,0x2f7431][i%3],{roughness:.6}),.06*cos(i*2.4)*sqrt(i/16),.04,.06*sin(i*2.4)*sqrt(i/16),greens);m.scale.set(1,.45,.6);m.rotation.set(i,i*2,0)}
  const cup=group(scene);put(new T.CylinderGeometry(.034,.028,.10,36,1,true),new T.MeshStandardMaterial({color:0xdff2f5,transparent:true,opacity:.35,roughness:.08,side:T.DoubleSide}),0,.05,0,cup);put(new T.CylinderGeometry(.030,.027,.065,30),new T.MeshStandardMaterial({color:0xbfe6ee,transparent:true,opacity:.5,roughness:.1}),0,.036,0,cup);cup.position.set(.20,.74,-.22);
  const eater=await man({who:'blue'});scene.add(eater.root);const seat=chair(0x6b4a33);seat.position.set(0,0,-.68);scene.add(seat);
  const helper=await man({who:'helper'});scene.add(helper.root);
  const spoon=group(null);put(new T.SphereGeometry(.020,24,12),metal(0xd5d9db,{roughness:.18,metalness:.9}),0,-.085,.02,spoon).scale.set(.8,.35,1.2);const stem=put(rbox(.008,.13,.004,.002),metal(0xd5d9db,{roughness:.18,metalness:.9}),0,-.03,.012,spoon);stem.rotation.x=.12;spoon.scale.setScalar(1/eater.K);eater.hand('R').add(spoon);spoon.position.set(PINCH[2],-PINCH[0]+.030,PINCH[1]-.012).multiplyScalar(1/eater.K);
  // The phone shows the number for emergencies in Viet Nam. Figures only.
  // Before the call: the number and the keys. After it: the number, and how long the call has lasted.
  const dialling=(x,w,h,k=0)=>{
   const u=w/390,mid=w/2;x.fillStyle=k<1?'#f4f6f7':'#12303c';x.fillRect(0,0,w,h);statusBar(x,w,h,{time:'19:24',ink:k<1?'#1d2529':'#eef5f6'});x.textAlign='center';x.textBaseline='middle';
   const phone=(cx,cy,r,back,turn)=>{x.fillStyle=back;x.beginPath();x.arc(cx,cy,r,0,2*PI);x.fill();x.save();x.translate(cx,cy);x.rotate(turn);x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=r*.24;x.beginPath();x.arc(0,r*.42,r*.62,PI*1.20,PI*1.80);x.stroke();for(const s of [-1,1]){x.beginPath();x.moveTo(s*r*.42,-r*.05);x.lineTo(s*r*.52,r*.10);x.lineWidth=r*.30;x.stroke()}x.restore()};
   if(k<1){x.fillStyle='#14191c';x.font=`300 ${64*u}px Inter,Arial,sans-serif`;x.fillText('115',mid,h*.235);
    '123456789*0#'.split('').forEach((d,i)=>{const cx=mid+(i%3-1)*98*u,cy=h*.375+floor(i/3)*82*u;x.fillStyle='#e2e8ea';x.beginPath();x.arc(cx,cy,34*u,0,2*PI);x.fill();x.fillStyle='#14191c';x.font=`400 ${31*u}px Inter,Arial,sans-serif`;x.fillText(d,cx,cy+(d==='*'?6:1)*u)});
    phone(mid,h*.825,36*u*(k>.5?.90:1),k>.5?'#16803f':'#22a955',-2.35)}
   else{const y=h*.615;x.fillStyle='#ffffff14';for(let i=0;i<3;i++){x.beginPath();x.arc(mid,y,(48+i*22+5*sin(k*9))*u,0,2*PI);x.fill()}icon(x,'heart',mid,y,66*u,'#ff6b57');x.fillStyle='#fff';x.font=`300 ${72*u}px Inter,Arial,sans-serif`;x.fillText('115',mid,h*.185);x.fillStyle='#b9d3da';x.font=`400 ${25*u}px Inter,Arial,sans-serif`;x.fillText('00:0'+min(9,floor(k-1)),mid,h*.262);phone(mid,h*.835,36*u,'#d93a30',0)}
  };
  const own=give(helper,'L',device(sheet(780,1688,dialling)),INPALM);

  /* The breathing body of the site: a figure of glass with the way of the air. */
  const data=await self.chestModel.load({}),chest=self.chestModel.make(T,data),holder=group(scene,chest.root);chest.root.position.set(0,1.62,0);chest.root.traverse(o=>{o.castShadow=false;o.receiveShadow=false;if(o.material)o.material.userData.env=true});
  // Towards the skull the neck bones fade. Here they fade into the room behind them, on the site into the page.
  Object.assign(chest.layers.spine.material,{transparent:true,premultipliedAlpha:true});
  const mark=halo(.20,0xffa03a,1.5,.014);mark.userData.area.visible=false;scene.add(mark);const spotOf=v3();
  const goal=badge('check','#1c9b74',.20);scene.add(goal);
  /* To try: the visitor lets the object fall as far as the windpipe or into one of its two main branches. What lies
     behind it gets no air, the rest goes on breathing. General anatomy: in adults the right branch is wider and steeper,
     so that things more often come to lie there (StatPearls, NBK499941). */
  const PIPE=[[-.005,-.69,.245],[-.005,-1.25,.139],[-.005,-1.76,.004]],DEEP={windpipe:{way:PIPE.slice(0,2),stop:.862},right:{way:[...PIPE,[-.165,-2.03,-.075]],left:0},left:{way:[...PIPE,[.205,-2.09,-.095]],right:0}},SAY={
   windpipe:['Chặn kín khí quản: cả hai lá phổi không nhận được khí.','The windpipe is closed: neither lung gets air.'],
   right:['Chặn kín phế quản phải: phổi phải không nhận khí, phổi trái vẫn thở. Ở người lớn, nhánh phải rộng và dốc hơn nên vật hay rơi vào đây.','The right main bronchus is closed: the right lung gets no air, the left one still breathes. In adults the right branch is wider and steeper, so things fall into it more often.'],
   left:['Chặn kín phế quản trái: phổi trái không nhận khí, phổi phải vẫn thở.','The left main bronchus is closed: the left lung gets no air, the right one still breathes.']};let place3=null;const spot3=v3();
  for(const q of Object.values(DEEP))q.path=new T.CatmullRomCurve3(q.way.map(p=>v3(...p)));
  if(orbit)self.act=key=>{place3=key&&DEEP[key];return key&&{from:B+1.5,run:8.8,bare:true,say:SAY[key]}};
  self.show=[holder,mark];
  self.anchors={thing:p=>p.copy(spotOf),lung:p=>holder.localToWorld(p.set(.36,-.42,.18)),goal:p=>goal.getWorldPosition(p),phone:p=>own.getWorldPosition(p),hands:p=>p.set(0,1.12,-.40)};
  // How she stands behind him. First she dials with both hands, then she talks into the phone before her and has a hand on his shoulder.
  const held1=helper.read('L',1,{grip:'side'}),dials=(press,off=0)=>({hands:{L:held1,R:between(helper.tap('R',onGlass(held1,-.008,-.0320,.0012+.020*(1-press)),[.36,.02,.90],[.78,.56,.12]),helper.arm('R',0,{at:[-.3,.9,.1],face:[1,0,0],up:[0,0,1]}),off)},turn:.06,nod:.40,bow:.05});
  const behind=()=>{helper.root.position.set(.62,0,-.46);helper.root.rotation.y=-1.85};
  behind();helper.pose(dials(1));self.held=onto(own,{side:.0,over:.12,dx:-.010,dy:-.002,frame:{wide:{cx:.70,cy:.50,zoom:1},square:{cx:.52,cy:.48,zoom:1.02}}});self.subject=[helper.root];
  return (t,i,c)=>{
   aim(c);const inside=dissolve(S(A-.15,A+.9,t)*(1-S(D-.2,D+.6,t))),after=t>D-.1&&t<E-.02;hide(inside,c,-.65);const real=inside<.985;if(self.wide)room.ground.visible=real;
   for(const o of [table,bowl,dish,greens,cup,seat,eater.root])o.visible=real;helper.root.visible=real&&after;
   // He eats, stops, and both hands go to the throat.
   const choke=after?1:S(2.5,3.1,t),bite=after?0:max(0,sin((t-.1)*2.6))*(1-choke),w=.006*sin(t*24)*choke;
   eater.feel({smile:.3*(1-choke)-.35*choke,worry:choke,open:max(.6*bite**4,(.34+.05*sin(t*7))*choke)});helper.feel({smile:-.2,worry:1},hump(D+1.3,D+1.5,E-.6,E-.4,t));
   eater.root.position.set(0,0,-.62);spoon.visible=choke<.3;
   // The sign that everyone uses: both hands at the throat, one over the other.
   const lean=mix(.08+.10*bite,.13,choke),dip=[.02,.815,.47],lips=[.0,1.215,.215],spoonful=eater.arm('R',1,{at:[0,1,2].map(i=>mix(dip[i],lips[i],bite)),hold:[PINCH[0]+.055,PINCH[1]+.008,PINCH[2]],along:[mix(.40,.72,bite),mix(-.55,.16,bite),mix(.62,-.52,bite)],up:[mix(-.35,.10,bite),mix(.75,.95,bite),mix(.45,.20,bite)],pole:[-.95,-.7,-.1],grip:'pinch'});
   const throat=(k,y,z)=>{const s=k==='L'?1:-1;return eater.arm(k,1,{at:[s*.004,1.128+y+w,.112+z],hold:[.088,.018,.016],along:[-s*1,.30,-.16],up:[s*.16,1,.12],pole:[s*1,-.55,.05],grip:['wrap','hold',.35]})};
   eater.pose(sit({bow:lean+.02*sin(t*5)*choke,nod:mix(.16+.06*bite,-.10,choke),turn:.05*sin(t*3.1)*choke,hands:{L:between(eater.arm('L',1,{at:[.17,.775,.40],along:[-.45,-.06,1],up:[-1,.10,-.3],pole:[.8,-.7,-.2],grip:'rest'}),throat('L',-.010,.030),choke),R:between(spoonful,throat('R',.004,.0),choke)}}));
   if(helper.root.visible){behind();
    if(t<P&&t>D-1){const press=hump(D+.75,D+1.0,D+1.08,D+1.3,t);own.userData.map.redraw(t<D+1.12?min(.9,press):1+max(0,t-D-1.12));helper.pose(dials(press,S(D+1.3,D+1.9,t)))}
    else{own.userData.map.redraw(2+max(0,t-P));helper.pose({hands:{L:helper.read('L',1,{at:[.085,1.33+.004*sin(t*2.1),.31],look:.42,grip:'side'}),R:helper.arm('R',mix(.55,1,S(P-.1,P+.5,t)),{at:helper.here(v3(.150,1.110,-.640)),hold:[.080,0,.018],along:[.10,-.24,1],up:[1,.12,.0],pole:[-.9,-.9,-.1],grip:'flat'})},turn:.10,nod:.22,bow:.05})}}
   // Inside the body.
   const m=t>D-1&&inside<.5?0:pop(A+.05,t,.9); // at the end the picture of the body gives way to the phone as a wholeholder.visible=m>.01;
   if(holder.visible){holder.position.set(0,1.23,.1);holder.scale.setScalar(max(.01,m)*.335);holder.rotation.y=c.turn*.35+.36*sin((t-A)*.55);
    const fall=S(A+1.4,A+2.9,t),free=S(C+.9,C+2.1,t),air=t<C?fall:1-free;
    chest.pose({time:t<C+1.6?t*1.0:(t-C-1.6)*1.15,open:1,glass:.55*S(A+.8,A+1.6,t),air,starve:S(B-.5,B+1.6,t)*(1-S(C+1.7,C+3.2,t)),calm:S(A+.6,A+1.3,t)});
    if(place3){ // the fall, then two breaths
     const {path:way4,stop=9,right=1,left=1}=place3,u=clamp((self.clock-.15)/1.05),shut=S(1.15,1.6,self.clock);way4.getPoint(u*u*(3-2*u),spot3);holder.rotation.y=c.turn;
     chest.pose({time:self.clock+1.2,open:1,glass:.55,air:shut,starve:S(1.4,3.4,self.clock),calm:1,right,left,stop:stop>1?3:stop,deep:right*left<1?.115:-1,spot:spot3});if(right*left<1)chest.state.half.value=1}
    holder.updateMatrixWorld(true);chest.layers.thing.getWorldPosition(spotOf);mark.position.copy(spotOf);mark.quaternion.copy(camera.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(PI/2,0,0)));mark.userData.line.material.depthTest=!place3;show(mark,place3?.5*S(1.1,1.5,self.clock)*(1+.06*sin(self.clock*5)):pop(A+2.9,t,.5)*(1-S(C+.7,C+1.1,t))*(1+.10*sin(t*7))*mix(.62,1,S(2.3,3.8,c.far)))}else mark.visible=false;
   place(goal,.60,.50,.4);show(goal,pop(C+2.4,t,.5)*(1-S(D-.4,D,t)));
  };
 }
};
