/* Searching a long PDF: a rule hides somewhere in a thick handbook. The tool takes the pages apart and
   notes which words stand on which page, ranks the passages for a question, and opens the very page, so
   that the reader can check it. The question and the answer are those of the project's own handbook. */
importScripts('/scripts/films/kit.js');
const A=5.2,B=10.4,C=14.6,D=19.8,E=25.8;
self.film={
 name:'pdf',tone:'teal',steps:[A,B-A,C-B,D-C,E-D],reach:3.4,exposure:1.04,light:{sun:2.6,sky:1.35,fill:1.15,rim:2.0,warm:0xffe2b8,above:0xefe6d6,below:0x5a4632},
 camera(t){
  self.way??=path([
   [0,0,1.05,.05,4.2,.14,-.70],[2.6,.0,1.08,.0,3.3,.16,-.30],[A-.5,.0,1.02,.05,2.9,.24,.0],
   [A+1.6,0,1.30,.0,4.7,.12,.35],[B-.3,0,1.30,.0,4.7,.16,1.25],[C-.3,0,1.28,.0,4.3,.06,1.62],[D-.4,0,1.28,.0,4.3,.09,2.35],
   [D+1.6,.06,1.12,.05,3.9,.12,5.05],[E-1.0,.08,1.12,.05,3.7,.12,5.36],[E,0,1.05,.05,4.2,.14,2*PI-.70]]);
  return way(t);
 },
 async build(scene){
  const picture=await libraryPlate(),room=await indoors(scene,{picture,floorAt:.727,power:1.0,wood:['#6d4a30','#87603f','#573a25']}),hide=veil(scene,picture,{tone:.16,y:.2,tint:[1.05,1,.9]});
  const table=desk(1.6,.80,.74,{legs:0x2a2522});scene.add(table);
  const [answer,start]=await Promise.all(['04','01'].map(n=>photoOf('/scripts/films/ui/pdf-'+n+'.webp'))),pc=laptop(texture(crop(answer,[0,0,1200,745],1300)));pc.position.set(.34,.74,-.04);pc.rotation.y=PI-.22;scene.add(pc);
  const reader=await man({shirt:0x7a4a3a,trousers:0x343c46,skin:0xc6966e,hair:0x20150f,style:'side',cut:'long',glasses:true,beard:.45,face:{long:.3,jaw:.2}});scene.add(reader.root);const seat=chair(0x4a3a30);seat.position.set(0,0,-.70);scene.add(seat);
  const lampOf=group(scene);lampOf.position.set(-.62,.74,-.22);{const m=metal(0xb98d4a,{roughness:.25,metalness:.85});put(new T.CylinderGeometry(.075,.085,.02,40),m,0,.01,0,lampOf);put(new T.CylinderGeometry(.009,.009,.34,14),m,0,.18,0,lampOf);put(new T.CylinderGeometry(.075,.13,.12,48,1,true),clay(0x1f6b52,{side:T.DoubleSide,roughness:.3}),0,.38,0,lampOf);put(ball3(.04,20),lit(0xffe6b8,1.5),0,.355,0,lampOf)}
  const cup=mug(0xd9c9a8);cup.position.set(.68,.74,.18);scene.add(cup);
  // Three piles of paper and the handbook, open in front of him.
  const pile=(x,z,n,r)=>{const g=group(scene);g.userData.pile=true;g.position.set(x,.74,z);for(let i=0;i<n;i++){const m=put(new T.BoxGeometry(.21,.0035,.297),clay(i%5?0xf2efe6:0xe3ddcc,{roughness:.9}),.006*sin(i*2.1),.002+i*.0037,.006*cos(i*1.7),g);m.rotation.y=.05*sin(i*1.3)+r}return g};
  pile(-.40,.12,34,.2);pile(.62,-.12,20,-.3);
  const book=group(scene);book.position.set(-.06,.742,.10);book.rotation.y=PI;const faces=[1,2,3,4,5,6].map(n=>written(420,594,{seed:n}));
  put(rbox(.46,.012,.31,.004),clay(0x7a2f2a),0,.006,0,book);
  const half=(s,map)=>{const g=new T.PlaneGeometry(.215,.29,16,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getX(i)/.215+.5);p.setZ(i,.030*max(0,sin(PI*clamp((s>0?u:1-u)*1.12)))**.7+.006)}g.computeVertexNormals();const m=put(g,new T.MeshStandardMaterial({map,roughness:.9,side:T.DoubleSide}),s*.1085,.014,0,book);m.rotation.x=-PI/2;return m};half(-1,faces[0]);half(1,faces[1]);
  const leafTurn=group(book);leafTurn.position.set(0,.036,0);const turnPage=put(new T.PlaneGeometry(.215,.29),new T.MeshStandardMaterial({map:faces[2],roughness:.9,side:T.DoubleSide}),.1075,0,0,leafTurn);turnPage.rotation.x=-PI/2;

  /* The pages, taken apart: they circle round the viewer's point, and the words that matter light up. */
  const N=26,hits=[4,11,17,22],best=11;
  const pageOf=i=>sheet(300,424,(x,w,h,glow=0)=>{x.fillStyle='#fbfaf5';x.fillRect(0,0,w,h);let y=34;pill(x,30,y,150+40*sin(i),13,'#3c4a52',3);y+=32;for(let r=0;r<20;r++){let a=30;const end=r%6===5?150:270;let k=0;while(a<end-14){const len=min(end-a,14+26*abs(sin(i*7.1+r*3.3+k*1.9))),key=glow&&hits.includes(i)?(i===best?(r*7+k*3)%11<2:(r*7+k*3)%23===0):glow&&(r*5+k*7+i*3)%31===0;pill(x,a,y,len,8,key?(hits.includes(i)?'#f0a500':'#6fc3b0'):'#aab2b5',2);if(key&&hits.includes(i)){x.globalAlpha=.35;pill(x,a-3,y-4,len+6,16,'#ffd84a',4);x.globalAlpha=1}a+=len+7;k++}y+=r%6===5?24:16.5}});
  const maps=Array.from({length:N},(_,i)=>pageOf(i)),pages=maps.map(map=>{const g=new T.Group(),m=put(new T.PlaneGeometry(.30,.424),new T.MeshStandardMaterial({map,roughness:.85,side:T.DoubleSide}),0,0,0,g);put(new T.PlaneGeometry(.30,.424),clay(0xf4f1e8),0,0,-.002,g).rotation.y=PI;g.traverse(o=>{o.castShadow=false});scene.add(g);return g});let lit2=false;
  // The question, typed letter by letter, as in the app.
  const query='hoàn ứng',asking=card(1.30,.22,sheet(1300,220,(x,w,h,n=0)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);icon(x,'search',96,h/2,86,'#2146b8');words(x,query.slice(0,n),176,h/2+30,86,'#1a2438',600);if(n<query.length||1){x.font='600 86px "DejaVu Sans","Liberation Sans",sans-serif';const q=x.measureText(query.slice(0,n)).width;x.fillStyle='#2146b8';x.fillRect(184+q,h/2-44,7,88)}pill(x,w-250,36,214,h-72,'#2146b8',26);icon(x,'search',w-143,h/2,74,'#fff')}),{r:.06,thick:.03});scene.add(asking);let typed=-1;
  const medals=['1','2','3'].map((n,i)=>{const g=card(.15,.15,sheet(150,150,(x,w)=>{x.fillStyle=['#e9a417','#9fb0b8','#b98052'][i];x.fillRect(0,0,w,w);x.fillStyle='#fff';x.font='700 104px "DejaVu Sans",sans-serif';x.textAlign='center';x.fillText(n,w/2,w/2+38)}),{r:.075});scene.add(g);return g}),bars=[0,1,2].map(i=>{const m=put(rbox(.30,.05,.03,.012),clay([0xe9a417,0x9fb0b8,0xb98052][i]),0,0,0,scene);m.castShadow=false;return m});
  const found=tablet(texture(crop(answer,[380,150,760,690],1100)),1.10,1.0);scene.add(found);const own=paper(written(420,594,{seed:7,mark:[9,11]}),.21,.297);own.scale.setScalar(1/reader.K);reader.hand('L').add(own);own.position.set(.02,-.17,.09);own.rotation.y=PI;
  const same=badge('check','#1f8f6c',.20);scene.add(same);const o1=new T.Object3D(),o2=new T.Object3D(),order=[best,4,17];
  return (t,i,c)=>{
   aim(c);reader.feel({smile:t>D?.4+.6*S(D+2.4,D+3.0,t):.1,worry:t<A+1?S(1.8,2.6,t):0});const away=dissolve(S(A+.3,A+1.1,t)*(1-S(D-.1,D+.6,t)));hide(away,c,-1.35);const real=away<.985,back=t>D-.2&&t<E-.02;
   for(const o of [table,pc,reader.root,seat,lampOf,cup,book])o.visible=real;scene.children.forEach(o=>{if(o.userData.pile)o.visible=real});
   // He leafs through the handbook and does not find the rule.
   const flip=((t*.9)%1),f=t<A?S(.15,.85,flip):0;leafTurn.rotation.z=f*PI*.98;leafTurn.visible=t<A+.2&&flip>.12&&flip<.88;
   reader.root.position.set(-.04,0,-.62);own.visible=back;
   if(!back){const scratch=S(2.6,3.2,t)*(1-S(4.4,5,t));reader.pose(sit({nod:.42-.12*scratch,bow:.16,turn:.10*sin(t*1.3),hands:{R:{at:[mix(mix(-.12,.14,f),-.13,scratch),mix(.80+.06*sin(PI*f),1.27,scratch),mix(.62,.12,scratch)],pole:[-.8,mix(-.6,-.35,scratch),-.3],point:scratch>.2?[.25,.8,.05]:undefined},L:{at:[.20,.79,.60],pole:[.7,-.6,-.4]}}}))}
   else{const u=S(D+.6,D+1.4,t),look2=S(D+2.4,D+3,t)*(1-S(D+4.0,D+4.6,t));reader.pose(sit({nod:mix(.28,.20,look2),bow:.10,turn:mix(.24,-.10,look2),hands:{L:{at:[mix(.20,.15,u),mix(.80,.98,u),mix(.55,.42,u)],pole:[.8,-.8,-.2],point:[-.05,.75,.45],roll:.4},R:{at:[-.22,.80,.52],pole:[-.7,-.6,-.4]}}}))}
   // The pages leave the book and circle.
   const loose=t>A-.1&&t<D+.5;if(!lit2&&t>B-1.9||lit2&&t<=B-1.9){lit2=t>B-1.9;maps.forEach(m=>m.redraw(lit2?1:0))}
   pages.forEach((g,n)=>{const out2=Q(A+.05+n*.045,A+1.5+n*.045,t),rank=order.indexOf(n),pick=Q(C+.5,C+1.5,t),end=S(D-.35,D+.25,t);g.visible=loose&&out2>.001&&end<1;if(!g.visible)return;
    const a=n/N*2*PI+(t-A)*.42,ring=n%2,rr=1.45,y=.30-.52*ring+.05*sin(t*1.3+n);
    o1.position.set(look.x+rr*cos(a),look.y+y,look.z+rr*sin(a));o1.rotation.set(0,PI/2-a,0);if(rank>=0){place(o2,[0,-.62,.62][rank],[-.02,-.12,-.16][rank],[.55,.35,.35][rank]);o2.quaternion.copy(camera.quaternion);o1.position.lerp(o2.position,pick);o1.quaternion.slerp(o2.quaternion,pick)}
    g.position.set(-.06,.80,.10).lerp(o1.position,out2);g.quaternion.setFromEuler(new T.Euler(-PI/2,0,0)).slerp(o1.quaternion,out2);const far=rank<0?mix(1,.0,pick):mix(1,[1.75,1.35,1.35][rank],pick);g.scale.setScalar(max(.001,mix(.7,1,out2)*far*(1-end)))});
   // The question.
   const q=pop(B+.1,t,.6)*(1-S(D-.4,D+.1,t)),n=min(query.length,max(0,floor((t-B-1.0)/.17)));if(n!==typed){typed=n;asking.userData.map.redraw(n)}place(asking,0,mix(0,.62,Q(C-.1,C+.8,t)),mix(1.6,.75,Q(C-.1,C+.8,t)));show(asking,q*mix(.70,.72,Q(C-.1,C+.8,t)));
   medals.forEach((g,k)=>{place(g,[0,-.62,.62][k]-[.27,.21,.21][k],[.40,.18,.14][k],.66);show(g,pop(C+1.5+k*.35,t,.45)*(1-S(D-.35,D+.1,t)))});
   bars.forEach((m,k)=>{const v=[1,.55,.38][k]*S(C+1.7+k*.35,C+2.5+k*.35,t);place(m,[0,-.62,.62][k],[-.47,-.47,-.51][k],.56);m.quaternion.copy(camera.quaternion);m.visible=v>.01&&t<D-.1;m.scale.set(max(.01,v*[1.7,1.35,1.35][k]),1,1)});
   // The page itself, next to his own copy.
   const v=pop(D+.9,t,.6)*(1-S(E-.9,E-.4,t));place(found,.62,.14,.55);show(found,v*.74);found.userData.yaw=-.12;place(same,.20,.52,.62);show(same,pop(D+3.3,t,.45)*(1-S(E-.9,E-.4,t)));
  };
 }
};
