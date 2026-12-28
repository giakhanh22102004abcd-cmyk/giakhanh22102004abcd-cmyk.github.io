/* Durian leaf: a camera looks at the tree, photographs one leaf, the AI finds the dead tissue, the
   grower reads the name of the disease on his phone, and walks to the very tree to check it and fence
   it off. The leaf shows anthracnose, the sample case of the project's own app: dead tissue that
   creeps in from the tip and the margin, with rings and a dark rim. The phone shows the real app. */
importScripts('/scripts/films/man.js','/scripts/films/places.js');
const A=5,B=9.8,C=15.4,D=20.8,E=self.wide?28.4:27,X=D+.12,Y=C+1.55; // where each step ends, the cut from the message to the walk, and before it the cut to the phone in his hand
self.film={
 name:'leaf',cut:[Y,X],tone:'green',steps:[A,B-A,C-B,D-C,E-D],reach:5.2,soft:.022,exposure:1.12,light:{sun:3.4,sky:1.35,fill:1.25,rim:2.2,warm:0xffe6c0,above:0xd6ecd8,below:0x3a4a2a},
 camera(t){
  if(self.wide)self.way2??=path([
   [X,.1,.95,-.3,9.6,.42,.95],[D+1.7,-.2,.95,.0,8.2,.44,.25],[D+3.3,-.25,1.0,.35,6.9,.31,-.60],[D+4.9,.02,1.04,.62,5.9,.18,-1.28],[E-.7,.05,1.06,.62,5.7,.16,-1.46],[E,.45,1.66,.3,7.8,.05,-1.15]]);
  self.way??=path([
   [0,.45,1.66,.3,7.8,.05,-1.15],[A-.4,.75,1.8,.4,6.6,.05,-.34],[A+1.5,.74,2.28,.6,3.9,.03,-.04],[B-.6,.74,2.3,.6,3.7,.03,.12],
   [B+.9,.74,2.42,.9,4.3,.0,.22],[C-.2,.74,2.42,.9,4.1,.0,.5],
   [C+1.1,-1.90,1.30,2.32,2.75,.05,.66],[Y,-1.90,1.32,2.32,2.45,.06,.80]]);
  self.way2??=path([
   [X,.1,.95,-.3,9.6,.44,.95],[D+1.7,-.2,.95,.0,8.4,.48,.25],[D+3.3,-.25,1.05,.35,7.2,.34,-.60],[E-1.2,.1,1.36,.80,4.9,.12,-1.50],[E-.7,.12,1.40,.80,4.9,.10,-1.42],[E,.45,1.66,.3,7.8,.05,-1.15]]);
  // The phone in his hand, as he sees it himself, with the garden out of focus behind it.
  if(t>=Y&&t<X&&self.held){const u=(t-Y)/(X-Y);return {...held,far:self.trial?mix(.40,.335,u*u*(3-2*u)):mix(.45,.37,u*u*(3-2*u)),turn:held.turn+mix(-.05,.05,u)}}
  return t<X?way(t):way2(t);
 },
 async build(scene){
  let text=await(await fetch('/durian-model.js')).text();
  const swap=(a,b)=>{if(!text.includes(a))throw Error('durian-model: '+a.slice(0,50));text=text.replace(a,()=>b)};
  swap(text.slice(text.indexOf(' spot(375,425,89,73)'),text.indexOf(' for(let k=0;k<field.length;k++){\n  const d=field[k];if(d>1.64)')),`
 for(let j=0;j<1024;j++)for(let i=0;i<512;i++){
  const x=(i-256)/256,n=.95*noise(i*.017,j*.016)+.44*noise(i*.055,j*.05)+.2*noise(i*.16,j*.15);
  const tip=j/(300+(x>0?175:95)*x*x+165*n),patch=Math.hypot((i-532)/132,(j-655)/112)+.62*n,left=Math.hypot((i+14)/64,(j-560)/74)+.6*n;
  field[j*512+i]=Math.min(tip,patch,left);
 }
`);
  swap('const c=out?[205,166,46]:[72+124*dry,30+91*dry,13+58*dry];','const c=out?[196,172,58]:[70+132*dry,38+136*dry,25+122*dry];');
  swap('Math.max(0,1-(d-1)*2.02','Math.max(0,1-(d-1)*4.4');
  swap('return {group,tick,focus};','return {group,tick,focus,sweep,power,segmented};');
  (0,eval)(text);
  const [blade,bark]=await Promise.all([picture('leaf-surface.webp?v=2'),picture('bark.webp')]),m=self.buildDurianModel(T,blade,bark);
  const [grove,...finder]=m.group.children,[leaf,canopy]=grove.children;finder.forEach(o=>{o.visible=false});m.tick(0,0);
  leaf.children.forEach((o,i)=>{o.visible=i===0||i===2||i===3});addFruit(canopy);

  /* The orchard: the photographed far view, soil and grass, the tree with the camera, and rows behind it. */
  const trunk=(x,z)=>x*x+(z+.2)**2<.10||(x-1.78)**2+(z-1.05)**2<.05;
  const land=await outdoors(scene,{plate:2,radius:19,horizon:.70,eyeLevel:1.5,near:6.6,blades:11000,height:.15,power:.92,bare:trunk});
  const near=group(scene),tree=group(near,m.group);tree.position.y=2.10;
  const SIZE=.27,stem=PETIOLE.clone().multiplyScalar(leaf.scale.x).applyQuaternion(leaf.quaternion).add(leaf.position),tilt=leaf.rotation.z,at=v3();
  const big=leaf.clone();
  const sway=t=>{m.tick(t,-t*.3);grove.position.set(0,0,0);grove.rotation.set(0,-.15,0);grove.scale.setScalar(1);
   leaf.scale.setScalar(SIZE);leaf.rotation.set(.08+.03*sin(t*.9),.12+.03*sin(t*.7),tilt+.02*sin(t*1.1));leaf.position.copy(stem).sub(at.copy(PETIOLE).multiplyScalar(SIZE).applyQuaternion(leaf.quaternion))};
  sway(6);
  const rows=[[-8.2,-6.6,1.15,1.1],[1.6,-10.4,1.2,3.0],[10.2,-4.2,1.15,4.7],[-10.4,3.4,1.2,2.2],[2.6,10.6,1.2,5.2]].map(([x,z,s,r])=>{const c=canopy.clone(),g=group(scene,c);c.position.set(.12,2.12,.24);g.scale.setScalar(s);g.rotation.y=r;g.position.set(x,-.02,z);return g});
  const src=await(await fetch('/field-world.js')).text(),kit=new Function(src.slice(src.indexOf('const MINT='),src.indexOf('async function build(level){')).replace(/let renderer[^;]*;/,'')+'\nreturn {lookout,wires,beam}')();
  const mast=kit.lookout(2.45);mast.post.position.set(1.78,2.45,1.05);near.add(mast.post);
  near.updateMatrixWorld(true);
  const target=leaf.localToWorld(onLeaf(leaf,.62,.84)),lens=v3();
  mast.post.rotation.y=Math.atan2(target.x-1.78,target.z-1.05);mast.solar.rotation.y=.4-mast.post.rotation.y;near.updateMatrixWorld(true);mast.head.lookAt(target);kit.wires(mast);
  const beam=kit.beam();near.add(beam.root);beam.root.traverse(o=>{if(o.material)o.material.toneMapped=false});
  soften(near,.5);rows.forEach(g=>soften(g,.45));beam.root.traverse(o=>{o.castShadow=o.receiveShadow=false});
  const aimAt=(p,k,size)=>{near.updateMatrixWorld(true);mast.head.lookAt(p);near.updateMatrixWorld(true);mast.body.localToWorld(lens.set(0,0,.26));const reach=lens.distanceTo(p);beam.root.position.copy(lens);beam.root.lookAt(p);beam.root.children[0].scale.set(size,size,reach);beam.frame.scale.set(size,size,1);beam.frame.position.z=reach;beam.show(k)};
  const tour=new T.CatmullRomCurve3([v3(-.95,2.6,.3),v3(-.2,3.2,.2),v3(.75,2.75,.1),v3(.5,2.15,.5),v3(-.55,1.95,.6),v3(.25,2.2,.7),target]);

  /* The photo is taken by the scene itself, from the side of the camera. */
  const middle=leaf.localToWorld(onLeaf(leaf,.5,.52)),eyeOf=new T.PerspectiveCamera(20,1.6,.05,60);eyeOf.position.copy(middle).add(v3(.25,.06,2.75));eyeOf.lookAt(middle);
  beam.show(0);mast.post.visible=false;look.copy(middle);follow(0);
  for(let i=0;i<2;i++)renderer.render(scene,eyeOf);
  const shot=new OffscreenCanvas(960,600);shot.getContext('2d').drawImage(canvas,0,0,960,600);mast.post.visible=true;
  const photoMap=new T.CanvasTexture(shot);photoMap.colorSpace=T.SRGBColorSpace;photoMap.anisotropy=8;
  const photo=plate3(1.42,.94,photoMap,{thick:.03,r:.05,edge:0xffffff,rim:.045});scene.add(photo);photo.traverse(o=>{o.castShadow=false});
  const flash=put(new T.PlaneGeometry(40,40),air(0xffffff,0,{depthTest:false}),0,0,0,scene);flash.renderOrder=99;
  const star=new T.Sprite(new T.SpriteMaterial({map:sheet(256,256,x=>{const g=x.createRadialGradient(128,128,2,128,128,126);g.addColorStop(0,'#fff');g.addColorStop(.18,'#d9fff1cc');g.addColorStop(1,'#d9fff100');x.fillStyle=g;x.fillRect(0,0,256,256)}),blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));scene.add(star);

  /* The leaf, large, in front of the blurred orchard. */
  const hero=group(scene),turning=group(hero,big);big.children.forEach((o,i)=>{o.visible=i<=3});big.position.set(0,0,0);big.rotation.set(0,0,0);big.scale.setScalar(1);big.position.y=-.18;
  big.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});hero.userData={nod:0,solid:true};facing.push(hero);
  const wounds=[[.50,.83,.60,.52,.0],[.93,.36,.30,.36,.3],[.05,.45,.24,.26,-.2]].map(([u,v,a,b,turn],n)=>{
   const g=group(big),c=onLeaf(leaf,u,v);g.position.copy(c);g.position.z+=orbit?.03:.14;
   const line=new T.CatmullRomCurve3(Array.from({length:28},(_,i)=>{const q=i/28*2*PI,w=1+.05*sin(3*q+n);return v3(a*w*cos(q),b*w*sin(q),0)}),true);
   put(new T.TubeGeometry(line,120,.017,10,true),lit(0xff8a2b,1.25,{depthTest:false,transparent:true}),0,0,0,g).renderOrder=8;g.rotation.z=turn;return g});
  const soft=new T.CanvasTexture(land.picture);soft.colorSpace=T.SRGBColorSpace;soft.repeat.set(1,.625);soft.offset.set(0,.30);
  self.show=[hero];
  const mist=put(new T.PlaneGeometry(1.6,1),new T.MeshBasicMaterial({map:soft,color:new T.Color(.62,.66,.62),transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false}),0,0,0,scene);mist.userData.f=.35;curtains.push(mist);

  /* The grower, and his phone with the real screens of the app. */
  const grower=await man({who:'grower',hat:leafHat()});scene.add(grower.root);
  const screens=await Promise.all([1,2,3].map(async i=>createImageBitmap(await(await fetch(`/scripts/films/ui/durian-${i}.webp`)).blob())));
  let sample=null; // the photo that the visitor has chosen, with the pages that the app shows for it
  const paint=(x,w,H,k=0)=>{ // the answer slides in over the start page, then moves on to what the grower should do
   const pages=sample?.pages||screens,a=S(.02,.16,k),b=pages[2]?S(.56,.74,k):0,page='#eff0f5',top=statusBar(x,w,H,{back:page}),h=w*1688/780,bar=h*.0655,foot=h*.0755,body=H-top-bar-foot;
   x.save();x.beginPath();x.rect(0,top,w,H-top);x.clip();x.drawImage(screens[0],-w*.3*a,top,w,h);
   if(a>0){const dx=w*(1-a);x.beginPath();x.rect(dx,top,w,H);x.clip();x.fillStyle=page;x.fillRect(dx,top,w,H);
    x.save();x.beginPath();x.rect(dx,top+bar,w,body);x.clip();const part=(im,y)=>x.drawImage(im,0,im.height*bar/h,im.width,im.height*body/h,dx,top+bar+y,w,body);part(pages[1],-body*b);if(b>0)part(pages[2],body*(1-b));x.restore();
    const im=pages[1];x.drawImage(im,0,0,im.width,im.height*bar/h,dx,top,w,bar);x.drawImage(im,0,im.height*(1-foot/h),im.width,im.height*foot/h,dx,H-foot,w,foot)}
   x.restore();
  };
  const own=give(grower,'R',device(sheet(780,1688,paint)),INPALM);
  const bell=plate3(.15,.15,sheet(256,256,(x,w)=>{x.fillStyle='#ff8a2b';x.fillRect(0,0,w,w);icon(x,'bell',w/2,w/2,168,'#fff')}),{r:.075,edge:0xffb070,thick:.016});scene.add(bell);bell.userData.flat=true;

  /* The sick tree gets a ring, a fence of stakes and tape, and the grower comes to look. */
  const R=1.25,foot=v3(-.12,0,-.05),ring=halo(.62,0xff5a1f,1.6,.022);ring.position.copy(foot).y=.05;scene.add(ring);
  const posts=Array.from({length:12},(_,i)=>{const a=i/12*2*PI+.2,g=group(scene);g.position.set(foot.x+R*cos(a),0,foot.z+R*sin(a));put(new T.CylinderGeometry(.017,.021,.78,12),clay(0xd9b98a,{roughness:.85}),0,.39,0,g);put(new T.CylinderGeometry(.019,.019,.10,12),clay(0xff5a1f),0,.70,0,g);return {g,i,a}});
  const stripes=sheet(256,32,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#f04a1c';for(let i=-1;i<9;i++){x.beginPath();x.moveTo(i*32,h);x.lineTo(i*32+16,h);x.lineTo(i*32+32,0);x.lineTo(i*32+16,0);x.fill()}});stripes.wrapS=T.RepeatWrapping;stripes.repeat.set(3,1);
  const tapes=posts.map((p,i)=>{const n=posts[(i+1)%posts.length],a=p.g.position,b=n.g.position,g=new T.PlaneGeometry(1,.05,10,1),q=g.attributes.position;for(let k=0;k<q.count;k++){const u=q.getX(k)+.5;q.setXYZ(k,mix(a.x,b.x,u),.68+q.getY(k)-.035*sin(PI*u),mix(a.z,b.z,u))}g.computeVertexNormals();const t=put(g,new T.MeshStandardMaterial({map:stripes,side:T.DoubleSide,roughness:.5}),0,0,0,scene);return t});
  const warn=plate3(.52,.52,sheet(256,256,(x,w)=>{x.fillStyle='#e8501b';x.fillRect(0,0,w,w);icon(x,'warn',w/2,w/2-6,172,'#fff')}),{r:.26,edge:0xffffff,thick:.04});warn.userData.nod=.8;scene.add(warn);
  // From the path to the tree, a few unhurried steps.
  const from=v3(-4.4,0,.4),to=v3(-.02,0,1.66),stand=v3(-1.95,0,2.25),way=to.clone().sub(from),far=way.length();
  const eyeLine=v3(),right=v3(),front=v3();
  // Whoever turns the scene until he stands in the crown sees through it.
  self.clearing=eye=>{tree.visible=Math.hypot(eye.x,eye.z+.2)>2.05||eye.y<.9};
  // How he stands and holds the phone while he reads, and the view on it.
  const reads=(up,k=0,aside=0)=>({hands:{R:grower.read('R',up,{grip:aside>0?['phone','side',aside]:k>0?['phone','swipe',k]:'phone'})},turn:-.10*up,nod:.40*up,bow:.03});
  grower.root.position.copy(stand);grower.root.rotation.y=.62;grower.pose(reads(1));self.held=onto(own,{side:.02,over:.14,dx:.012,dy:-.004,hat:true,frame:{wide:{cx:.70,cy:.50,zoom:1},square:{cx:.52,cy:.48,zoom:1.02}}});self.subject=[grower.root];
  /* To try: a real photo. It comes up to the viewer, the AI goes over it, and the phone shows what the app has answered.
     The pages were photographed in the app itself (scripts/films/ui/leaf-*.webp). */
  const print=orbit&&(()=>{
   const map=sheet(640,640,(x,w,h,im)=>{x.fillStyle='#dfe5df';x.fillRect(0,0,w,h);if(im?.width){const k=max(w/im.width,h/im.height);x.imageSmoothingQuality='high';x.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2,im.width*k,im.height*k)}}),g=plate3(1.06,1.06,map,{thick:.03,r:.04,edge:0xffffff,rim:.045});scene.add(g);g.traverse(o=>{o.castShadow=false});g.visible=false;
   const line=put(new T.PlaneGeometry(1.04,.010),lit(0x5ff0b4,1.5,{transparent:true}),0,0,.024,g),glow=put(new T.PlaneGeometry(1.04,.16),new T.MeshBasicMaterial({map:sheet(16,128,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5ff0b400');q.addColorStop(1,'#5ff0b4');x.fillStyle=q;x.fillRect(0,0,w,h)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:.42}),0,0,.022,g);line.castShadow=glow.castShadow=false;return {g,map,line,glow}})();
  if(orbit){
   const SAMPLES={healthy:['healthy',1,'Lá khỏe, độ chắc 99,2%. Chưa cần làm gì, cứ thăm vườn đều.','Healthy leaf, 99.2% sure. Nothing to do but to keep visiting the garden.'],
    algal:['algal_spot',1,'Đốm rong, độ chắc 99,4%. Ứng dụng nói luôn việc nên làm trước.','Algal spot, 99.4% sure. The app also says what to do first.'],
    thrips:['field_thrips',1,'Bọ trĩ, độ chắc 99,3%. Ứng dụng nhận ra cả sâu hại, không chỉ vết bệnh trên lá.','Thrips, 99.3% sure. The app knows pests as well, not only the marks of a disease.'],
    coffee:['coffee',0,'Không nhận ra cây trong ảnh nên ứng dụng không gọi tên bệnh nào.','It finds no plant in the photo, so the app names no disease.']};
   const CUT=2.5,load=async f=>createImageBitmap(await(await fetch(f)).blob());
   let wanted=null;self.act=async key=>{
    wanted=key;if(key===null){sample=null;return}
    const [file,more,vi,en]=SAMPLES[key],[photo2,...pages]=await Promise.all([load(`/demo/leaf/samples/${file}.jpg`),load(`/scripts/films/ui/leaf-${key}-2.webp`),...(more?[load(`/scripts/films/ui/leaf-${key}-3.webp`)]:[])]);
    if(wanted!==key)return; // another photo was chosen meanwhile
    print.map.redraw(photo2);sample={pages:[screens[0],...pages]};own.userData.map.redraw(0);
    return {from:B-.55,to:X-.6,run:CUT+(X-.6)-(Y+.05),bare:true,say:[vi,en],second:c=>c<CUT?B-.55+.16*c:Y+.05+(c-CUT)};
   };
  }
  self.anchors={camera:p=>mast.body.getWorldPosition(p),leaf:p=>leaf.localToWorld(p.copy(onLeaf(leaf,.5,.6))),wound:p=>wounds[0].getWorldPosition(p),wound2:p=>wounds[1].getWorldPosition(p),phone:p=>own.getWorldPosition(p),fence:p=>p.set(foot.x,.68,foot.z).addScaledVector(right,R),grower:p=>grower.root.getWorldPosition(p)};
  return (t,i,c)=>{
   right.set(cos(c.turn),0,-sin(c.turn));eyeLine.set(sin(c.turn),0,cos(c.turn));sway(t);
   // The camera on its mast searches the crown and stops at the sick leaf.
   const u=t<A-.6?Q(0,A-.6,t)*.93+.04*sin(t*2.2):.93+.07*S(A-.6,A+.6,t),lock=S(A-.2,A+1.1,t);
   aimAt(tour.getPoint(clamp(u)),(1-S(A+2.6,A+3.2,t))*(t>E-1?S(E-.3,E+.5,t):1)*(.62+.04*sin(t*7)),mix(1.15,.56,lock));
   const s=A+1.75,f=t<s?0:Math.exp(-(t-s)*7);front.copy(eye).lerp(look,.12);flash.position.copy(front);flash.quaternion.copy(camera.quaternion);flash.material.opacity=(orbit?.10:.85)*f;flash.visible=f>.01;
   star.visible=f>.01;star.position.copy(lens);star.scale.setScalar(1.7*f+.01);
   // The photo leaves the camera, comes up to the viewer and becomes the leaf.
   const k=Q(s+.15,s+1.35,t),lift=Q(B-.7,B+.6,t);photo.visible=t>s+.12&&t<B+1.15;
   if(photo.visible){const rest=look.clone().addScaledVector(eyeLine,1.0).addScaledVector(right,-.42).add(v3(0,-.22,0)),upper=look.clone().addScaledVector(eyeLine,1.0);
    photo.position.copy(lens).lerp(rest,k).lerp(upper,lift);photo.scale.setScalar(mix(.05,.52,k)*mix(1,1.7,lift)*(1-S(B+.6,B+1.1,t)));photo.userData.roll=mix(1.2,-.06,k)*(1-lift);photo.userData.yaw=(1-k)*2.5}
   if(print){const c=self.clock,{g,line,glow}=print;g.visible=!!sample&&t<Y;if(g.visible){
    photo.visible=false;const come=Q(0,.95,c),q=(c-1.05)/1.25;g.position.copy(look).addScaledVector(eyeLine,1.0).add(v3(0,-1.25*(1-come),0));g.scale.setScalar((self.wide?.74:.82)*mix(.7,1,come));g.userData.yaw=1.9*(1-come)+.06*sin(c*1.6);g.userData.roll=.22*(1-come);
    line.visible=glow.visible=q>0&&q<1;line.position.y=mix(.52,-.52,clamp(q));glow.position.y=line.position.y+.08}}
   const h=pop(B+.45,t,.9)*(1-Q(C-.1,C+.7,t));hero.visible=mist.visible=h>.01;const gone=dissolve(S(B+.2,B+.9,t)*(1-S(C-.1,C+.5,t)));
   near.visible=gone<.985;self.pivot=h>.01?look.clone().addScaledVector(eyeLine,1.1*min(1,h)):null;
   if(hero.visible){hero.position.copy(look).addScaledVector(eyeLine,1.1);hero.scale.setScalar(max(.01,(self.wide?.leaf||.345)*h));mist.position.copy(look).addScaledVector(eyeLine,.35);mist.quaternion.copy(camera.quaternion);mist.scale.setScalar(2*(c.far-.35)*Math.tan(13*PI/180)*1.12);mist.material.opacity=gone;
    turning.rotation.set(-.06,(1-out(B+.4,B+1.9,t))*2*PI+.40*sin((t-B)*1.05),.52+.03*sin(t));
    m.sweep.value=1.08-1.24*S(B+1.5,B+3.5,t);m.power.value=hump(B+1.4,B+1.6,B+3.4,B+3.7,t)*1.05;big.children[1].visible=t>B+1.5;wounds.forEach((w,n)=>{show(w,pop(B+[1.95,2.85,2.65][n],t,.5)*(1+.035*sin(t*5+n)))})}
   // The grower feels the phone buzz, reads, then walks to the tree.
   grower.feel({smile:t<X?.05:.2,worry:hump(C+1.2,C+2,D,X,t)*.7});
   grower.root.visible=gone<.985&&t>C-.6&&t<E-.02;
   if(grower.root.visible){
    if(t<X){grower.root.position.copy(stand);grower.root.rotation.y=.62;own.visible=true;const long=!sample||!!sample.pages[2];grower.pose(reads(S(C+.1,C+.9,t),long?S(Y+2.15,Y+2.8,t)*(1-S(Y+3.1,Y+3.5,t)):0,!sample?0:long?1-S(Y+1.75,Y+2.15,t)+S(Y+2.95,Y+3.3,t):1))}
    else{const g=clamp((t-D-.6)/3.5),e=g<1?g:1,w=far*e*(1.0),done=S(D+3.7,D+4.3,t);grower.root.position.copy(from).addScaledVector(way,w/far);grower.root.rotation.y=mix(Math.atan2(way.x,way.z),3.02,done);own.visible=true;
     const p=grower.walk(w,1-S(.93,1,g));// At the fence he takes one more photo of the leaf, from close by.
     p.hands={R:grower.read('R',done,{at:[.02,1.50,.46],look:.16,up:.97,lean:.06,swing:.36*p.swing.R*(1-done)})};p.nod=.02-.10*done;grower.pose(p)}
   }
   // The phone rings: a bell over it. Then the page of the app comes in, and he scrolls to what he should do.
   const p=pop(C+.75,t,.5)*(1-S(Y-.05,Y+.02,t));bell.visible=p>.01;if(bell.visible){own.getWorldPosition(bell.position);bell.position.addScaledVector(right,-.17).add(v3(0,.10,0));show(bell,p*.62*(1+.07*sin(t*22)))}
   if(t>C&&t<X+.3)own.userData.map.redraw(clamp((t-Y-.25)/(X-Y-.45)));
   const z=t-D;ring.visible=t>D+.4&&t<E-.02;show(ring,pop(D+.5,t,.6)*(1-S(E-.7,E-.2,t))*(1+.05*sin(t*6)));
   posts.forEach(q=>{const n=pop(D+2.0+q.i*.09,t,.4);q.g.visible=n>.01;q.g.scale.set(1,max(.01,n),1)});tapes.forEach((q,n)=>{q.visible=t>D+2.25+n*.09});
   warn.position.set(foot.x,4.15,foot.z);show(warn,pop(D+.4,t,.5)*(1-S(E-1.6,E-1.1,t)));
  };
 }
};
