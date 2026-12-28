/* Health record: a member of the medical staff enters a record. Three hundred wooden boards, one for every decision
   tree, let it fall as a ball through their questions. What the boards say is added up on a scale, and the needle
   passes the mark from which someone should be looked at. Then every reason lies on the scale by itself: red
   weights push the needle up, green balloons lift it down. The staff compare the reasons with the record and invite
   this person first. Score, marks, reasons and screens are those of sample record 0142 of the project. */
importScripts('/scripts/films/kit.js','/scripts/films/clinic.js');
const A=5.2,B=10.6,C=15,D=21,E=26.6,CUTS=[A,B,D],P=D+2.55; // P: the cut from the tablet in the hand to both people
/* Four scenes: the consulting room, the wall with three hundred boards, the scale, the consulting room again. */
const WX=25,WY=12,BW=.170,BH=.205,PX=.188,PY=.226,WR=7,WALL2=v3(0,1.62,-2.2); // the wall: columns, rows, one board, the pitch, its bend
// While the record is entered, the one who writes stays in view and her record stands beside her, on phones below her.
const UPRIGHT=self.wide&&self.wide.cx[0]<.6,LAY=UPRIGHT?{k:1.16,x:-.456,y:-.24}:{k:.90,x:.03,y:.0};
const clinic=path([[0,-.12,1.02,.05,4.5,.14,-.72],...(UPRIGHT?[[1.6,.06,.98,.08,3.9,.16,-.40],[2.9,.52,.68,.10,3.25,.19,-.08],[A-.5,.57,.66,.10,3.1,.17,.08],[A+1.2,.57,.66,.10,3.05,.17,.16]]
 :[[1.6,.08,1.02,.08,3.9,.16,-.40],[2.9,.57,1.06,.10,3.25,.15,-.08],[A-.5,.63,1.10,.10,3.1,.14,.08],[A+1.2,.63,1.12,.10,3.0,.13,.16]]),
 [D-.3,.04,1.20,1.42,4.2,.06,4.75],[D+1.5,.04,1.20,1.42,4.1,.06,4.95],[E-1.1,.04,1.20,1.42,3.9,.06,5.35],[E,-.12,1.02,.05,4.5,.14,2*PI-.72]]);
const boards=path([[A-.2,WALL2.x-.050,WALL2.y+.004,WALL2.z,.90,.02,-.30],[A+.9,WALL2.x-.036,WALL2.y+.004,WALL2.z,.78,.02,-.16],[A+2.5,WALL2.x-.030,WALL2.y-.004,WALL2.z,.74,.03,.10],[A+4.0,WALL2.x+.02,WALL2.y+.113,WALL2.z+.12,7.55,.03,.10],[B+.7,WALL2.x,WALL2.y+.113,WALL2.z+.12,7.25,.02,.0]]);
const counter=path([[B-.2,.0,1.13,.02,2.15,.10,-.34],[B+1.2,.0,1.11,.02,1.95,.08,-.12],[C-.3,.0,1.11,.02,1.86,.08,.12],[C+.9,.02,1.20,.02,2.40,.10,.20],[C+3.0,.02,1.255,.02,2.78,.08,.02],[C+4.4,.45,1.27,.02,3.10,.07,-.12],[D+.7,.47,1.27,.02,3.04,.07,-.20]]);
// On the first screen the page itself names the reasons, so the view stays close to the scale.
const near=path([[B-.2,.0,1.13,.02,2.15,.10,-.34],[B+1.2,.0,1.11,.02,1.95,.08,-.12],[C-.3,.0,1.11,.02,1.86,.08,.12],[C+.9,.02,1.19,.02,2.28,.10,.20],[C+3.0,.02,1.235,.02,2.50,.08,.02],[C+4.4,.02,1.24,.02,2.46,.07,-.12],[D+.7,.02,1.24,.02,2.40,.07,-.20]]);
const sceneAt=t=>{for(const [i,c] of CUTS.entries()){if(t<c-.1)return [i,0];if(t<c+.6)return [i,S(c-.1,c+.6,t)]}return [3,0]};
self.film={
 name:'health',cut:P,tone:'teal',steps:[A,B-A,C-B,D-C,E-D],reach:3.4,exposure:1.08,light:{sun:2.6,sky:1.5,fill:1.2,rim:1.9,warm:0xfff1dd,above:0xe9f1f0,below:0x5a5248,cool:0xd3e4ee},
 camera(t){const [i,x]=sceneAt(t),n=x?pass===1?i:pass===2?i+1:x>.5?i+1:i:i;
  // After the scale comes the tablet, as the one who holds it sees it.
  if(n===3&&t<P&&self.held){const u=(t-D+.1)/(P-D+.1);return {...held,far:mix(.56,.50,u*u*(3-2*u)),turn:held.turn+mix(-.04,.04,u)}}
  if(n===0&&self.wide){const q=S(1.4,2.9,t);return {...clinic(t),frame:{square:{cx:.58,cy:mix(.46,.44,q),zoom:mix(1.52,1.35,q)},wide:{cx:mix(.64,.625,q),cy:.44,zoom:mix(1.12,1.17,q)}}}}
  return [clinic,boards,self.wide||self.trial?near:counter,clinic][n](t)},
 async build(scene){
  await useInter();
  const room=await indoors(scene,{picture:await behind('clinic',clinicPlate),floorAt:ROOM.floorAt,power:1,tiles:CLINIC_TILES,ground:0xb4b1a8,feet:true}),hide=veil(scene,room.picture,{tone:.20,y:.2,tint:[.55,1,1.05]}),beyond=veil(scene,room.picture,{tone:.86,part:[.10,.385,.50]});
  const shot=await photoOf('/scripts/films/ui/health-08.webp'),why=texture(crop(shot,[634,12,684,612],1100)),answer=texture(crop(shot,[124,12,490,282],980)),both=texture(crop(shot,[112,8,1212,740],1212));
  const table=desk(1.6,.78,.74,{legs:0x3b4a50});scene.add(table);
  const pc=laptop(both);pc.position.set(.16,.74,.02);pc.rotation.y=PI-.05;scene.add(pc);const cup=mug(0x2b7f86);cup.position.set(.62,.74,.18);scene.add(cup);const pot=potPlant(.7);pot.position.set(.66,.74,-.20);scene.add(pot);
  const form=sheet(620,877,(x,w,h)=>{x.fillStyle='#fdfcf8';x.fillRect(0,0,w,h);x.fillStyle='#0d5f66';x.fillRect(0,0,w,74);pill(x,40,26,250,22,'#e9f6f5',4);icon(x,'heart',w-60,37,44,'#e9f6f5');for(let i=0;i<19;i++){const y=112+i*39.5,yes=[0,3,4,10].includes(i);pill(x,40,y,150+90*abs(sin(i*7.7)),12,'#7c8a8f',4);pill(x,330,y,60+70*abs(sin(i*3.1)),12,'#b9c3c6',4);x.lineWidth=3;x.strokeStyle='#8c999d';x.strokeRect(540,y-6,24,24);if(yes){x.fillStyle='#d8452f';x.fillRect(541,y-5,22,22)}icon(x,yes?'check':'cross',552,y+6,yes?22:15,yes?'#fff':'#aab4b7')}});
  const record=paper(form);scene.add(record);record.children[0].castShadow=true;
  const nurse=await man({who:'doctor'});scene.add(nurse.root);
  nurse.pose(sit());const had=new Set(),scope=[];nurse.root.traverse(o=>had.add(o));if(nurse.figure)scope.push(nurse.figure.things);else stethoscope(nurse);nurse.root.traverse(o=>{if(o.isMesh&&!had.has(o))scope.push(o)});
  const guest=await man({who:'patient'});scene.add(guest.root);
  const c1=chair(0x2f5d66),c2=chair(0x3a4348);c1.position.set(.14,0,-.68+nurse.closer);c2.position.set(-1.12,0,.34);c2.rotation.y=1.25;scene.add(c1,c2);

  /* Nineteen answers leave the form. Four of them will push the score up. */
  // One disc for every answer the project really asks for: age, sex, build, eight illnesses, smoking, alcohol, exercise and
  // five measurements of the air where the person lives. The four red ones will push the score up.
  const MARK={
   build:'M5.6 3.5h12.8a2.1 2.1 0 0 1 2.1 2.1v12.8a2.1 2.1 0 0 1-2.1 2.1H5.6a2.1 2.1 0 0 1-2.1-2.1V5.6a2.1 2.1 0 0 1 2.1-2.1zM6.4 10.6a5.7 5.7 0 0 1 11.2 0h-4.2l-1.2-3-1.3.5 1 2.5z',
   sugar:'M6 2.6h12a1.8 1.8 0 0 1 1.8 1.8v11.2a5 5 0 0 1-5 5H9.2a5 5 0 0 1-5-5V4.4A1.8 1.8 0 0 1 6 2.6zM7 5.4h10v5.4H7zM12 13.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
   attack:'M12 20.4C5 15.4 2.6 12 2.6 8.6 2.6 5.8 4.8 4 7.2 4c2 0 3.7 1 4.8 2.8C13.1 5 14.8 4 16.8 4c2.4 0 4.6 1.8 4.6 4.6 0 3.4-2.4 6.8-9.4 11.8zM13 7.2 8.6 12.9h2.7l-1 4.1 4.7-6h-2.8z',
   kidneys:'M8.2 4.2c2.2 0 3.3 1.7 2.7 3.6-.4 1.3-1.3 2-1.3 3.9 0 2 .9 2.6 1.3 4 .6 2-.6 3.9-2.8 3.9-3.3 0-5.3-3.6-5.3-7.7s2-7.7 5.4-7.7zM15.8 4.2c-2.2 0-3.3 1.7-2.7 3.6.4 1.3 1.3 2 1.3 3.9 0 2-.9 2.6-1.3 4-.6 2 .6 3.9 2.8 3.9 3.3 0 5.3-3.6 5.3-7.7s-2-7.7-5.4-7.7z',
   lungs:'M11.2 2.8h1.6v8.4h-1.6zM8.9 7.2c-1.4-.6-2.5.3-3.3 1.8C4.1 12 3 15.5 3 18.4c0 1.7 1.1 2.4 2.6 2.1l2.6-.6c1.2-.3 1.8-1.1 1.8-2.4V14l-1.1 1-1.3-1.4 2.4-2.2V8.4c0-.6-.5-1-1.1-1.2zM15.1 7.2c1.4-.6 2.5.3 3.3 1.8 1.5 3 2.6 6.5 2.6 9.4 0 1.7-1.1 2.4-2.6 2.1l-2.6-.6c-1.2-.3-1.8-1.1-1.8-2.4V14l1.1 1 1.3-1.4-2.4-2.2V8.4c0-.6.5-1 1.1-1.2z',
   glass:'M6.4 2.8h11.2l-.5 6.3c-.2 2.5-1.8 4.3-4.2 4.7v5.6h3.4v1.8H7.7v-1.8h3.4v-5.6c-2.4-.4-4-2.2-4.2-4.7zM8.4 4.6l.2 2.4h6.8l.2-2.4z',
   weights:'M1.8 10.4h1.5V7.6h1.9V5.8h3v5h7.6v-5h3v1.8h1.9v2.8h1.5v3.2h-1.5v2.8h-1.9v1.8h-3v-5H8.2v5h-3v-1.8H3.3v-2.8H1.8z',
   mind:'M12.4 2.8C7.9 2.8 4.6 5.8 4.6 10c0 2.6 1.1 4.4 2.6 5.8v5.4h7.2v-2.6h1.9c1.3 0 2-.7 2-2v-2.3l1.5-.6c.5-.2.6-.6.3-1.1l-1.6-2.7C18.3 5.6 16 2.8 12.4 2.8zM11.8 6.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'};
  const ASKED=['calendar','person','build','gauge','drop','sugar','attack','heart','kidneys','lungs','smoke','glass','weights','mind',['PM','2.5'],['O','3'],['NO','2'],['AQI'],['°C']],RED=[0,3,4,10];
  const chip=ASKED.map((what,i)=>{const hot=RED.includes(i),r=(hot?.051:.045)*LAY.k,g=plate3(2*r,2*r,sheet(192,192,(x,w)=>{x.fillStyle=hot?'#d8452f':'#1f8a80';x.fillRect(0,0,w,w);x.fillStyle='#fff';
   if(MARK[what]){x.translate(w*.17,w*.17);x.scale(w*.66/24,w*.66/24);x.fill(new Path2D(MARK[what]),'evenodd')}else if(typeof what==='string')icon(x,what,w/2,w/2,w*.66,'#fff');
   else{const [a,b='']=what,big=a==='O'?96:a.length>2?64:a==='°C'?84:74,low=big*.60;x.textBaseline='alphabetic';x.font=`700 ${big}px Inter, sans-serif`;const one=x.measureText(a).width;x.font=`700 ${low}px Inter, sans-serif`;const two=b?x.measureText(b).width+3:0,fit=min(1,w*.80/(one+two));x.translate(w/2,w/2);x.scale(fit,fit);x.fillText(b,-(one+two)/2+one+3,big*.36+low*.26);x.font=`700 ${big}px Inter, sans-serif`;x.fillText(a,-(one+two)/2,big*.36)}
  }),{r,edge:0xffffff,thick:.016*LAY.k,rim:.0055*LAY.k});g.userData.nod=0;g.traverse(o=>{o.castShadow=false});scene.add(g);return g});
  // Every answer leaves its own line of the form and takes its place in five columns.
  const lineAt=n=>[LAY.x+.154*LAY.k,LAY.y+LAY.k*.557*(.5-(118+n*39.5)/877)],placeAt=n=>[LAY.x+LAY.k*(.287+(n%5)*.114),LAY.y+LAY.k*(.2025-floor(n/5)*.135)];

  /* One decision tree is one wooden board: at every knob it asks one question about the record, and the ball falls
     to the left or to the right until it lies in one of eight cups. Red cups raise the score, green ones lower it. */
  const LEVEL=[.335,.115,-.105,-.345],nodeX=(l,i)=>((i+.5)/2**l-.5)*BW*(l<3?.86:.90),nodeY=l=>LEVEL[l]*BH,rnd=n=>abs(sin(n*127.1)*43758.5453)%1;
  const asks=['gauge','smoke','calendar','heart','drop','person','heart'],cupTone=(k,v)=>{const q=clamp(.5+.62*sin(k*2.4+v*1.9)+.10*sin(k*5+v));return new T.Color(0x2f9f74).lerp(new T.Color(0xd8492f),q>.5?1:0).lerp(new T.Color(0xf0e6d2),.12)};
  const face=(x,l,t,w,h,v,big)=>{ // the front of a board: grooves, knobs, cups
   const X=q=>l+(q/BW+.5)*w,Y=q=>t+(.5-q/BH)*h,u=w/340;x.fillStyle='#efe4cf';x.fillRect(l,t,w,h);x.lineCap='round';
   for(const [colour,wide] of [['#b9a57f',15],['#d9c9a6',9]]){x.strokeStyle=colour;x.lineWidth=wide*u;x.beginPath();x.moveTo(X(0),t);x.lineTo(X(0),Y(nodeY(0)));for(let q=0;q<3;q++)for(let i=0;i<2**(q+1);i++){x.moveTo(X(nodeX(q,i>>1)),Y(nodeY(q)));x.lineTo(X(nodeX(q+1,i)),Y(nodeY(q+1)))}x.stroke()}
   for(let k=0;k<8;k++){x.fillStyle='#'+cupTone(k,v).getHexString(T.SRGBColorSpace);x.beginPath();x.roundRect(X(nodeX(3,k))-15*u,Y(nodeY(3))-4*u,30*u,36*u,7*u);x.fill()}
   if(!big)for(let q=0,n=0;q<3;q++)for(let i=0;i<2**q;i++,n++){const cx=X(nodeX(q,i)),cy=Y(nodeY(q)),r=(23-2.4*q)*u;x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,r+3*u,0,2*PI);x.fill();x.fillStyle='#1f7f7c';x.beginPath();x.arc(cx,cy,r,0,2*PI);x.fill();icon(x,asks[(n*3+v*2)%7],cx,cy,r*1.35,'#fff')}
  };
  const wall=group(scene),VAR=6,oak2=clay(0xb98f5c,{roughness:.55}),HERO=6*WX+12,cells=[],seat=n=>{const c=n%WX-(WX-1)/2,r=(WY-1)/2-floor(n/WX)-.5,th=c*PX/WR;return {c,r,th,at:v3(WALL2.x+WR*sin(th),WALL2.y+r*PY,WALL2.z+WR*(1-cos(th)))}};
  const HOME=seat(HERO).at.clone();
  for(let n=0;n<WX*WY;n++){const q=seat(n);q.at.y-=HOME.y-WALL2.y;const m=new T.Matrix4().compose(q.at,new T.Quaternion().setFromEuler(new T.Euler(0,-q.th,0)),v3(1,1,1));cells.push({...q,m,v:n%VAR,cup:n===HERO?3:floor(rnd(n+7)*8),go:A+2.7+1.35*rnd(n+61)+.02*abs(q.c)})}
  const frames2=new T.InstancedMesh(rbox(BW+.012,BH+.012,.016,.006),oak2,WX*WY),fronts=Array.from({length:VAR},(_,v)=>{const m=new T.InstancedMesh(new T.PlaneGeometry(BW,BH),new T.MeshStandardMaterial({map:sheet(425,512,(x,w,h)=>face(x,0,0,w,h,v)),roughness:.7}),WX*WY/VAR);m.receiveShadow=true;m.frustumCulled=false;wall.add(m);return m});
  frames2.castShadow=frames2.receiveShadow=true;frames2.frustumCulled=false;wall.add(frames2);{const M0=new T.Matrix4(),z=new T.Matrix4();cells.forEach((q,n)=>{const own=n===HERO;frames2.setMatrixAt(n,own?M0.makeScale(0,0,0):q.m);fronts[q.v].setMatrixAt(floor(n/VAR),own?M0:M0.multiplyMatrices(q.m,z.makeTranslation(0,0,.0085)))})}
  // The wall behind, bent like the rows of boards, and a plinth and a cornice of wood.
  {const g=new T.CylinderGeometry(WR+.02,WR+.02,3.1,80,1,true,PI-.40,.80),m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x24525a,roughness:.85,side:T.BackSide}));m.position.set(WALL2.x,WALL2.y+.113,WALL2.z+WR);m.receiveShadow=true;wall.add(m);
   for(const s of [-1,1]){const e=new T.Mesh(new T.CylinderGeometry(WR-.03,WR-.03,.07,80,1,true,PI-.40,.80),new T.MeshStandardMaterial({color:0x9a7446,roughness:.6,side:T.DoubleSide}));e.position.set(WALL2.x,m.position.y+s*1.50,WALL2.z+WR);e.castShadow=e.receiveShadow=true;wall.add(e)}}
  const ballR=.0062,steel2=new T.MeshStandardMaterial({color:0xdfe5e8,metalness:.85,roughness:.22}),balls=new T.InstancedMesh(ball3(1,16),steel2,WX*WY),lamps2=new T.InstancedMesh(new T.CircleGeometry(1,20),lit(0xffffff,1.15,{transparent:true,opacity:.95}),WX*WY);tints=new T.InstancedMesh(new T.PlaneGeometry(BW+.006,BH+.006),new T.MeshBasicMaterial({transparent:true,opacity:.50,depthWrite:false,toneMapped:false}),WX*WY);balls.frustumCulled=lamps2.frustumCulled=tints.frustumCulled=false;balls.castShadow=true;wall.add(tints,balls,lamps2);cells.forEach((q,n)=>{const tone2=cupTone(q.cup,q.v);lamps2.setColorAt(n,tone2.clone().lerp(new T.Color(0xffffff),.10));tints.setColorAt(n,tone2)});
  // Where the ball of a board is at the moment u, from 0 (over the board) to 4 (in the cup).
  const fallTo=(cup,u,out)=>{const k=min(3,floor(u)),f=min(1,u-k),y0=k?nodeY(k-1):.56*BH,y1=nodeY(k),x0=k?nodeX(k-1,cup>>(4-k)):0,x1=nodeX(k,cup>>(3-k)),e=f*f*(.4+.6*f);return out.set(mix(x0,x1,f*(1.6-.6*f)),mix(y0,y1,e)-(k===3?.012*f:0),.0145)};
  // The board in the middle, seen close: raised knobs that turn red or green, a ball in a groove, the record beside it.
  const hero=group(wall);hero.position.copy(cells[HERO].at);{const m=put(new T.PlaneGeometry(BW,BH),new T.MeshStandardMaterial({map:sheet(1360,1640,(x,w,h)=>face(x,0,0,w,h,0,true)),roughness:.65}),0,0,.0085,hero);m.castShadow=false;put(rbox(BW+.012,BH+.012,.016,.006),clay(0xb98f5c,{roughness:.55}),0,0,0,hero)}
  const knobs=[];for(let q=0,n=0;q<3;q++)for(let i=0;i<2**q;i++,n++){const g=[0x1f7f7c,0xd8452f].map(c=>{const r=.0135-.0012*q,p=plate3(2*r,2*r,sheet(256,256,(x,w)=>{x.fillStyle='#'+c.toString(16).padStart(6,'0');x.fillRect(0,0,w,w);icon(x,asks[n],w/2,w/2,166,'#fff')}),{r,edge:0xffffff,thick:.006,rim:.0011,face:false});p.position.set(nodeX(q,i),nodeY(q),.0125);p.userData.body.castShadow=true;hero.add(p);return p});knobs.push({calm:g[0],hot:g[1],q,i})}
  for(let k=0;k<8;k++){const g=group(hero),x=nodeX(3,k),y=nodeY(3)-.0075,m=clay(cupTone(k,0),{roughness:.45});g.position.set(x,y,.0125);put(rbox(.0165,.0022,.009,.0008),m,0,-.0088,0,g);for(const s of [-1,1])put(rbox(.0020,.0175,.009,.0008),m,s*.0078,0,0,g)}
  const pearl=put(ball3(.0068,28),steel2,0,0,0,hero),slip=paper(form,.118,.167),bar=put(new T.PlaneGeometry(.110,.0078),new T.MeshBasicMaterial({color:0xffb52e,transparent:true,opacity:.55,depthWrite:false,toneMapped:false}),0,0,.0014,slip);bar.castShadow=false;slip.position.set(-.168,.004,.030);slip.rotation.set(-.05,.12,.025);hero.add(slip);{const p=put(ball3(.0045,18),clay(0xd8452f,{roughness:.35}),0,.078,.004,slip);p.castShadow=true}
  const rowOf={gauge:3,smoke:10,drop:4},lineY=k=>.167*(.5-(112+k*39.5+6)/877),track=[[0,'gauge'],[1,'smoke'],[2,'drop']],T1=A+1.05,GAP=.52; // the knob is reached at T1, T1+GAP, T1+2 GAP

  /* The scale: a spring scale with a round face, as on every market. The face counts in per cent, from 0 to 10. */
  const bench2=desk(2.5,.72,.74,{legs:0x3b4a50});scene.add(bench2);const scale=group(scene);scale.position.set(0,.74,0);
  const shell=(()=>{const sh=new T.Shape(),w0=.235,w1=.185,h=.375,r=.05;sh.moveTo(-w0+r*.5,0);sh.lineTo(w0-r*.5,0);sh.quadraticCurveTo(w0,0,w0-.004,r*.5);sh.lineTo(w1+.004,h-r);sh.quadraticCurveTo(w1,h,w1-r,h);sh.lineTo(-w1+r,h);sh.quadraticCurveTo(-w1,h,-w1-.004,h-r);sh.lineTo(-w0+.004,r*.5);sh.quadraticCurveTo(-w0,0,-w0+r*.5,0);const g=new T.ExtrudeGeometry(sh,{depth:.19,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:4,curveSegments:14});g.translate(0,0,-.095);return g})();
  const enamel=new T.MeshPhysicalMaterial({color:0x2b7f86,roughness:.38,clearcoat:.7,clearcoatRoughness:.25}),chrome=metal(0xcfd6d9,{metalness:.9,roughness:.22});put(shell,enamel,0,.022,0,scale);for(const x of [-.18,.18])for(const z of [-.07,.07])put(new T.CylinderGeometry(.016,.018,.022,20),clay(0x1c2326),x,.011,z,scale);
  const turnOf=v=>(150-30*v)*PI/180,DY=.200,DR=.150,disc=sheet(1200,1200,(x,w)=>{const c=w/2,at=(v,r)=>{const a=(-240+30*v)*PI/180;return [c+r*cos(a),c+r*sin(a)]};x.fillStyle='#fbfaf5';x.fillRect(0,0,w,w);
   for(const [a,b,colour] of [[0,3.5,'#1f9d6b'],[3.5,7.8,'#f0a019'],[7.8,10,'#d5341d']]){x.strokeStyle=colour;x.lineWidth=46;x.beginPath();x.arc(c,c,540,(-240+30*a)*PI/180,(-240+30*b)*PI/180);x.stroke()}
   x.strokeStyle='#26343c';for(let v=0;v<=100;v+=2){const big=v%10===0,mid=v%5===0;x.lineWidth=big?9:mid?6:3.4;x.beginPath();x.moveTo(...at(v/10,506));x.lineTo(...at(v/10,big?446:mid?462:476));x.stroke()}
   x.fillStyle='#26343c';x.textAlign='center';x.textBaseline='middle';x.font='700 84px Inter,sans-serif';for(let v=0;v<=10;v++){const [l,t]=at(v,384);x.fillText(String(v),l,t+4)}x.font='700 104px Inter,sans-serif';x.fillText('%',c,c+262)});
  const dial=group(scale);dial.position.set(0,DY,.108);{const m=put(new T.CircleGeometry(DR,96),new T.MeshStandardMaterial({map:disc,roughness:.6}),0,0,.002,dial);m.castShadow=false;put(new T.TorusGeometry(DR+.004,.0105,20,120),chrome,0,0,.006,dial);const lid=put(new T.CircleGeometry(DR,64),new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.10,roughness:.05,clearcoat:1,depthWrite:false}),0,0,.020,dial);lid.castShadow=lid.receiveShadow=false;lid.renderOrder=3}
  // The mark of the app from which a record gets attention: a pointer on the rim at 3.5, and a lamp that comes on.
  const mark=group(dial);{const a=(-240+30*3.5)*PI/180,m=put(new T.ConeGeometry(.013,.030,3),lit(0xffa21f,1.05),(DR+.022)*cos(a),-(DR+.022)*sin(a),.012,mark);m.rotation.z=Math.atan2(-sin(a),cos(a))+PI/2;m.castShadow=false}
  const hand=group(dial);hand.position.z=.012;{const sh=new T.Shape();sh.moveTo(-.0052,-.030);sh.lineTo(.0052,-.030);sh.lineTo(.0016,.122);sh.lineTo(-.0016,.122);const g=new T.ExtrudeGeometry(sh,{depth:.0022,bevelEnabled:false}),m=put(g,clay(0xd22f22,{roughness:.35}),0,0,0,hand);m.castShadow=true;const h=put(new T.CylinderGeometry(.013,.013,.009,36),chrome,0,0,.003,hand);h.rotation.x=PI/2}
  const lamp2=put(ball3(.017,24),new T.MeshStandardMaterial({color:0x7c5a22,roughness:.25}),.150,.405,.06,scale);
  const TOP2=.462;put(new T.CylinderGeometry(.034,.046,.052,36),chrome,0,.420,0,scale);const tray=group(scale);tray.position.y=TOP2;{const pts=[[0,-.014],[.20,-.014],[.262,-.004],[.282,.016],[.286,.017],[.284,.010],[.268,-.010],[.205,-.020],[0,-.020]].map(p=>new T.Vector2(...p)).reverse();const m=put(new T.LatheGeometry(pts,96),new T.MeshStandardMaterial({color:0xd5dbde,metalness:.8,roughness:.28,side:T.DoubleSide}),0,.008,0,tray)}
  // Three hundred results fall into a glass bowl on the tray.
  const bowl=group(tray),RB=.150,HB=.105;{const pts=Array.from({length:22},(_,i)=>{const h=HB*i/21;return new T.Vector2(RB*Math.sqrt(1-(1-h/HB*.92)**2)+.0015,h)});const m=put(new T.LatheGeometry(pts,72),new T.MeshPhysicalMaterial({color:0xe6fbff,transparent:true,opacity:.26,roughness:.04,clearcoat:1,side:T.DoubleSide,depthWrite:false}),0,.004,0,bowl);m.castShadow=false;m.renderOrder=2;const lip=put(new T.TorusGeometry(RB*Math.sqrt(1-.08**2)+.001,.0032,12,96),new T.MeshPhysicalMaterial({color:0xf2feff,transparent:true,opacity:.75,roughness:.05,clearcoat:1}),0,HB+.004,0,bowl);lip.rotation.x=PI/2;lip.castShadow=false}
  const RS=.0118,heap=[];for(let k=0;heap.length<300;k++){const h=.010+RS+k*RS*1.62,room2=min(RB*Math.sqrt(max(0,1-(1-min(1,h/HB)*.92)**2))-RS*1.05,.150),n=max(1,floor(.74*(room2/RS)**2));for(let j=0;j<n&&heap.length<300;j++){const r=room2*Math.sqrt((j+.5)/n),a=j*2.39996+k*1.3;heap.push(v3(r*cos(a),h+.0025*sin(j*7.7),r*sin(a)))}}
  const grains=new T.InstancedMesh(ball3(1,16),steel2,300);grains.castShadow=grains.receiveShadow=true;grains.frustumCulled=false;scale.add(grains);const pourAt=n=>B+.45+n/300*2.05,MOUTH=v3(-.05,1.02,0);
  const gutter=group(scale);{const a=v3(-1.05,1.62,-.02),b=MOUTH.clone().add(v3(-.03,.012,0)),d=b.clone().sub(a),l=d.length(),m=clay(0xb98f5c,{roughness:.55});gutter.position.copy(a).add(b).multiplyScalar(.5);gutter.rotation.z=Math.atan2(d.y,d.x);put(rbox(l,.012,.062,.004),m,0,-.016,0,gutter);for(const s of [-1,1])put(rbox(l,.040,.010,.004),m,0,0,s*.034,gutter);gutter.userData={a,b}}
  /* The reasons. Every weight is as large as what it adds: red raises the score, a green balloon lowers it. */
  const parts=[[1.6,'gauge'],[1.5,'smoke'],[.9,'calendar'],[.7,'drop']],lifts=[.5,.4,.3,.3,.6],START2=C+.55,PUT=[.95,1.32,1.69,2.06].map(q=>C+q),TIE=[2.50,2.76,3.02,3.28,3.54].map(q=>C+q),HK=.075;
  const cast=(r,h,color)=>{const e=min(.010,h*.25),pts=[[0,0],[r-e,0],[r,e],[r,h-e],[r-e,h],[0,h]].map(p=>new T.Vector2(...p)),g=group(tray);put(new T.LatheGeometry(pts,64),new T.MeshPhysicalMaterial({color,roughness:.40,clearcoat:.6,clearcoatRoughness:.3}),0,0,0,g);return g};
  const average=cast(.078,3.8*HK*(.054/.078)**2,0x3d6f86);average.position.set(0,0,-.085);put(new T.CylinderGeometry(.010,.014,.022,24),chrome,0,3.8*HK*(.054/.078)**2+.010,0,average);put(ball3(.017,24),chrome,0,3.8*HK*(.054/.078)**2+.030,0,average);
  const weights=parts.map(([v,name],i)=>{const h=v*HK,g=cast(.054,h,0xd23c28);g.userData.to=v3((i-1.5)*.121,0,i===0||i===3?.055:.098);const pin=put(new T.CylinderGeometry(.0026,.0026,.040,12),chrome,0,h+.020,0,g),tag=badge(name,'#d8452f',.092);tag.position.set(0,h+.080,0);tag.userData.nod=0;g.add(tag);Object.assign(g.userData,{h,v,body:g.children[0],pin,tag});return g});
  const rubber=new T.MeshPhysicalMaterial({color:0x2fb27c,roughness:.16,clearcoat:1,clearcoatRoughness:.08}),SPOT=[[-.36,.66,.02],[-.17,.80,-.05],[.05,.86,.02],[.385,.64,.03],[.235,.80,-.04]],balloons=lifts.map((v,i)=>{const r=.098*Math.cbrt(v/.6),g=group(scale),pts=Array.from({length:26},(_,k)=>{const a=k/25*PI,y=-cos(a),w=sin(a)*(y<0?1-.16*y*y*(1):1);return new T.Vector2(max(0,r*w),r*(y<0?1.22*y:1.04*y))}),m=put(new T.LatheGeometry(pts,44),rubber,0,0,0,g);const knot=put(new T.ConeGeometry(r*.11,r*.16,16),rubber,0,-r*1.27,0,g);return {g,r,v,at:v3(...SPOT[i]),tie:v3(.262*cos(2.72+[0,1,2,4,3][i]*.92),TOP2+.016,.262*sin(2.72+[0,1,2,4,3][i]*.92)),string:put(new T.CylinderGeometry(.0013,.0013,1,6),clay(0xe9efe9),0,0,0,scale)}});
  self.show=[scale];self.floor=.741;
  const chart=tablet(why,1.10,.984);scene.add(chart);const page=give(nurse,'R',device(texture(crop(shot,[112,8,1212,836],1600)),TABLET),ATEDGE);
  const ask=badge('calendar','#0d7f86',.2),tick=badge('check','#2fa36f',.11);scene.add(ask,tick);
  const rest=v3(-.30,.742,.10);
  self.anchors={record:p=>record.getWorldPosition(p),fork0:p=>hero.localToWorld(p.set(nodeX(0,0),nodeY(0),.02)),needle:p=>hand.localToWorld(p.set(0,.118,.004)),dial:p=>dial.getWorldPosition(p),...Object.fromEntries(weights.map((g,n)=>['r'+(n+1),p=>g.localToWorld(p.set(.030,g.userData.h+.106,0))])),base:p=>average.localToWorld(p.set(.078,3.8*HK*(.054/.078)**2*.55,0)),low:p=>balloons[3].g.getWorldPosition(p),chart:p=>chart.getWorldPosition(p),card:p=>page.getWorldPosition(p),ask:p=>ask.getWorldPosition(p),guest:p=>guest.root.getWorldPosition(p)};
  const M=new T.Matrix4(),M2=new T.Matrix4(),q0=new T.Quaternion(),p0=v3(),p1=v3(),s0=v3(),UP=v3(0,1,0),HUB=v3(0,1.16,0),span=(o,a,b)=>{const d=p1.copy(b).sub(a),l=d.length();o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(1,max(1e-4,l),1);o.quaternion.setFromUnitVectors(UP,d.divideScalar(l||1))};
  // What the needle shows: the results as they fall in, later the reasons one after the other.
  const reading=t=>{if(t<C-.05)return 6.3*S(B+1.15,B+3.15,t);let v=3.8*pop(START2+.34,t,.5);parts.forEach(([w],n)=>{v+=w*pop(PUT[n]+.34,t,.5)});lifts.forEach((w,n)=>{v-=w*2.2/2.1*S(TIE[n]+.25,TIE[n]+.75,t)});return max(0,mix(6.3,0,S(C-.05,C+.30,t))+v)};
  /* To try: the same record once more, with one thing changed. The needle and the sizes of the weights are what the
     model of the project says about such a record, see health-data.mjs. A weight can also be pressed itself. */
  const eight=orbit&&(await(await fetch('/scripts/films/ui/health-try.json')).json()).list,KEYS=['pressure','smoke','fat'],WEIGHT=[0,1,3];let mask=0,before=0;
  if(orbit){
   self.act=key=>{
    if(key===null){mask=before=0;return}before=mask;mask^=1<<KEYS.indexOf(key);const v=eight[mask].score,on=KEYS.filter((_,i)=>mask>>i&1),vi={pressure:'không tăng huyết áp',smoke:'chưa từng hút thuốc',fat:'mỡ máu bình thường'},en={pressure:'no high blood pressure',smoke:'never smoked',fat:'normal cholesterol'},over=v>=3.5;
    return {from:C+4.5,run:1.5,on,bare:true,say:[(mask?'Cùng hồ sơ nhưng '+on.map(k=>vi[k]).join(', '):'Hồ sơ gốc')+': '+v.toFixed(1).replace('.',',')+'%, '+(over?'vượt':'dưới')+' mức cần lưu ý 3,5%.',(mask?'The same record with '+on.map(k=>en[k]).join(', '):'The original record')+': '+v.toFixed(1)+'%, '+(over?'above':'below')+' the 3.5% attention level.']}};
   self.touch=hit=>{for(let o=hit.object;scale.visible&&o;o=o.parent){const n=WEIGHT.indexOf(weights.indexOf(o));if(n>=0)return KEYS[n]}};
  }
  const tryOut=()=>{ // which weights go up and away, which come down again, and how large all of them are now
   const a=eight[before],b=eight[mask],u=S(.10,1.1,self.clock);
   weights.forEach((g,n)=>{const p=a.adds[n],q=b.adds[n],gone=q===0?u:p===0?1-u:0,w=max(.02,p&&q?mix(p,q,u):p||q),{to,v,h,body,pin,tag}=g.userData,k=w/v;g.visible=gone<.97&&(p||q)>0;g.position.set(to.x,to.y+1.25*gone*gone,to.z);body.scale.y=k;pin.position.y=h*k+.020;tag.position.y=h*k+.080});
   balloons.forEach(({g,v},n)=>g.scale.setScalar(Math.cbrt(mix(a.takes[n],b.takes[n],u)/v)));
  };
  // How the tablet is held, and the finger that goes along the reasons on it.
  const heldAt=nurse.read('R',1,{at:[-.02,1.17,.36],hold:ATEDGE,lean:.04,look:.66,grip:'tablet'}),onReasons=t=>{const k=S(D+.5,D+1.2,t)+S(D+1.35,D+2.1,t);return nurse.tap('L',onGlass(heldAt,k<1?mix(.036,.048,k):mix(.048,.084,k-1),k<1?mix(-.012,.047,k):mix(.047,.023,k-1),.0012+.010*(1-min(1,k))+.004*sin(PI*clamp(k-1))),[-.34,.02,.90],[-.80,.54,.14])};
  const standing=()=>{nurse.root.position.set(.14,0,1.62);nurse.root.rotation.y=-1.95};
  standing();nurse.pose({hands:{R:heldAt,L:onReasons(D+2)},nod:.34,turn:-.05,bow:.03});self.held=onto(page,{side:-.02,over:.46,dx:.004,dy:-.010,frame:{wide:{cx:.70,cy:.50,zoom:1},square:{cx:.50,cy:.48,zoom:1.16}}});self.subject=[nurse.root];
  return (t,i,c)=>{
   aim(c);nurse.feel({smile:.5},hump(D+1.0,D+1.3,E-1.7,E-1.4,t));guest.feel({smile:t>D?.45:.15},hump(.5,.7,1.7,1.9,t));
   const [i0,x0]=sceneAt(t),now=i0+(dissolve(x0)>.5&&x0>0?1:0),office=now===0||now===3,talk=now===3&&t<E-.02;
   // While the answers fly out, the room steps back behind a thin veil. The people in it stay in sight.
   self.pivot=now===2?HUB:null; // the scale turns round itself
   if(now===1)hide(1,c,-.45);else hide(now?0:.14*S(2.0,3.0,t),c,.84,true);beyond(now===2?1:0,c,-2.6,true);
   for(const o of [table,pc,cup,pot,c1,c2])o.visible=office;room.ground.visible=now!==1;wall.visible=now===1;scale.visible=bench2.visible=now===2;lamp2.visible=true;for(const b of balloons)b.string.visible=now===2;
   // Close to the boards the light needs a finer shadow, and a wide one for the whole wall.
   if(!c.soft){const k=now===1?clamp(c.far*.66,.42,4.2):now===2?1.7:3.4,q=sun.shadow.camera;if(abs(q.right-k)>.01){Object.assign(q,{left:-k,right:k,top:k,bottom:-k});q.updateProjectionMatrix()}sun.shadow.normalBias=.02*min(1,k/3.4)}
   // The record is entered at the desk, then rises.
   const lift=Q(1.5,2.7,t),down=Q(A-.5,A+.4,t);record.visible=office&&(t<A+.8||t>E-.3);
   record.position.copy(rest);record.rotation.set(-PI/2,0,.25);if(lift>0&&t<E-.4){const o=new T.Object3D();place(o,LAY.x,LAY.y-(UPRIGHT?0:.17)*sin(PI*lift),.9);record.position.lerp(o.position,lift);record.quaternion.slerp(camera.quaternion,lift);record.scale.setScalar(mix(1,2.0*LAY.k,lift)*(1-down)+.001)}else record.scale.setScalar(1);
   chip.forEach((g,n)=>{const go=2.55+n*.062,k=office&&t<E-1?S(go,go+.22,t)*(1-S(A-.45+n*.02,A+.15+n*.02,t)):0;show(g,k);if(k<=.01)return;
    const u=Q(go,go+.62,t),[x0,y0]=lineAt(n),[x1,y1]=placeAt(n);place(g,mix(x0,x1,u),mix(y0,y1,u)+.05*sin(PI*u),.92+.10*sin(PI*u));
    const m=Q(A-.55+n*.02,A+.25+n*.02,t);if(m>0){const o=new T.Object3D();place(o,.0,.0,.8);g.position.lerp(o.position,m)}});
   nurse.root.visible=guest.root.visible=office;
   if(!talk){nurse.root.position.set(.14,0,-.62+nurse.closer);nurse.root.rotation.y=0;guest.root.position.set(-1.08,0,.36);guest.root.rotation.y=1.25;page.visible=false;
    const w=.012*sin(t*13);nurse.pose(sit({hands:{L:nurse.type('L',w),R:nurse.type('R',-w)},nod:.20,turn:-.35*S(.5,1.1,t)*(1-S(2,2.6,t))}));
    guest.pose(sit({hands:guest.lap(),nod:.04+.05*sin(t*2.2),bow:.02}))}
   for(const o of scope)o.visible=!c.soft; // it would hang in front of the view on the tablet
   if(talk){page.visible=true;const e=S(P-.35,P+.35,t);standing();guest.root.position.set(-.38,0,.86);guest.root.rotation.y=.0;
    const offers=nurse.arm('L',1,{at:[.33,1.10+.02*sin(t*3),.35],along:[.18,.22,1],up:[.75,.35,-.2],pole:[.9,-1,-.2],grip:'open'});
    nurse.pose({hands:{R:heldAt,L:t<P?onReasons(t):between(onReasons(D+2.2),offers,e)},nod:t<P?.34:mix(.34,.06,e),turn:t<P?-.05:mix(-.05,.12,e),bow:.03});
    guest.pose({nod:.24-.10*e+.08*sin((t-D-3)*6)*e*(1-S(D+4.2,D+4.6,t)),turn:.05,bow:.03})}
   // One board first: its ball asks three questions of the record. Then all of them.
   if(now===1){
    const lamp3=mix(.40,1,S(A+2.35,A+3.3,t));for(const f of fronts)f.material.color.setScalar(lamp3);oak2.color.setHex(0xb98f5c).multiplyScalar(lamp3);
    const u=(t-(T1-GAP))/GAP;fallTo(3,clamp(u,0,4),pearl.position);pearl.visible=u>0;pearl.rotation.z=-u*2;
    knobs.forEach(({calm:a,hot,q,i:n})=>{const mine=n===3>>(3-q),yes=q===0||q===1;const on=mine?S(T1+q*GAP-.05,T1+q*GAP+.08,t):0,turned=PI*on;a.visible=on<.5;hot.visible=on>=.5;a.rotation.y=turned;hot.rotation.y=turned-PI;const k=1+.16*(mine&&t>T1+q*GAP?Math.exp(-(t-T1-q*GAP)*6):0);a.scale.setScalar(k);hot.scale.setScalar(k)});
    const w=clamp((t-T1+.38)/GAP,0,2.999),n=min(2,floor(w)),f=S(0,.45,w-n),from=lineY(rowOf[track[max(0,n-1)][1]]),to=lineY(rowOf[track[n][1]]);bar.position.y=n?mix(from,to,f):to;bar.material.opacity=.55*S(T1-.45,T1-.25,t)*(1-S(T1+2.4*GAP,T1+2.9*GAP,t));slip.position.z=.030+.002*sin(t*1.7);
    cells.forEach((q,n)=>{const r=(t-q.go)/.27;{const k=S(0,.35,t-(n===HERO?A+3.4:q.go+1.08));M.multiplyMatrices(q.m,M2.compose(p0.set(0,0,.0160),q0.identity(),s0.setScalar(k>0?mix(.6,1,k):0)));tints.setMatrixAt(n,M)}if(n===HERO||r<=0){M.makeScale(0,0,0);balls.setMatrixAt(n,M);lamps2.setMatrixAt(n,n===HERO&&u>4?M.multiplyMatrices(q.m,M2.compose(p0.set(nodeX(3,3),nodeY(3)-.0085,.0090),q0.identity(),s0.setScalar(.0001))):M);return}
     fallTo(q.cup,min(4,r),p0);p0.z=.0135;M.multiplyMatrices(q.m,M2.compose(p0,q0.identity(),s0.setScalar(ballR)));balls.setMatrixAt(n,M);const k=pop(q.go+1.08,t,.3);M.multiplyMatrices(q.m,M2.compose(p0.set(nodeX(3,q.cup),nodeY(3)-.0085,.0098),q0.identity(),s0.setScalar(max(1e-5,.0165*k*(1+.12*sin(t*5+n))))));lamps2.setMatrixAt(n,M)});balls.instanceMatrix.needsUpdate=lamps2.instanceMatrix.needsUpdate=tints.instanceMatrix.needsUpdate=true}
   // The scale.
   if(now===2){
    const v=self.trial?mix(eight[before].score,eight[mask].score,S(.25,1.2,self.clock)):reading(t),shake=.07*sin(t*31)*(S(B+1,B+1.4,t)*(1-S(B+3.0,B+3.7,t)));hand.rotation.z=turnOf(v+shake);const lit2=S(3.45,3.7,v)*(1-S(D,D+.4,t));lamp2.material.color.setHex(lit2>.5?0xffb23a:0x7c5a22);lamp2.material.emissive.setHex(0xffa21f);lamp2.material.emissiveIntensity=lit2*(1.2+.35*sin(t*7));
    tray.position.y=TOP2-.0022*v;
    const off=Q(C-.15,C+.55,t);bowl.visible=grains.visible=off<.995;bowl.position.set(0,1.05*off,-.15*off);bowl.scale.setScalar(1);gutter.visible=t<C-.2+.6;gutter.position.x=-.555-1.2*Q(B+3.0,B+4.0,t);gutter.position.y=1.326+.5*Q(B+3.0,B+4.0,t);
    if(grains.visible){const {a,b}=gutter.userData;heap.forEach((q,n)=>{const r=(t-pourAt(n)+.62);if(r<=0){M.makeScale(0,0,0);grains.setMatrixAt(n,M);return}
      if(r<.42)p0.lerpVectors(a,b,(r/.42)**1.5).add(p1.set(0,.004+RS,.018*sin(n*5.3)));else{const f=clamp((r-.42)/.26),e=f*f,land=TOP2-.0022*v+.004+q.y;p0.set(mix(MOUTH.x+.02,q.x,f),mix(MOUTH.y,land,e)+.030*sin(PI*clamp((r-.68)/.18))*(r>.68?1:0),mix(.018*sin(n*5.3),q.z,f));if(f>=1)p0.y+=0}
      p0.y+=1.05*off;p0.z-=.15*off;M.compose(p0,q0.identity(),s0.setScalar(RS));grains.setMatrixAt(n,M)});grains.instanceMatrix.needsUpdate=true}
    const drop=(g,s,to)=>{const f=clamp((t-s)/.34),e=f*f;g.visible=t>s;g.position.set(to.x,to.y+.008+.55*(1-e)+.020*sin(PI*clamp((t-s-.34)/.16))*(t>s+.34?1:0),to.z);g.rotation.y=.25*(1-f)};
    drop(average,START2,p0.set(0,0,-.085));weights.forEach((g,n)=>{drop(g,PUT[n],g.userData.to)});
    balloons.forEach(({g,r,at,tie,string},n)=>{const k=S(TIE[n]-.05,TIE[n]+.55,t),sway=1-.6*S(D-.5,D,t);g.visible=k>.01;string.visible=k>.01;if(!g.visible)return;const x=at.x+.012*sin(t*1.3+n*2)*sway,y=mix(TOP2+.10,at.y,Q(0,1,k))+.010*sin(t*1.7+n)*sway,z=at.z+.012*cos(t*1.1+n*3)*sway;g.position.set(x,y,z);g.scale.setScalar(max(.001,S(0,.6,k)));g.rotation.z=-.10*(x-tie.x);p0.set(x,y-r*1.33*(self.trial?Math.cbrt(mix(eight[before].takes[n],eight[mask].takes[n],S(.10,1.1,self.clock))/lifts[n]):1),z);span(string,tie,p0)});
    if(self.trial)tryOut();else if(orbit)weights.forEach(g=>{const {h,body,pin,tag}=g.userData;body.scale.y=1;pin.position.y=h+.020;tag.position.y=h+.080});
   }
   place(chart,.525,.03,.20);show(chart,now===2&&!self.wide&&!self.trial?pop(C+3.95,t,.7)*.82:0);chart.userData.yaw=-.16;
   // What the staff read, and the invitation.
   const b=talk?pop(D+2.6,t,.5)*(1-S(E-.9,E-.4,t)):0;place(ask,-.10,.60,.5);show(ask,b*1.1);place(tick,.01,.52,.56);show(tick,talk?pop(D+3.1,t,.4)*(1-S(E-.9,E-.4,t)):0);
  };
 }
};
