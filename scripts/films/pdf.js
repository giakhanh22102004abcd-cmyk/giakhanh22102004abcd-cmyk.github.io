/* Searching a long PDF: a rule hides somewhere in a handbook. The tool takes the pages apart and keeps, like
   the card catalogue of a library, a card for every word that says in which passages it stands. A question
   opens the drawers of its words, the passages are ranked, and the very page opens, so that the reader can
   check it. Pages, passages, scores and screen are the project's own sample handbook (ui/pdf.json). */
importScripts('/scripts/films/kit.js');
const SHEET=[.150,.040,.0500]; // where the page lies in his hand
const A=5.2,B=10.9,C=16.5,D=21.9,E=27.7,TOP=1.19,CW=.262,CH=.182,P=D+2.7; // P: the cut from his screen to the desk
const readerside=path([[0,0,1.05,.05,4.2,.14,-.70],[2.6,.0,1.08,.0,3.3,.16,-.30],[A+.8,.0,1.02,.05,2.9,.22,.02],[A+1.8,.0,1.02,.05,2.9,.22,.05],
 [D-.3,.10,1.06,-.02,3.3,.12,5.00],[P,.10,1.06,-.02,3.3,.12,5.05],[E-1.0,.12,1.06,-.02,3.1,.12,5.36],[E,0,1.05,.05,4.2,.14,2*PI-.70]]);
const archive=path([[A-.2,-.10,1.34,-.10,2.45,.10,-.42],[A+2.2,.0,1.23,-.05,2.76,.13,-.22],[B-.5,.0,1.20,.0,2.76,.17,.10],
 [B+1.7,.02,1.15,.05,2.74,.33,.12],[C-.8,.02,1.16,.05,2.68,.32,-.04],[C+.9,.0,1.46,-.05,2.18,.13,-.12],[D-.4,.0,1.45,-.05,2.06,.12,.08],[D+.7,.0,1.44,-.05,2.10,.12,.13]]);
self.film={
 name:'pdf',cut:P,tone:'teal',steps:[A,B-A,C-B,D-C,E-D],reach:3.0,exposure:1.04,light:{sun:2.6,sky:1.35,fill:1.15,rim:2.0,warm:0xffe2b8,above:0xefe6d6,below:0x5a4632,cool:0xe4dccf},
 camera(t){const there=pass===1?false:pass===2?true:t>A+.3&&t<D+.25;
  // The page on his screen, as he sees it himself.
  if(!there&&t>D-1&&t<P&&self.held){const u=(t-D+.1)/(P-D+.1);return {...held,far:mix(.60,.47,u*u*(3-2*u)),turn:held.turn+mix(-.05,.04,u)}}
  return (there?archive:readerside)(t)},
 async build(scene){
  await useInter();
  const write=(x,text,l,t,size,color,align='left')=>{x.font=`700 ${size}px Inter,sans-serif`;x.textAlign=align;x.textBaseline='alphabetic';x.fillStyle=color;x.fillText(text,l,t);return x.measureText(text).width};
  const picture=await behind('library',libraryPlate),room=await indoors(scene,{picture,floorAt:ROOM.floorAt,power:1,feet:true,ground:0xc9beb4,wood:['#6d4a30','#87603f','#573a25']}),dim=veil(scene,picture,{tone:.50,y:.2,tint:[1.02,1,.95]});room.ground.material.roughness=orbit?.80:.74; // old boards, not a polished floor
  const data=await(await fetch('/scripts/films/ui/pdf.json')).json(),[PW,PH]=data.page,sides=await Promise.all([1,2,3].map(n=>photoOf(`/demo/pdf/tai-lieu/so-tay-nhan-vien-${n}.webp`))),screen=await photoOf('/scripts/films/ui/pdf-demo.webp');
  /* The reader at his desk, with the thick handbook. */
  const desk1=group(scene),table=desk(1.6,.80,.74,{legs:0x2a2522});desk1.add(table);
  const pc=laptop(texture(crop(screen,[0,0,1770,1097],1770)));pc.position.set(.34,.74,-.04);pc.rotation.y=PI-.22;desk1.add(pc);
  const reader=await man({who:'office'});scene.add(reader.root);const seat=chair(0x4a3a30);seat.position.set(0,0,-.70+reader.closer);desk1.add(seat);
  const brass=metal(0xc99a4e,{roughness:.28,metalness:.8,emissive:0x2c1c06});
  const lampOf=group(desk1);lampOf.position.set(-.62,.74,-.22);{put(new T.CylinderGeometry(.075,.085,.02,40),brass,0,.01,0,lampOf);put(new T.CylinderGeometry(.009,.009,.34,14),brass,0,.18,0,lampOf);put(new T.CylinderGeometry(.075,.13,.12,48,1,true),clay(0x1f6b52,{side:T.DoubleSide,roughness:.3}),0,.38,0,lampOf);put(ball3(.04,20),lit(0xffe6b8,1.5),0,.355,0,lampOf)}
  const cup=mug(0xd9c9a8);cup.position.set(.68,.74,.18);desk1.add(cup);
  const pile=(x,z,n,r)=>{const g=group(desk1);g.position.set(x,.74,z);for(let i=0;i<n;i++){const m=put(new T.BoxGeometry(.21,.0035,.297),clay(i%5?0xf2efe6:0xe9e4d6,{roughness:.9}),.0016*sin(i*2.1),.002+i*.0037,.0016*cos(i*1.7),g);m.rotation.y=.012*sin(i*1.3)+r}return g};pile(-.40,.12,34,.2);pile(.62,-.12,20,-.3);
  const book=group(desk1);book.position.set(-.06,.742,.10);book.rotation.y=PI;const faces=[1,2,3].map(n=>written(420,594,{seed:n}));put(rbox(.46,.012,.31,.004),clay(0x7a2f2a),0,.006,0,book);
  const half=(s,map)=>{const g=new T.PlaneGeometry(.215,.29,16,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getX(i)/.215+.5);p.setZ(i,.030*max(0,sin(PI*clamp((s>0?u:1-u)*1.12)))**.7+.006)}g.computeVertexNormals();const m=put(g,new T.MeshStandardMaterial({map,roughness:.9,side:T.DoubleSide}),s*.1085,.014,0,book);m.rotation.x=-PI/2;return m};half(-1,faces[0]);half(1,faces[1]);
  const leafTurn=group(book);leafTurn.position.set(0,.036,0);const turnPage=put(new T.PlaneGeometry(.215,.29),new T.MeshStandardMaterial({map:faces[2],roughness:.9,side:T.DoubleSide}),.1075,0,0,leafTurn);turnPage.rotation.x=-PI/2;

  /* The card catalogue: eighteen drawers in the order of the alphabet. */
  const back=group(scene),walnut=grain(['#74492a','#4f2f17','#8f6038','#633d20']),oakF=new T.MeshStandardMaterial({map:walnut,roughness:.46}),planks=[.0,.31,.57,.83].map(o=>{const m=walnut.clone();m.wrapS=m.wrapT=T.RepeatWrapping;m.offset.set(o,o*1.7);m.needsUpdate=true;return new T.MeshStandardMaterial({map:m,roughness:.42})}),dark=clay(0x2b1d12,{roughness:.8}),frame=group(back);
  put(rbox(1.70,.034,.56,.008),oakF,0,TOP-.017,-.235,frame);put(rbox(1.66,.040,.52,.008),oakF,0,TOP-.034-3*CH-.030,-.235,frame);for(const s of [-1,1])put(rbox(.036,3*CH+.03,.50,.006),oakF,s*(3*CW+.022),TOP-.034-1.5*CH-.006,-.235,frame);put(rbox(6*CW+.03,3*CH+.02,.02,.004),dark,0,TOP-.034-1.5*CH-.006,-.46,frame);
  // Behind the cabinet, where only a visitor who turns the scene looks: a panel in three fields.
  if(orbit){put(rbox(6*CW+.03,3*CH+.02,.004,.001),planks[1],0,TOP-.034-1.5*CH-.006,-.472,frame);for(const x of [-1,1])put(rbox(.045,3*CH+.01,.012,.003),oakF,x*CW,TOP-.034-1.5*CH-.006,-.479,frame);pinned(frame,screen,.43,0,TOP-.034-1.5*CH-.006,-.477)}
  for(let c=1;c<6;c++)put(rbox(.012,3*CH+.01,.46,.002),oakF,(c-3)*CW,TOP-.034-1.5*CH-.006,-.235,frame);for(let r=1;r<3;r++)put(rbox(6*CW,.012,.46,.002),oakF,0,TOP-.040-r*CH,-.235,frame);put(new T.PlaneGeometry(6*CW,3*CH),dark,0,TOP-.034-1.5*CH-.006,-.028,frame);
  for(const x of [-.76,.76])for(const z of [-.05,-.42])put(rbox(.055,TOP-.034-3*CH-.045,.055,.008),oakF,x,(TOP-.034-3*CH-.045)/2,z,frame);put(rbox(1.52,.045,.03,.006),oakF,0,.20,-.42,frame);
  const letters=['A','B','C','D Đ','E','G','H','I K','L','M','N','O','P Q','R S','T','U Ư','V','X Y'],spare=new T.InstancedMesh(new T.BoxGeometry(.205,.095,.0012),new T.MeshStandardMaterial({color:0xf0e6cd,roughness:.9}),24);
  const drawers=letters.map((name,i)=>{const c=i%6,r=floor(i/6),g=group(back),x=(c-2.5)*CW,y=TOP-.040-(r+.5)*CH;g.position.set(x,y,0);
   put(rbox(CW-.016,CH-.016,.020,.006),planks[(i*7+r)%4],0,0,-.004,g);put(rbox(CW-.030,.008,.36,.002),oakF,0,-CH/2+.020,-.19,g);for(const s of [-1,1])put(rbox(.008,CH-.055,.36,.002),oakF,s*(CW/2-.020),-.012,-.19,g);put(rbox(CW-.030,CH-.055,.008,.002),oakF,0,-.012,-.366,g);
   put(rbox(.122,.058,.006,.003),brass,0,.030,.008,g);const tag=put(new T.PlaneGeometry(.108,.044),new T.MeshStandardMaterial({map:sheet(432,176,(q,w,h)=>{q.fillStyle='#fbf6e6';q.fillRect(0,0,w,h);write(q,name,w/2,h/2+42,118,'#3a2a18','center')}),roughness:.7}),0,.030,.0116,g);tag.castShadow=false;
   const stem=put(new T.CylinderGeometry(.005,.007,.016,20),brass,0,-.034,.013,g);stem.rotation.x=PI/2;put(ball3(.0135,28),brass,0,-.034,.026,g).scale.z=.72;
   const cards=spare.clone();cards.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(24*16),16);const M=new T.Matrix4(),q=new T.Quaternion();for(let k=0;k<24;k++){q.setFromEuler(new T.Euler(-.10+.03*sin(k*3+i),0,.01*sin(k*5+i)));M.compose(v3(.003*sin(k*7+i),-.020+.004*sin(k*3+i),-.032-k*.0137),q,v3(1,1,1));cards.setMatrixAt(k,M)}cards.castShadow=cards.receiveShadow=true;cards.frustumCulled=false;g.add(cards);
   return {g,cards,x,y}});
  const drawerOf=text=>({a:0,b:1,c:2,d:3,e:4,f:5,g:5,h:6,i:7,j:7,k:7,l:8,m:9,n:10,o:11,p:12,q:12,r:13,s:13,t:14,u:15,v:16,w:16,x:17,y:17,z:17}[text.normalize('NFD').replace(/đ/i,'d')[0].toLowerCase()]??0);

  /* The three pages of the sample handbook stand on the catalogue. A line of light reads them. */
  const W1=.360,H1=W1*PH/PW,rail=put(rbox(1.42,.030,.075,.006),oakF,0,TOP+.015,-.33,back),pageX=[-.47,0,.47],LEAN=-.07;
  const marked=(n,boxes,ink='#ffd84a')=>sheet(PW*2,PH*2,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(sides[n],0,0,w,h);x.globalCompositeOperation='multiply';x.fillStyle=ink;for(const [l,t,r,b] of boxes)x.fillRect(l*2-3,t*2-1,(r-l)*2+6,(b-t)*2+2);x.globalCompositeOperation='source-over'});
  const seen=data.words.map(w=>w.page-1),maps=[0,1,2].map(n=>marked(n,data.words.filter(w=>w.page===n+1).map(w=>w.box),'#bfe6d6')),plain=[0,1,2].map(n=>marked(n,[]));
  const pages=[0,1,2].map(n=>{const g=group(back);put(new T.BoxGeometry(W1+.004,H1+.004,.003),clay(0xf6f3ea,{roughness:.9}),0,0,0,g);const sheetOf2=map=>new T.MeshStandardMaterial({map,roughness:.85,emissiveMap:map,emissive:0x6a675f}),a=put(new T.PlaneGeometry(W1,H1),sheetOf2(plain[n]),0,0,.002,g),lit2=put(new T.PlaneGeometry(W1,H1),sheetOf2(maps[n]),0,0,.0024,g);lit2.castShadow=a.castShadow=false;
   if(orbit){const rear=put(new T.PlaneGeometry(W1,H1),through(plain[n]),0,0,-.002,g);rear.rotation.y=PI;rear.castShadow=false}
   lit2.material.onBeforeCompile=s=>{s.uniforms.read=lit2.userData.read={value:0};s.fragmentShader='uniform float read;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vMapUv.y<1.-read)discard;\n#include <map_fragment>')};
   const ray=put(new T.PlaneGeometry(W1+.03,.004),lit(0x7ff0c8,1.5),0,0,.006,g);const veil2=put(new T.PlaneGeometry(W1+.02,.09),new T.MeshBasicMaterial({map:sheet(16,128,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#7ff0c800');q.addColorStop(1,'#7ff0c84d');x.fillStyle=q;x.fillRect(0,0,w,h)}),transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}),0,.045,.005,g);
   g.userData={lit2,ray,veil2};return g});
  const onPage=(n,box,z=.01)=>pages[n].localToWorld(v3(((box[0]+box[2])/2/PW-.5)*W1,(.5-(box[1]+box[3])/2/PH)*H1,z));
  // A small card for every word that is read.
  const slips=data.words.map(w=>{const width=.050+.024*w.text.length,g=plate3(width,.062,sheet(round(width*4000),248,(x,a,h)=>{x.fillStyle='#fffdf4';x.fillRect(0,0,a,h);x.fillStyle='#2f8f6c';x.fillRect(0,0,16,h);write(x,w.text,a/2+8,h/2+42,122,'#21443a','center')}),{thick:.003,r:.006,rim:.0015,face:false,edge:0xf4ecd6});g.userData.screen.material.toneMapped=false;g.userData.body.castShadow=true;back.add(g);return g});

  /* The question, and the cards of its three words: the numbers are the passages in which a word stands. */
  let now2=data,asked=data.query.split(' '),best=data.hits[0].passage; // the question that is shown: in the scene the visitor can ask his own
  const ask=card(1.10,.165,sheet(1650,248,(x,w,h,n=0)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);icon(x,'search',118,h/2,104,'#0f5d4b');const done=n>now2.typed.length,said=done?now2.query:now2.typed.slice(0,n);let px=104;x.font=`700 ${px}px Inter,sans-serif`;px=min(104,104*(w-520)/x.measureText(now2.query).width);write(x,said,214,h/2+38*px/104,px,done?'#0f5d4b':'#1a2622');const q=x.measureText(said).width;if(n<now2.typed.length){x.fillStyle='#0f5d4b';x.fillRect(222+q,h/2-54,8,108)}pill(x,w-262,36,222,h-72,'#0f5d4b',30);icon(x,'search',w-151,h/2,88,'#fff')}),{r:.040,thick:.022});scene.add(ask);let typed=-1;
  const cardOf=word=>{const list=now2.index[word],g=plate3(.226,.300,sheet(678,900,(x,w,h,glow=0)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#0f5d4b';x.fillRect(0,0,w,210);write(x,word,w/2,150,124,'#fff','center');
    const cols=list.length>4?3:list.length>1?2:1,rows=Math.ceil(list.length/cols),cw=min(200,(w-60)/cols),ch=min(190,(h-270)/rows);list.forEach(([p],i)=>{const c=i%cols,r=floor(i/cols),X=w/2+(c-(cols-1)/2)*cw,Y=240+ch/2+r*ch,on=p===best&&glow>0;pill(x,X-cw*.42,Y-ch*.38,cw*.84,ch*.76,on?'#f2b134':'#e6e2d3',22);write(x,String(p),X,Y+30,on?92:82,on?'#3a2600':'#5b6461','center')})}),{thick:.004,r:.010,rim:.002,face:false,edge:0xf4ecd6});g.userData.screen.material.toneMapped=false;g.userData.body.castShadow=true;back.add(g);return {g,word,drawer:drawers[drawerOf(word)]}};let index=asked.map(cardOf),lit3=false;
  // Threads of light from the shared number to its place on the page, which lights up.
  const spotAt=(h=now2.hits[0])=>{const l=Math.min(...h.rows.map(q=>q[0])),t=h.rows[0][1],r=Math.max(...h.rows.map(q=>q[2])),b=h.rows.at(-1)[3];return [l-6,t-2.1,r+3,b+1.5]},spotOn=put(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffc93a,transparent:true,opacity:0,depthWrite:false,toneMapped:false}),0,0,0,back);spotOn.castShadow=false;
  const layLight=()=>{const [l,t,r,b]=spotAt();spotOn.scale.set((r-l)/PW*W1,(b-t)/PH*H1,1);spotOn.position.set(((l+r)/2/PW-.5)*W1,(.5-(t+b)/2/PH)*H1,.0032);pages[now2.hits[0].page-1].add(spotOn)};layLight();
  const threads=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.BufferGeometry(),lit(0xffc24a,1.25,{transparent:true}));m.frustumCulled=false;back.add(m);return m});

  /* The ranking: three wooden steps on the catalogue. The best passage stands on top. */
  const SW=.98,PT=SW/490,stairs=group(back),STEP3=[[.262,-.150],[.140,-.075],[.018,.0]];for(const [y,z] of STEP3)put(rbox(1.34,y+.010,.078,.005),oakF,0,TOP+(y+.010)/2,z,stairs);
  const hitOf=(h,k)=>{const [y,z]=STEP3[k];const rod=put(rbox(.62*h.score/now2.hits[0].score,.018,.012,.004),brass,0,0,0,stairs);rod.userData={y:TOP+y-.006,z:z+.041,w:.62*h.score/now2.hits[0].score};
   const box=[Math.min(...h.rows.map(r=>r[0])),h.rows[0][1],Math.max(...h.rows.map(r=>r[2])),h.rows.at(-1)[3]],tall=.082,g=plate3(SW,tall,sheet(490*4,round(tall/PT*4),(x,w,hh)=>{x.fillStyle='#fff';x.fillRect(0,0,w,hh);const s=4,t0=(hh-(box[3]-box[1])*s)/2,put4=(l,t)=>[(l-61)*s,(t-box[1])*s+t0];x.imageSmoothingQuality='high';for(const [l,t,r,b] of h.rows){const [a,c]=put4(l-24<61?61:l-24,t-.5);x.drawImage(sides[h.page-1],(l-24<61?61:l-24)*2,(t-.5)*2,(r-l+30)*2,(b-t+1)*2,a,c,(r-l+30)*s,(b-t+1)*s)}x.globalCompositeOperation='multiply';x.fillStyle='#ffd84a';for(const [l,t,r,b] of h.marks){const [a,c]=put4(l,t);x.fillRect(a-5,c-1,(r-l)*s+10,(b-t)*s+2)}x.globalCompositeOperation='source-over'}),{thick:.004,r:.004,rim:.001,face:false,edge:0xfbfaf5});
   g.userData.screen.material.toneMapped=false;g.userData.body.castShadow=true;back.add(g);
   const medal=group(back);const m=put(new T.CylinderGeometry(.040,.040,.012,48),metal([0xe2ae45,0xb9c3c8,0xc08a5a][k],{roughness:.3,metalness:.7,emissive:[0x5a3c08,0x2a3033,0x3a2208][k]}),0,0,0,medal);m.rotation.x=PI/2;const num=put(new T.PlaneGeometry(.06,.06),new T.MeshBasicMaterial({map:sheet(160,160,(x,w)=>write(x,String(k+1),w/2,w/2+44,122,['#4a3000','#20282c','#3a1f08'][k],'center')),transparent:true,toneMapped:false}),0,0,.0068,medal);num.castShadow=false;
   return {g,medal,rod,h,box,to:v3(.05,TOP+y+.010+tall/2,z+.004)}};let hits=data.hits.map(hitOf);
  /* To try: any question about this handbook. The search of the demo answers it here as well, and the same drawers,
     threads and steps show what it found. */
  if(orbit){
   let S=null,book=null;const gone2=g=>{g.removeFromParent();g.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose()}})};
   const change=(d,words)=>{index.forEach(q=>gone2(q.g));hits.forEach(q=>{gone2(q.g);gone2(q.medal);q.rod.removeFromParent()});now2=d;asked=words;best=d.hits[0]?.passage;index=asked.map(cardOf);hits=d.hits.map(hitOf);openAt=asked.map((_,k)=>B+2.15+k*.42);lit3=false;typed=-1;layLight()};
   self.ready=async()=>{importScripts('/demo/pdf/search.js');S=self.PdfSearch;const [list,file]=await Promise.all(['tu-thuong-gap.txt','so-tay-nhan-vien.json'].map(f=>fetch('/demo/pdf/data/'+f)));S.useCommonWords(await list.text());book=await file.json()};
   self.act=key=>{
    if(key===null){if(now2!==data)change(data,data.query.split(' '));return}
    const raw=key.slice(4).trim().slice(0,60),said=S.answer(book,'tìm: '+raw),meant=said.meant||raw;
    if(!said.hits?.length)return {stay:true,none:false,from:B+1.2,run:.1,bare:true,on:[],say:[`Sổ tay mẫu này không có đoạn nào nói về “${raw}”.`,`This sample handbook has no passage about “${raw}”.`]};
    // The words that count, the rarest first, at most four of them, in the order in which they were typed.
    const standsIn=k=>book.passages.flatMap((q,i)=>S.tokenize(q.text).includes(k)?[[i+1,q.page]]:[]),terms=S.contentWords(S.words(S.nfc(meant))).filter((w,i,l)=>l.findIndex(q=>q.key===w.key)===i).map(w=>({...w,list:standsIn(w.key)})).filter(w=>w.list.length),rare=new Set([...terms].sort((a,b)=>a.list.length-b.list.length).slice(0,4)),words=terms.filter(w=>rare.has(w)),keys=new Set(terms.map(w=>w.key));
    const two=(p,marks)=>{if(p.rows.length<3)return p.rows;let k=0,most=-1;for(let i=0;i<p.rows.length-1;i++){const n=marks.filter(m=>m[1]>=p.rows[i][1]-1&&m[3]<=p.rows[i+1][3]+1).length;if(n>most){most=n;k=i}}return p.rows.slice(k,k+2)};
    const found=said.hits.slice(0,3).map(h=>{const p=book.passages[h.index],all=p.words.filter(w=>keys.has(w[4])).map(w=>w.slice(0,4)),rows=two(p,all);return {passage:h.index+1,score:h.score,page:p.page,rows,marks:all.filter(m=>m[1]>=rows[0][1]-1&&m[3]<=rows.at(-1)[3]+1)}});
    change({query:meant,typed:raw,index:Object.fromEntries(words.map(w=>[w.surface,w.list.slice(0,12)])),hits:found},words.map(w=>w.surface));const h=found[0],fixed=meant.toLowerCase()!==raw.toLowerCase();
    return {from:B+.1,to:D-.35,run:9,bare:true,say:[`${fixed?`Máy hiểu là “${meant}”. `:''}Khớp nhất: đoạn ${h.passage}, trang ${h.page}.`,`${fixed?`Read as “${meant}”. `:''}Best match: passage ${h.passage}, page ${h.page}.`]}};
  }
  self.show=[frame,...drawers.map(d=>d.g),rail,...pages,ask,...index.map(o=>o.g),...threads];self.floor=0;
  self.anchors={page:p=>pages[1].localToWorld(p.set(.05,.05,.01)),slip:p=>{const d=drawers[drawerOf('hoàn')];p.set(d.x,d.y,.20)},card:p=>index[2].g.localToWorld(p.set(.10,.09,.01)),shared:p=>p.copy(onPage(now2.hits[0].page-1,[84,523,540,551],.012)),best:p=>hits[0].g.localToWorld(p.set(.36,.02,.01)),rod:p=>hits[1].rod.getWorldPosition(p),found:p=>onScreen(.735,.655,0,p)};

  // A place on his screen, from its left and top edge. With a finger he follows the marked line.
  const onScreen=(u,v,lift=0,o=v3())=>{const q=pc.userData.screen;q.updateWorldMatrix(true,false);return q.localToWorld(o.set((u-.5)*.342,(.5-v)*.2124,lift))};
  const follows=t=>{const k=S(D+.55,D+1.25,t),u=mix(.60,.86,S(D+1.3,D+2.4,t)),p=reader.here(onScreen(u+.012,mix(.86,.700,k),.004+.030*(1-k)));return {nod:.26,bow:.24,fore:.02,turn:.34,hands:{L:reader.tap('L',p,[-.02,.26,.95],[-.86,.46,-.10],{pole:[.85,-1,-.15]}),R:reader.lay('R',[-.21,.785,.40])}}};
  reader.root.position.set(-.04,0,-.62+reader.closer);reader.pose(sit(follows(D+2)));self.held=onto(pc.userData.screen,{side:.05,over:.10,dy:-.004,lay:0,frame:{wide:{cx:.70,cy:.50,zoom:1},square:{cx:.5,cy:.48,zoom:1.15}}});self.subject=[reader.root,desk1];
  const own=paper(marked(1,data.hits[0].rows),.21,.2718);give(reader,'L',own,SHEET);
  const same=badge('check','#1f8f6c',.20);scene.add(same);
  const q0=new T.Quaternion(),q1=new T.Quaternion(),e0=new T.Euler(),a0=v3(),b0=v3(),c0=v3(),READ=[A+1.45,A+2.35,A+3.25],PASS=1.45;
  const leaveAt=data.words.map(w=>READ[w.page-1]+PASS*(w.box[3]/PH)),FLY=1.25;let openAt=asked.map((_,k)=>B+2.15+k*.42);
  return (t,i,c)=>{
   aim(c);reader.feel({smile:t>D?.4+.6*S(P+.6,P+1.2,t):.1,worry:t<A+1?S(1.8,2.6,t):0});
   const away=dissolve(S(A-.1,A+.6,t)*(1-S(D-.1,D+.6,t))),first=away<.5,home=t>D-.2&&t<E-.02;dim(first?0:.62,c,-1.7,true);
   desk1.visible=reader.root.visible=first;back.visible=!first;
   if(first){
    // He turns two pages, stops to think with the book lying still, and goes on with the third.
    const flip=t<2/.9?t*.9%1:clamp((t-4.9)/1.1),f=t<A+.8?S(.15,.85,flip):0;leafTurn.rotation.z=f*PI*.98;leafTurn.visible=t<A+.6&&flip>.12&&flip<.88;reader.root.position.set(-.04,0,-.62+reader.closer);own.visible=home;
    if(!home){const scratch=S(2.3,2.95,t)*(1-S(4.15,4.8,t));reader.pose(sit({nod:.44-.14*scratch,bow:.24-.08*scratch,turn:.10*sin(t*1.3),hands:{R:between(reader.arm('R',1,{at:[mix(-.13,.15,f),.795+.075*sin(PI*f),.57-reader.closer],hold:PINCH,along:[.18,-.34,1],up:[1,.25,0],pole:[-.85,-.6,-.35],grip:'pinch'}),reader.arm('R',1,{at:[-.088,1.275+.008*sin(t*13),.085],hold:tipOf('rest',1),along:[.30,.92,-.22],up:[0,-.22,-1],pole:[-.95,-.5,-.1],grip:'rest'}),scratch),L:reader.lay('L',[.205,.785,.44])}}))}
    else if(t<P)reader.pose(sit(follows(t)));
    else{const look2=S(P+.5,P+1.0,t)*(1-S(E-1.3,E-.7,t));reader.pose(sit({nod:mix(.28,.20,look2),bow:.10,turn:mix(.24,-.10,look2),hands:{L:reader.read('L',1,{at:[.07,1.075,.40],hold:SHEET,lean:.05,look:.62,grip:'tablet'}),R:reader.lay('R',[-.21,.785,.40])}}))}
    own.visible=home&&t>=P;
   }
   // He compares it with his own copy.
   place(same,.34,.46,.5);show(same,first&&home?pop(P+1.1,t,.45)*(1-S(E-.9,E-.4,t)):0);
   ask.visible=false;if(first)return;
   // The pages come in and stand on the rail. The light reads them from top to bottom.
   const open=new Float32Array(18);
   pages.forEach((g,n)=>{const land=Q(A+.0+n*.16,A+.95+n*.16,t);g.position.set(pageX[n],TOP+.030+H1/2-.004+.75*(1-land),-.33+.55*(1-land));g.rotation.set(LEAN-.9*(1-land),0,.25*(1-land)*(n-1));g.visible=land>.001;const r=clamp((t-READ[n])/PASS),on=t>READ[n]&&r<1;const {lit2,ray,veil2}=g.userData;if(lit2.userData.read)lit2.userData.read.value=r;lit2.visible=r>0;ray.visible=veil2.visible=on;ray.position.y=(.5-r)*H1;veil2.position.y=(.5-r)*H1+.045;g.updateMatrixWorld(true)});
   // Every word that is read goes into the drawer of its first letter.
   slips.forEach((g,n)=>{const w=data.words[n],s=leaveAt[n],u=(t-s)/FLY,d=drawers[drawerOf(w.text)],k=drawerOf(w.text);open[k]=max(open[k],.62*S(s+FLY-.62,s+FLY-.12,t)*(1-S(s+FLY+.22,s+FLY+.62,t)));g.visible=u>0&&u<1.12;if(!g.visible)return;
    const from=onPage(w.page-1,w.box),a=Q(0,.86,u),fall=S(.86,1.10,u);a0.lerpVectors(from,v3(mix(from.x,d.x,.4),from.y-.05,.42),a);b0.lerpVectors(v3(mix(from.x,d.x,.4),from.y-.05,.42),v3(d.x,d.y+.135,.105),a);g.position.lerpVectors(a0,b0,a);g.position.y-=.115*fall;q0.setFromEuler(e0.set(LEAN,0,.12*sin(n*3)*sin(PI*a)));g.quaternion.copy(q0).slerp(camera.quaternion,.6*sin(PI*a));g.scale.setScalar(mix(.25,1,S(0,.25,u))*mix(1,.92,fall))});
   // The question is typed, and the drawers of its words open.
   const len=now2.typed.length,n=t>B+1.98?len+1:min(len,max(0,floor((t-B-.55)/min(.105,1.36/len))));if(n!==typed){typed=n;ask.userData.map.redraw(n)}const showing=pop(B+.05,t,.55)*(1-S(C-.35,C+.1,t));place(ask,0,.425,.42);show(ask,showing*.80);
   if((t>B+3.75)!==lit3){lit3=t>B+3.75;index.forEach(o=>o.g.userData.map.redraw(lit3?1:0))}
   index.forEach(({g,drawer},k)=>{const s=openAt[k],o=Q(s-.35,s+.25,t)*(1-Q(C-.10,C+.65,t)),up=Q(s+.05,s+.70,t)*(1-Q(C-.35,C+.30,t));const i2=drawers.indexOf(drawer);open[i2]=max(open[i2],o);g.visible=up>.01;const beside=index.slice(0,k).filter(q=>q.drawer===drawer).length;g.position.set(drawer.x+.115*beside,drawer.y-.085+(.215+.05*beside)*up,.105-.024*beside);g.rotation.set(-.24,0,0);g.scale.setScalar(1);g.updateMatrixWorld(true)});
   drawers.forEach(({g,cards},k)=>{g.position.z=.262*open[k];cards.visible=open[k]>.01});
   // The number that all three cards share leads to one passage on page 2.
   const target=onPage(now2.hits[0].page-1,now2===data?[84,523,540,551]:spotAt(),.012),run=S(B+4.0,B+4.9,t),fade=1-S(C-.15,C+.35,t);spotOn.material.opacity=.42*S(B+4.75,B+5.0,t)*(1-S(C+1.3,C+1.6,t));threads.forEach((m,k)=>{m.visible=run>.01&&fade>.01&&k<asked.length&&now2.index[asked[k]].some(q=>q[0]===best);if(!m.visible)return;const list2=now2.index[asked[k]],cols=list2.length>4?3:list2.length>1?2:1,rows=Math.ceil(list2.length/cols),p=list2.findIndex(q=>q[0]===best),cw=min(200,618/cols),ch=min(190,630/rows),X=(p%cols-(cols-1)/2)*cw/678*.226,Y=(.5-(240+ch/2+floor(p/cols)*ch)/900)*.300;
    a0.copy(index[k].g.localToWorld(v3(X,Y+.022,.008)));const mid=v3(mix(a0.x,target.x,.45),TOP+.20,.34),curve=new T.QuadraticBezierCurve3(a0.clone(),mid,target.clone()),pts=curve.getPoints(40).slice(0,max(2,round(41*run)));m.geometry.dispose();m.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.0034,8);m.material.opacity=.92*fade});
   // The three passages leave their pages and take their places.
   const rise=Q(C-.15,C+.55,t);stairs.visible=rise>.01;stairs.scale.set(1,max(.01,rise),1);stairs.position.y=TOP*(1-max(.01,rise));
   hits.forEach(({g,medal,rod,h,box,to},k)=>{const s=C+.35+[.95,.50,.05][k],u=Q(s,s+1.15,t),from=onPage(h.page-1,[61,box[1],551,box[3]],.012);g.visible=t>s-.35;const lift=S(s-.35,s,t);g.position.lerpVectors(from,to,u);g.position.z+=.34*sin(PI*u)+.03*lift*(1-u);g.position.y+=.06*sin(PI*u);g.rotation.set(LEAN*(1-u)-.05*u,0,0);const small2=W1/PW*490/SW;g.scale.setScalar(max(.001,mix(small2,1,Q(0,1,u))));
    const m=pop(s+1.10,t,.45);medal.visible=m>.01;medal.position.set(-.535,to.y,to.z+.012);medal.scale.setScalar(max(.001,m));medal.rotation.set(0,.35*sin(t*1.4+k),0);const b=S(s+1.2,s+1.9,t),{y,z,w}=rod.userData;rod.visible=b>.01&&rise>.98;rod.scale.x=max(.001,b);rod.position.set(-.44+w*b/2,y,z)});
  };
 }
};
