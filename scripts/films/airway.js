/* Choking: a person at the table suddenly cannot speak or cough and holds his throat. Inside, a small
   object closes the way of the air, the lungs get nothing. The goal of the project is that air reaches
   the lungs again. Someone next to him calls for help at once. General facts only. */
importScripts('/scripts/films/kit.js','/anatomy-kit.js','/chest-model.js');
const A=5.4,B=10.6,C=15.2,D=20.4,E=25.4;
self.film={
 name:'airway',tone:'deep',steps:[A,B-A,C-B,D-C,E-D],reach:3.4,exposure:1.06,light:{sun:2.7,sky:1.5,fill:1.2,rim:1.9,warm:0xffe6c4,above:0xf3ece0,below:0x5a4a3a},
 camera(t){
  self.way??=path([
   [0,-.02,1.02,.12,4.1,.12,-.78],[2.4,.05,1.10,.0,3.2,.10,-.36],[A-.7,.02,1.22,-.40,2.0,.06,-.10],
   [A+1.1,0,1.25,.1,4.2,.03,.10],[B-.3,0,1.25,.1,3.7,.05,.50],[C-.3,0,1.25,.1,3.9,.03,-.42],[D-.4,0,1.25,.1,4.0,.04,.42],
   [D+1.4,-.05,1.12,.12,3.9,.09,-1.30],[E-.8,-.05,1.10,.12,3.8,.10,-.98],[E,-.02,1.02,.12,4.1,.12,-.78]]);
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
  const eater=await man({shirt:0x3f6f8f,trousers:0x3a3f46,skin:0xc4936c,style:'side',beard:.3,face:{jaw:.3,cheek:.3}});scene.add(eater.root);const seat=chair(0x6b4a33);seat.position.set(0,0,-.68);scene.add(seat);
  const helper=await man({shirt:0xb9553f,trousers:0x3d4a59,skin:0xd0a27c,hair:0x2a1d16,figure:'woman',style:'tail',cut:'tee',shoes:0x7a5a46,face:{cheek:.6}});scene.add(helper.root);
  const spoon=group(null);put(new T.SphereGeometry(.020,24,12),metal(0xd5d9db,{roughness:.18,metalness:.9}),0,-.085,.02,spoon).scale.set(.8,.35,1.2);const stem=put(rbox(.008,.13,.004,.002),metal(0xd5d9db,{roughness:.18,metalness:.9}),0,-.03,.012,spoon);stem.rotation.x=.12;spoon.scale.setScalar(1/eater.K);eater.hand('R').add(spoon);spoon.position.set(PINCH[2],-PINCH[0]+.030,PINCH[1]-.012).multiplyScalar(1/eater.K);
  // The phone shows the number for emergencies in Viet Nam. Figures only.
  const dialling=(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#14323f');g.addColorStop(1,'#0a1a22');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='600 170px sans-serif';x.textAlign='center';x.fillText('115',w/2,h*.34);x.fillStyle='#ffffff22';for(let i=0;i<3;i++){x.beginPath();x.arc(w/2,h*.54,70+i*46,0,2*PI);x.fill()}icon(x,'heart',w/2,h*.54,96,'#ff6b57');x.fillStyle='#d93a30';x.beginPath();x.arc(w/2,h*.82,74,0,2*PI);x.fill();x.save();x.translate(w/2,h*.82);x.rotate(2.35);x.strokeStyle='#fff';x.lineWidth=20;x.lineCap='round';x.beginPath();x.arc(0,34,46,PI*1.18,PI*1.82);x.stroke();x.restore()};
  const own=give(helper,'L',device(sheet(585,1266,dialling)),INPALM,.95),big=device(sheet(585,1266,dialling),PHONE,{k:7.1});scene.add(big);

  /* The breathing body of the site: a figure of glass with the way of the air. */
  const data=await self.chestModel.load({}),chest=self.chestModel.make(T,data),holder=group(scene,chest.root);chest.root.position.set(0,1.62,0);chest.root.traverse(o=>{o.castShadow=false;o.receiveShadow=false;if(o.material)o.material.userData.env=true});
  const mark=halo(.20,0xffa03a,1.5,.014);mark.userData.area.visible=false;scene.add(mark);const spotOf=v3();
  const goal=badge('check','#1c9b74',.20);scene.add(goal);
  self.show=[holder,mark];
  self.anchors={thing:p=>p.copy(spotOf),lung:p=>holder.localToWorld(p.set(.36,-.42,.18)),goal:p=>goal.getWorldPosition(p),phone:p=>big.getWorldPosition(p),hands:p=>p.set(0,1.12,-.40)};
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
   if(helper.root.visible){const u=S(D+.4,D+1.2,t);helper.root.position.set(.70,0,-.44);helper.root.rotation.y=-1.85;
    // One hand on his shoulder, the phone at her ear.
    helper.pose({hands:{L:helper.arm('L',u,{at:[.094,1.462,.050],hold:INPALM,along:[-.06,1,.02],up:[.06,0,-1],pole:[.40,-1,.30],grip:'phone',keep:true}),R:helper.arm('R',u,{at:helper.here(v3(.150,1.110,-.640)),hold:[.080,0,.018],along:[.10,-.24,1],up:[1,.12,.0],pole:[-.9,-.9,-.1],grip:'flat'})},turn:.05,nod:.16,bow:.05})}
   // Inside the body.
   const m=pop(A+.05,t,.9)*(1-S(D-.3,D+.3,t));holder.visible=m>.01;
   if(holder.visible){place(holder,0,-.02,0);holder.scale.setScalar(max(.01,m)*.335);holder.rotation.y=c.turn*.35+.36*sin((t-A)*.55);
    const fall=S(A+1.4,A+2.9,t),free=S(C+.9,C+2.1,t),air=t<C?fall:1-free;
    chest.pose({time:t<C+1.6?t*1.0:(t-C-1.6)*1.15,open:1,glass:.55*S(A+.8,A+1.6,t),air,starve:S(B-.5,B+1.6,t)*(1-S(C+1.7,C+3.2,t)),calm:S(A+.6,A+1.3,t)});
    holder.updateMatrixWorld(true);chest.layers.thing.getWorldPosition(spotOf);mark.position.copy(spotOf);mark.quaternion.copy(camera.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(PI/2,0,0)));show(mark,pop(A+2.9,t,.5)*(1-S(C+.7,C+1.1,t))*(1+.10*sin(t*7)))}else mark.visible=false;
   place(goal,.60,.50,.4);show(goal,pop(C+2.4,t,.5)*(1-S(D-.4,D,t)));
   const p=pop(D+1.0,t,.6)*(1-S(E-.6,E-.15,t));place(big,.66,.02,.5);show(big,p*.76*(1+.008*sin(t*18)));
  };
 }
};
