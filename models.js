/* Local, procedural perspective illustrations. No network requests or measurements. */
(() => {
'use strict';
const PI=Math.PI, T=2*PI, {cos,sin,sqrt,pow,min,max,abs,round,floor,atan2,hypot}=Math;
const plus=(a,b)=>a.map((v,i)=>v+b[i]), mul=(a,t)=>a.map(v=>v*t),sub=(a,b)=>plus(a,mul(b,-1));
const unit=v=>mul(v,1/hypot(...v)),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=(x,l=0,h=1)=>min(h,max(l,x));
function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function circle(n,f){return Array.from({length:n},(_,i)=>f(T*i/n,i))}
function sprite(n,paint){
  const el=typeof document==='undefined'?new OffscreenCanvas(n,n):document.createElement('canvas');
  if(el.width!==n)el.width=n;
  if(el.height!==n)el.height=n;
  const c=el.getContext('2d');c.translate(n/2,n/2);c.scale(n/2,n/2);paint(c);return el;
}
function aura(c,r,x,y,size,colors){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 colors.forEach(([s,col])=>g.addColorStop(s,col));
 c.fillStyle=g;c.fillRect(x-size,y-size,2*size,2*size);
}
const halo=(tone)=>sprite(96,c=>aura(c,1,0,0,1,[[0,'#ffffff'],[.07,tone],[.19,tone+'aa'],[.44,tone+'37'],[1,tone+'00']]));
function orchardSprite(n,paint){
 const el=sprite(n,paint),c=el.getContext('2d');
 // Cache the raster once so hundreds of instances never repeat vector shading.
 c.resetTransform();c.putImageData(c.getImageData(0,0,n,n),0,0);
 return el;
}
function barkTexture(id){
 const R=rng(210+id*47);
 return orchardSprite(168,c=>{
   // Tapered ochre cambium ridges, deep fissures and occasional moss.
   const g=c.createLinearGradient(-1,0,1,0);
   for(const [s,col] of [[0,'#221909'],[.14,'#43301d'],[.46,'#6d4524'],[.78,'#ac7642'],[.91,'#dda862'],[1,'#633715']])g.addColorStop(s,col);
   c.fillStyle=g;c.fillRect(-1,-1,2,2);
   for(let j=0;j<142;j++){
     let x=2*R()-1,y=2.2*R()-1.3,w=.008+R()**2*.09;
     c.beginPath();c.moveTo(x,y);
     for(let i=0;i<4;i++){x+=(R()-.5)*.115;y+=.027+R()*.124;c.lineTo(x,y)}
     c.lineWidth=w;c.lineCap='round';c.strokeStyle=j%3?'#2a180c55':'#f3c67b37';c.stroke();
     c.save();c.translate(w*.6,0);c.lineWidth=w*.22;c.strokeStyle='#ffd99148';c.stroke();c.restore();
   }
   for(let i=0;i<182;i++){
     let x=2*R()-1,y=2*R()-1,r=.01+R()**3*.059;
     c.fillStyle=i%4===0?'#d0c87f74':i%3===0?'#78902a88':i%2?'#301e0e6e':'#ac9b655e';
     c.beginPath();c.ellipse(x,y,r,r*.74,R(),0,T);c.fill();
   }
 });
}
function makeFruit(seed){
 const R=rng(seed);
 return orchardSprite(192,c=>{
  c.rotate((R()-.5)*.24);c.scale(.77,.935);
  const g=c.createRadialGradient(-.46,-.55,.08,.02,-.03,1.05);
  g.addColorStop(0,'#e5d962');g.addColorStop(.46,'#a5a130');g.addColorStop(.88,'#525007');g.addColorStop(1,'#1f2c09');
  c.fillStyle=g;c.beginPath();c.arc(0,0,.87,0,T);c.fill();
  // Project a spiral of pyramidal thorns on the fruit, far rim first.
  const spikes=284,theta=R()*T;
  for(let j=0;j<spikes;j++){
    const z=(j+.4)/spikes,a=j*2.399963+theta,r=.85*sqrt(1-z*z);
    const x=r*cos(a),y=r*sin(a),l=clamp(.19-.69*x-.73*y+.39*z+.14*R());
    const px=x*1.159-.029*z,py=y*1.163-.086*z;
    const u=.084+.041*R(),v=u*(.39+.61*z),angle=R()*.43;
    for(let k=0;k<4;k++){
      const b=k*PI/2+angle,b2=b+PI/2;
      c.beginPath();c.moveTo(px,py);c.lineTo(x+u*cos(b),y+v*sin(b));c.lineTo(x+u*cos(b2),y+v*sin(b2));c.closePath();
      const lum=4+([.31,.75,1.39,.56][k])*(11+l*39);
      c.fillStyle='hsl('+(51+20*(1-l))+',65%,'+lum+'%)';c.fill();
    }
  }
 });
}
function floralCluster(seed){
 const R=rng(seed);
 return orchardSprite(184,c=>{
   // Cauliflorous clusters hang below the branch with downward-facing bells.
   const bell=(x,y,scale)=>{
    c.strokeStyle='#aa722a';c.lineWidth=.04;c.beginPath();c.moveTo(0,-.77);c.quadraticCurveTo(.88*x,-.7,x,y);c.stroke();
    c.save();c.translate(x,y);c.rotate(-x*.55);c.scale(scale,scale);
    c.fillStyle='#ad8529';c.beginPath();c.ellipse(0,.029,.086,.124,0,0,T);c.fill();
    for(let i=0;i<12;i++){
      let x=(R()-.5)*.41,h=.36+.146*R();
      c.beginPath();c.moveTo(0,.08);c.quadraticCurveTo(x*.31,.41,x,h);c.lineWidth=.012;c.strokeStyle='#fff0a1';c.stroke();
      c.fillStyle='#fff6c7';c.beginPath();c.arc(x,h,.021,0,T);c.fill();
    }
    for(let k=-2;k<=2;k++){
      let x=k*.073;
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(x-.067,.1,x-.126,.37,x,.336);c.bezierCurveTo(x+.118,.31,x+.052,.151,0,0);
      c.fillStyle=['#ffe9ad','#fff6d4','#ffd783','#ffb93b','#be751c'][k+2];c.fill();
    }
    c.restore();
   };
   for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const x=(i-2)*(.28-.06*j)+.084*(R()-.5);
    bell(x,-.305+.44*j-.18*abs(x)+R()*.184,.83+.23*R());
   }
 });
}
function leafSpray(seed,level){
 const R=rng(seed);
 return orchardSprite(192,c=>{
  // Lanceolate sprays hung from a curved twig. Each half of each leaf has
  // its own reflection; the midrib, veins and edges follow the same curl.
  const lean=R()*.84-.42;
  for(let i=0;i<13;i++){
   const x=(R()-.5)*.91,y=-.06-R()*.43+abs(x)*.32;
   const slope=lean+x*1.29+(R()-.5)*.91;
   c.strokeStyle='#443416';c.lineWidth=.009;c.beginPath();c.moveTo(0,.086);c.quadraticCurveTo(x*.4,y-.12,x,y);c.stroke();
   const l=clamp(level+R()*.41-.16-.18*x+.036*i/11);
   const hue=132-68*l+R()*11,sat=42+24*l,L=4.8+31*l;
   const tone=(k,s=sat)=>'hsl('+hue+','+s+'%,'+min(87,L*k)+'%)';
   c.save();c.translate(x,y);c.rotate(-slope);c.scale(.63+R()*.57,.61+R()*.62);
   const tip=(R()-.5)*.28,bend=(R()-.5)*.21;
   const axis=t=>t*t*tip+2*t*(1-t)*bend;
   const g=c.createLinearGradient(-.071,-.03,.109,.67);
   g.addColorStop(0,tone(.47));g.addColorStop(.22,tone(1.14));g.addColorStop(.46,tone(1.39,sat*.78));
   g.addColorStop(.57,tone(1.09));g.addColorStop(.81,tone(.79));g.addColorStop(1,tone(.34));
   const rib=()=>c.quadraticCurveTo(bend,.33,tip,.66);
   for(const side of [-1,1]){
    const w=side*(.068+R()*.06);
    c.beginPath();c.moveTo(0,0);rib();
    c.bezierCurveTo(axis(.58)+w*.89,.38,axis(.18)+w*1.34,.071,0,0);
    c.closePath();c.fillStyle=g;c.fill();
    if(side>0){c.fillStyle='#03172266';c.fill()}
    c.lineWidth=.004;c.strokeStyle=side<0?'#ffdf8466':'#93b9b923';c.stroke();
    c.beginPath();
    for(let j=1;j<=9;j++){
     const t=j*.083;
     c.moveTo(axis(t),.66*t);c.quadraticCurveTo(axis(t+.04)+w*.45,t*.66+.032,axis(t+.1)+w*.71*sin((t+.13)*PI),t*.66+.081);
    }
    c.lineWidth=.005;c.strokeStyle=side<0?'#dbf4cf34':'#15201070';c.stroke();
   }
   c.beginPath();c.moveTo(0,0);rib();
   c.lineWidth=.007;c.strokeStyle=l>.65?'#fff2a698':'#afe0b662';c.stroke();
   c.restore();
  }
 });
}
function grassPatch(seed){
 const R=rng(seed);
 return orchardSprite(96,c=>{
   c.save();c.translate(0,.4);c.scale(1,.29);aura(c,1,0,0,1,[[0,'#15200ddd'],[1,'#14241300']]);c.restore();
   for(let i=0;i<40;i++){
     const x=(R()-.5)*1.37,y=.424+(R()-.5)*.29,h=.1+R()**2*.74,w=(R()-.5)*.82;
     const l=clamp(.18+R()*.62+(seed%4)*.06-.21*x);
     const g=c.createLinearGradient(0,y,0,y-h);
     g.addColorStop(0,'#243519');g.addColorStop(.64,'hsl('+(98-24*l)+',58%,'+(9+28*l)+'%)');
     g.addColorStop(1,'hsl('+(88-30*l)+',75%,'+(21+51*l)+'%)');
     c.fillStyle=g;c.beginPath();c.moveTo(x-.024,y);c.quadraticCurveTo(x,y-h*.81,x+w,y-h);c.quadraticCurveTo(x+.063,y-h*.67,x+.027,y);c.fill();
   }
 });
}
function fern(seed,flowers){
 const R=rng(seed);
 return orchardSprite(128,c=>{
  c.save();c.translate(0,.61);c.scale(1,.22);aura(c,1,0,0,1,[[0,'#0b1605f2'],[1,'#10231a00']]);c.restore();
  for(let i=0;i<9;i++){
   c.save();c.translate((R()-.5)*.17,.59);c.rotate((i-4)*.272+R()*.125);
   const h=(.65+.45*R())*(1.17-.08*abs(i-4)),l=clamp(.08+R()*.72+(seed%3)*.075);
   c.strokeStyle='#91a139';c.lineWidth=.016;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.15,-.71*h,0,-h);c.stroke();
   for(let j=1;j<8;j++){
     const p=j/8,xx=-.267*p*(1-p),yy=-h*p*(1.42-.42*p);
     for(let side of [-1,1]){
       c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+side*.16*(1-p),yy-.023,xx+side*.219*(1.1-p),yy-.137);
       c.quadraticCurveTo(xx+side*.101*(1-p),yy-.14,xx,yy);
       c.fillStyle='hsl('+(103-33*l)+',64%,'+(11+31*l+12*p+(side<0?6:-6))+'%)';c.fill();
     }
   }
   if(flowers && i%2===0){
     c.translate(0,-h);
     for(let k=0;k<5;k++){
      c.rotate(T/5);c.fillStyle=flowers===1?'#fffdda':'#eba2f8';c.beginPath();c.ellipse(0,-.068,.033,.066,0,0,T);c.fill();
     }
     c.fillStyle='#efa718';c.beginPath();c.arc(0,0,.044,0,T);c.fill();
   }
   c.restore();
  }
 });
}
function soilPatch(seed,type){
 const R=rng(seed);
 return orchardSprite(86,c=>{
   aura(c,.94,0,0,1,[[0,type?'#789224cf':'#5b3a1eda'],[1,type?'#65763200':'#291a0b00']]);
   for(let i=0;i<100;i++){
     const a=i*2.4,r=.82*sqrt(R()),x=cos(a)*r,y=sin(a)*r;
     const tone=type?62+R()*29:25+R()*10,l=(type?19:11)+R()*(type?34:24);
     const s=(.36+R())*(1-r*.88),alpha=min(.98,.94-r*.82);
     c.fillStyle='hsla('+tone+',48%,'+l+'%,'+alpha+')';c.beginPath();c.ellipse(x,y,.19*s,.15*s,R(),0,T);c.fill();
     c.fillStyle='hsla('+tone+',68%,'+(l+22)+'%,'+alpha*.77+')';c.fillRect(x-.061*s,y-.089*s,.087*s,.07*s);
   }
 });
}
function rockPatch(seed){
 const R=rng(seed);
 return orchardSprite(112,c=>{
   c.save();c.translate(0,.41);c.scale(1,.36);aura(c,1,0,0,1,[[0,'#150d06ea'],[1,'#150d0600']]);c.restore();
   c.save();c.beginPath();
   for(let j=0;j<15;j++){
    let a=T*j/15,r=.67+.201*R(),x=r*cos(a),y=.74*r*sin(a);
    if(j)c.lineTo(x,y);else c.moveTo(x,y);
   }
   c.closePath();c.clip();
   const g=c.createLinearGradient(0,-.66,.26,.53);
   for(const [v,col] of [[0,'#ecd7a3'],[.29,'#ada075'],[.56,'#766547'],[.77,'#4c432c'],[1,'#201d0c']])g.addColorStop(v,col);
   c.fillStyle=g;c.fillRect(-1,-1,2,2);
   for(let i=0;i<105;i++){
     const x=R()*1.5-.75,y=R()*1.08-.54;
     c.fillStyle=i%3?'#231e153e':'#fffad362';c.beginPath();c.ellipse(x,y,.09*R(),.051*R(),R(),0,T);c.fill();
   }
   c.strokeStyle='#21150c77';c.lineWidth=.018;c.beginPath();c.moveTo(-.08,-.6);c.lineTo(.05,-.33);c.lineTo(-.07,-.23);c.lineTo(.13,.15);c.stroke();
   c.restore();
 });
}
function beeImage(frame,side){
 // Small prelit sprites. Frame five is a pollen-loaded guest returning home.
 return orchardSprite(100,c=>{
  c.scale(side,1);c.lineCap='round';c.lineJoin='round';
  const feeding=frame===4,loaded=frame>=5;
  const oval=(x,y,w,h,a,color)=>{
   c.beginPath();c.ellipse(x,y,w,h,a,0,T);c.fillStyle=color;c.fill();
  };
  const stick=(coords,W,col)=>{
   c.beginPath();coords.forEach(([x,y],j)=>j===0?c.moveTo(x,y):c.lineTo(x,y));c.lineWidth=W;c.strokeStyle=col;c.stroke();
  };
  for(let i=0;i<3;i++){
   const x=-.36+i*.18;
   stick([[x,.14],[x+.02,.27],[x-.01+i*.13,.43],[x-.055+i*.16,.46]],.036,'#352317');
  }
  stick([[-.55,0],[-.716,-.25],[-.88,-.23]],.022,'#392512');
  stick([[-.55,.075],[-.79,-.065],[-.91,.03]],.018,'#4e2c12');
  if(feeding)stick([[-.65,.12],[-.77,.25],[-.78,.5]],.021,'#bd6b2d');
  let g=c.createLinearGradient(0,-.2,0,.39);
  for(const [a,color] of [[0,'#ffec9a'],[.28,'#e79422'],[.58,'#bd6011'],[1,'#4c2208']])g.addColorStop(a,color);
  oval(.3,.074,.52,.235,.09,g);
  c.save();c.clip();
  for(let i=0;i<4;i++){
   const x=.104+i*.205;
   c.beginPath();c.moveTo(x,-.225);c.quadraticCurveTo(x+.11,.074,x-.03,.37);
   c.lineTo(x+.093,.37);c.quadraticCurveTo(x+.231,.08,x+.12,-.255);c.closePath();
   c.fillStyle='#301a0d';c.fill();
  }
  oval(.3,-.066,.42,.045,.09,'#fff3ba4a');c.restore();
  const fuzz=c.createRadialGradient(-.37,-.15,.01,-.24,.01,.3);
  fuzz.addColorStop(0,'#fff2b8');fuzz.addColorStop(.5,'#c38837');fuzz.addColorStop(1,'#573510');
  oval(-.24,-.018,.306,.28,0,fuzz);
  oval(-.55,.014,.191,.22,-.1,'#402818');oval(-.6,-.023,.108,.146,.22,'#170f08');
  oval(-.646,-.076,.032,.052,0,'#eed8a0');
  if(loaded)oval(.168,.329,.109,.085,.25,'#e89514');
  for(let j=0;j<2;j++){
   c.save();c.translate(-.16,-.141);
   const beat=sin(frame*1.63+.25*j);
   c.rotate(feeding?1.52-j*.09:.79-.43*j+.31*beat);
   c.scale(feeding?.59:.95,.93);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.16,-.3,-.22,-.88,.018,-.81);c.bezierCurveTo(.32,-.73,.18,-.32,0,0);c.closePath();
   c.fillStyle=feeding?'#c2d0bc73':'#cadad880';c.fill();c.strokeStyle='#ffffe7a1';c.lineWidth=.02;c.stroke();
   stick([[0,0],[0,-.38],[.021,-.8]],.011,'#bdcccb99');stick([[0,-.37],[.17,-.54]],.011,'#fffde7ac');c.restore();
  }
 });
}
function plankTexture(seed,tone){
 const R=rng(seed);
 return orchardSprite(256,c=>{
   if(tone==='roof'){
    const g=c.createLinearGradient(-1,0,1,0);
    for(const [x,col] of [[0,'#4b5c5c'],[.21,'#d8d1ab'],[.46,'#f2e8d0'],[.56,'#b6c1bc'],[.83,'#617177'],[1,'#475357']])g.addColorStop(x,col);
    c.fillStyle=g;c.fillRect(-1,-1,2,2);return;
   }
   const face=tone==='gold',edge=tone==='oak',side=tone==='side';
   const g=c.createLinearGradient(-.48,-1,.14,1);
   const colors=face?['#593317','#a86424','#d08c37','#a15c20']:side?['#2d1b10','#5b3215','#925724','#75451d']:edge?['#452610','#63391b','#955821','#4d2a13']:['#462612','#96531e','#ad6729','#774313'];
   colors.forEach((v,i)=>g.addColorStop([0,.23,.71,1][i],v));
   c.fillStyle=g;c.fillRect(-1,-1,2,2);
   // Radial knots disturb the otherwise horizontal rings of the cut timber.
   const kx=(R()-.5)*1.36,ky=(R()-.5)*1.21;
   for(let i=0;i<105;i++){
    const y=R()*2-1,warp=R()*.03;
    c.beginPath();
    for(let j=0;j<=20;j++){
     const x=-1.01+j*.101,stress=Math.exp(-14*(x-kx)**2-7*(ky-y)**2);
     const v=y+.032*sin(3*x+y*2)+warp*sin(6*x+2*y)+(y-ky)*.58*stress;
     if(!j)c.moveTo(x,v);else c.lineTo(x,v);
    }
    c.strokeStyle=i%3?'#340d041c':'#ffdd962f';c.lineWidth=.003+R()*.012;c.stroke();
   }
   c.beginPath();c.ellipse(kx,ky,.065,.024,.123,0,T);c.fillStyle='#67301794';c.fill();
   for(const h of [-.54,.42]){
    c.fillStyle='#3c1c0c9c';c.fillRect(-1,h,2,.022);
    c.fillStyle='#ffd38947';c.fillRect(-1,h+.022,2,.011);
   }
   c.fillStyle='#ffdd9aab';c.fillRect(-1,-1,.021,2);
   c.fillStyle='#37140586';c.fillRect(.97,-1,.03,2);
   if(!edge)for(const x of [-.898,.903]){
    for(const y of [-.71,.7]){
     c.fillStyle='#3e2218';c.beginPath();c.ellipse(x,y,.027,.03,0,0,T);c.fill();
     c.fillStyle='#ebd89a';c.beginPath();c.ellipse(x-.007,y-.009,.014,.014,0,0,T);c.fill();
    }
   }
 });
}
function recorderFace(){
 return orchardSprite(256,c=>{
  const grad=c.createLinearGradient(0,-1,.23,1);
  grad.addColorStop(0,'#454341');grad.addColorStop(.32,'#252727');grad.addColorStop(1,'#0a1114');
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);
  c.fillStyle='#77786d';c.fillRect(-.186,-.577,.683,1.136);
  c.fillStyle='#04090d';c.fillRect(-.166,-.544,.647,1.067);
  for(const x of [-.911,.911])for(const y of [-.79,.79]){
   c.fillStyle='#bcbcb0';c.beginPath();c.ellipse(x,y,.034,.079,0,0,T);c.fill();
   c.fillStyle='#393831';c.fillRect(x-.028,y-.015,.056,.034);
  }
  c.translate(-.568,0);c.scale(.328,.77);
  const g=c.createRadialGradient(-.33,-.4,.06,-.09,-.12,1.12);
  g.addColorStop(0,'#ffedca');g.addColorStop(.47,'#bfad8a');g.addColorStop(.92,'#524633');g.addColorStop(1,'#d3caaa');
  c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,T);c.fill();
  c.fillStyle='#322a20';
  for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
   const x=(i+.5*(j&1))*.16,y=j*.16;
   if(x*x+y*y>.83)continue;
   c.beginPath();c.arc(x,y,.058,0,T);c.fill();
  }
 });
}
// Texture tiles for the orchard mesh and its plant clusters. Keep the
// procedural shaders as a fallback for offline or low-memory browsers.
let atlas;
let textureRequest;
function loadMaterials(){
 if(!textureRequest)textureRequest=(async()=>{
   try{
     if(typeof document==='undefined'){
       const res=await fetch('assets/orchard-surfaces.webp');
       if(res.ok)atlas=await createImageBitmap(await res.blob());
     }else{
       const image=new Image();
       image.src='assets/orchard-surfaces.webp';
       await image.decode();
       atlas=image;
     }
   }catch{ /* Render the procedural materials if texture decoding fails. */ }
 })();
 return textureRequest;
}
if(typeof self!=='undefined')self.loadOrchardMaterials=loadMaterials;
const sourceTiles=[
 [2,6,414,404],[421,4,408,407],[867,0,350,410],
 [8,416,402,396],[421,420,407,392],[837,420,416,392],
 [29,855,362,358],[448,854,359,358],[866,856,359,359]
];
function surface(k,brightness=1,turn=0,flip=1,amount=1,ratio=1){
 const [x,y,w,h]=sourceTiles[k];
 return orchardSprite(k<6?240:256,c=>{
   c.imageSmoothingQuality='high';
   c.save();c.rotate(turn);c.scale(flip,1);
   c.drawImage(atlas,x,y,w,h,-amount,-amount*ratio,2*amount,2*amount*ratio);
   c.restore();c.globalCompositeOperation='source-atop';
   if(brightness<1){
     c.fillStyle='rgba(3,16,25,'+(1-brightness)+')';c.fillRect(-1,-1,2,2);
   }
   if(k===4||k===5){
     const g=c.createLinearGradient(0,-.4,0,.89);
     g.addColorStop(0,'#00190000');g.addColorStop(1,'#0c1c17af');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);
   }
   if(k>=6){
     const g=c.createLinearGradient(-1,-1,k===6?1:-.85,k===6?-.055:1);
     g.addColorStop(0,k===6?'#f8c1793b':'#0b0c1388');
     g.addColorStop(.45,'#10232200');g.addColorStop(1,'#020c1366');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);
   }
   c.globalCompositeOperation='source-over';
 });
}
function orchard(){
 const rnd=rng(735),pick=a=>a[floor(rnd()*a.length)],ground=-1.22;
 const list=[],under=[],flight=[],fruit=atlas?surface(2,.95,.035,1,.99):makeFruit(213),light=halo('#35ffda');
 const flowers=[],mic=[],bee=[[],[]];
 for(let i=0;i<8;i++){bee[0].push(beeImage(i,1));bee[1].push(beeImage(i,-1))}
 const foliage=Array.from({length:18},(_,i)=>atlas?
  surface(i>12?1:0,.40+floor(i/3)*.116,[.02,-.18,.185][i%3],i%3===1?-1:1,.814+.05*(i%2),.98)
  :leafSpray(i*918+616,.03+floor(i/3)*.178));
 const grasses=Array.from({length:7},(_,i)=>atlas&&i%3!==2?surface(4,.62+i*.052,(i-3)*.044,i%2?-1:1,.97,.9):grassPatch(741+i*46));
 const soil=Array.from({length:6},(_,i)=>soilPatch(i*73+26,i>2));
 const blossoms=Array.from({length:3},(_,i)=>atlas?surface(3,.95,i*.106-.09,i%2?1:-1,.87):floralCluster(915+i*88));
 const grain=['gold','side','side','oak','roof'].map((type,i)=>i===1?null:plankTexture(i*137+64,type));
 if(atlas){
   grain[0]=surface(7,.99);grain[2]=surface(7,.63,0,-1);
   grain[3]=surface(7,.5);grain[4]=surface(8,.82);
 }
 let target=list;
 const poly=(pts,col,stroke,width=0.009,offset=0)=>{
  const obj={pts,col,stroke,width,offset,center:mul(pts.reduce(plus),1/pts.length)};target.push(obj);return obj;
 };
 const path=(pts,col,width=.012,offset=0)=>poly(pts,null,col,width,offset);
 const line=(a,b,col,width,offset)=>path([a,b],col,width,offset);
 const img=(center,asset,size,offset=0,stretch=1)=>target.push({center,asset,size,offset,stretch});
 const box=(p,w,h,d,colors,a=[1,0,0],v=[0,1,0],b=[0,0,1],wood=null)=>{
   const P=(x,y,z)=>plus(p,plus(mul(a,x*w/2),plus(mul(v,y*h/2),mul(b,z*d/2))));
   for(let sign of [-1,1]){
     poly([P(-1,sign,-1),P(-1,sign,1),P(1,sign,1),P(1,sign,-1)],sign===1?colors[0]:colors[3]||colors[2]);
     const end=poly([P(sign,1,-1),P(sign,1,1),P(sign,-1,1),P(sign,-1,-1)],colors[2]);
     const front=poly([P(-1,1,sign),P(1,1,sign),P(1,-1,sign),P(-1,-1,sign)],colors[1]);
     if(wood!==null){end.texture=grain[wood===4?4:wood===3?3:2];front.texture=grain[wood]}
   }
 };
 const board=(p,w,h,d,colors,wood)=>box(p,w,h,d,colors,undefined,undefined,undefined,wood);
 // The garden sits on a hilltop. A broad meadow fills the foreground at
 // every azimuth; the distant ridgeline remains visible over its rim.
 target=under;
 const edge=circle(126,a=>{
   const r=1+.021*sin(5*a)+.011*sin(14*a)+.016*rnd();
   return [3.43*r*cos(a),ground,2.55*r*sin(a)];
 });
 const rocks=[rockPatch(23),rockPatch(389),rockPatch(543),rockPatch(912),rockPatch(711),rockPatch(85),rockPatch(691)];
 const ferns=Array.from({length:5},(_,i)=>atlas&&i!==0&&i!==3?surface(5,.57+i*.074,i*.075-.2,i%2?-1:1,.94):fern(39+i*125,i===0?1:i===3?2:0));
 const elevation=r=>ground-.134*max(0,r-3.42)**1.6;
 const hill=(a,r)=>[r*cos(a),elevation(r),r*sin(a)];
 const ridge=circle(160,a=>hill(a,9+.52*sin(4*a)+.26*sin(11*a)));
 poly(ridge,'#1d3019');
 poly(circle(114,a=>hill(a,5.34)),'#2c4520');
 const turf=[];target=turf;
 const randPoint=()=>{const p=pick(edge),r=sqrt(rnd())*.965;return [p[0]*r,ground,p[2]*r]};
 // A fine, independently seeded bed of moss avoids bare patches between
 // larger grass blades. Its separate stream keeps the tree rig deterministic.
 const earth=rng(7812);
 const meadows=Array.from({length:5},(_,k)=>orchardSprite(128,c=>{
  for(let i=0;i<470;i++){
   const a=i*2.4,r=sqrt(earth())*.88,x=r*cos(a),y=r*sin(a);
   const lit=clamp(.15+earth()*.48+.18*sin(x*8+y*4)+.18*cos(y*11)+.04*k);
   const d=.036+.059*earth(),dx=.031-.101*earth();
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-d*.8,x+dx,y-d);
   c.lineWidth=.012+.022*earth();
   c.strokeStyle='hsla('+(115-48*lit)+',53%,'+(5+lit*49)+'%,'+min(.94,1.23-r)+')';c.stroke();
  }
 }));
 const shadow=orchardSprite(96,c=>aura(c,1,0,0,1,[[0,'#101e0cbb'],[.4,'#11221177'],[1,'#1c290f00']]));
 const amber=orchardSprite(96,c=>aura(c,1,0,0,1,[[0,'#ffc71f9b'],[.36,'#ffd45668'],[1,'#fde55e00']]));
 // Seed the slope independently of the central tree and hives. Larger clumps
 // cover the distance; finer blades and small blossoms surround the footpath.
 const border=rng(2741);
 const scatter=(n,minR,maxR,f)=>{
   for(let i=0;i<n;i++){
     const r=minR+(maxR-minR)*(i/n),a=i*2.399963+border()*.076;
     const p=hill(a,r);
     if(hypot(p[0]/3.42,p[2]/2.54)<.90)continue;
     f(p,i,r);
   }
 };
 scatter(774,2.32,9.15,(p,i,r)=>{
   img(p,soil[3+i%3],1.12+.146*r+border(),0,.44);
   img(p,meadows[i%5],.72+.116*r+.64*border(),0,.44);
   if(i%4===1)img(p,shadow,1.01+border()*1.8,0,.48);
 });
 scatter(1176,2.38,9.25,(p,i,r)=>{
   const size=.29+border()*.51+r*.028;
   img(plus(p,[0,size*.134,0]),grasses[i%7],size,0,.81);
   if(i%6===0){
     const s=.6+border()*.78;
     img(plus(p,[0,s*.24,0]),ferns[i%5],s,0,.93);
   }
 });
 for(let i=0;i<10;i++){
   const z=2.72+i*.392,x=-.17+.37*sin(2.25*z)-.09*(z-2.73);
   img([x,elevation(hypot(x,z))+.035,z],rocks[i%7],.72+border()*.19,.025,.57);
 }
 for(let i=0;i<389;i++){
   const p=randPoint();
   img(p,soil[(i%9===0?0:3)+(i%3)],.45+rnd()*.82,0,.44);
 }
 for(let i=0;i<212;i++){
   const a=i*2.39996,r=sqrt(earth())*.968,x=3.42*r*cos(a),z=2.54*r*sin(a);
   img([x,ground,z],meadows[i%5],.58+earth()*.81,0,.49);
 }
 // Contact shade and dappled cast shadows from a low sun behind the left edge.
 for(const [x,z,s] of [[-1.42,.02,1.38],[.36,-1.22,.48],[1.47,.88,.86],[2.46,-.64,.48],[2.91,-.89,.36]]){
   img([x,ground,z],shadow,s*1.9,0,.47);
   img([x+.36*s,ground,z+.11*s],shadow,s*1.86,0,.408);
   for(let i=0;i<10;i++){
     const f=i/9;
     img([x+.89*s*f,ground,z+.36*s*f],shadow,s*.66,0,.35);
   }
   if(s>.85){
    for(let j=0;j<32;j++){
     const a=j*2.4,r=sqrt(rnd());
     img([x+s*(1.01+.82*r*cos(a)),ground,z+s*(.3+.75*r*sin(a))],j%5===0?amber:shadow,s*(.28+.79*rnd()),0,.48);
    }
   }
 }
 for(let i=0;i<19;i++)img(randPoint(),amber,.46+rnd()*1.07,0,.39);
 const frond=(p,s,shade)=>img([p[0],p[1]+s*.104,p[2]],grasses[shade%7],s,0,.85);
 const trailX=z=>.29+.27*sin(2.71*z-1)-.18*z;
 for(let i=0;i<480;i++){
   const p=randPoint();
   if(p[2]>.38&&abs(p[0]-trailX(p[2]))<.3)continue;
   if(p[0]>.08&&p[0]<2.86&&p[2]>-.25&&p[2]<1.79){frond(p,.125+rnd()*.11,i);continue}
   frond(p,.18+.324*rnd(),i);
 }
 for(let i=0;i<460;i++){
   const a=i*2.39996,r=sqrt(earth())*.987,x=3.42*r*cos(a),z=2.54*r*sin(a);
   if(z>.24&&abs(x-trailX(z))<.215)continue;
   frond([x,ground,z],.15+.245*earth(),i);
 }
 // Rough flagstones meander between raised roots rather than making a row.
 for(let i=0;i<7;i++){
   const f=i/6,z=.38+1.99*f,x=trailX(z)+(rnd()-.5)*.105;
   const w=.48+.139*f+.118*rnd(),h=.45+.105*rnd();
   img([x,ground,z],shadow,w*1.4,0,.49);
   img([x,ground+.031,z],rocks[i],w,.03,h);
   if(i%2===0)frond([x-.22,ground,z+.03],.225,i);
 }
 for(let i=0;i<edge.length;i++){
   const p=edge[i];
   if(p[2]>2.09&&abs(p[0]-trailX(p[2]))<.26)continue;
   img(plus(p,[0,-.026,.006]),soil[3+i%3],.35+rnd()*.16,.02,.42);
   frond(p,.22+rnd()*.27,i);
   if(i%9===1)img(p,rocks[i%3],.176+rnd()*.238,.08,.78);
 }
 target=list;
 // Sparse wildflowers and ferns mark the boundary of the path.
 for(let i=0;i<66;i++){
  const p=i<26?mul(edge[(i*5)%126],.92):randPoint();
  if(p[2]>.4&&abs(p[0]-trailX(p[2]))<.43)continue;
  if(p[0]>.11&&p[0]<2.9&&p[2]>-.36&&p[2]<1.9)continue;
  const s=.295+rnd()*.42;
  img([p[0],ground+.245*s,p[2]],ferns[i%5],s,.016);
 }
 const bark=atlas?[surface(6,.97),surface(6,.80,0,-1)]:[barkTexture(1),barkTexture(2)];
 let woodIndex=0;
 function branch(a,b,r,endRadius=r*.63){
   target.push({bark:bark[woodIndex++%2],base:a,tip:b,r,endRadius,center:lerp(a,b,.5),offset:0});
 }
 function tree(x,z,s){
  const at=(a,b,c)=>[x+a*s*(a>0?1.30:1.11),ground+b*s*.92,z+c*s];
  const trunk=[[0,-.024,0,.324],[.064,.313,.012,.241],[.026,.643,.046,.191],[-.071,.949,-.006,.157],[-.011,1.37,-.081,.141],[.098,1.87,-.096,.114],[.04,2.44,.006,.09],[-.092,2.92,-.02,.058],[.038,3.47,.01,.032]];
  for(let j=1;j<trunk.length;j++)branch(at(...trunk[j-1]),at(...trunk[j]),s*trunk[j-1][3],s*trunk[j][3]);
  for(let i=0;i<9;i++){
    const a=i*T/9,reach=.563+rnd()*.29;
    const elbow=at(.37*cos(a),.094,.3*sin(a)),tip=at(reach*cos(a+.17),.035,reach*sin(a+.17));
    branch(at(.041,.286+rnd()*.19,.009),elbow,.126*s,.1*s);
    branch(elbow,tip,.104*s,.021*s);
    img(plus(tip,[0,.058,0]),ferns[i%3+1],(.32+rnd()*.37)*s);
  }
  // Uneven tiers of boughs. Each crown has a sunlit side and a cool interior.
  const limbs=[[-1.08,2.42,.062],[1.096,2.64,.094],[.19,2.607,-.98],[-.27,2.79,1.049],[.62,3.08,.649],[-.68,3.02,-.381],[.68,3.06,-.49],[-.12,3.47,.09],[-.98,2.79,.638],[-.9,2.49,-.725]];
  limbs.forEach(([a,b,c],i)=>{
    const fork=at(.56*a,b-.44,.54*c),p=at(a,b,c);
    const origin=at(.031,b-1.019,-.033);
    branch(origin,fork,s*.1,s*.064);branch(fork,p,s*.067,.027*s);
    for(let j=0;j<5;j++){
      const ang=j*2.4+.24*i,rad=.19+rnd()*.355;
      const tip=plus(p,[rad*cos(ang)*s,(rnd()-.25)*s*.57,.86*rad*sin(ang)*s]);
      line(p,tip,'#644422',s*.035);
      for(let k=0;k<5;k++){
        const angle=2.399*k+.45*i+.91*j,yy=rnd()*2-1,d=sqrt(1-yy*yy);
        const off=[.38*d*cos(angle),.353*yy,.37*d*sin(angle)],q=plus(tip,mul(off,s));
        const L=clamp(.238+yy*.263-.167*a-.43*off[0]+.079*(b-2.49)+.302*rnd()-(s<.9?.074:0));
        const size=(.69+rnd()*.64)*s*(atlas?.88:1);
        img(q,foliage[min(5,floor(L*6))*3+floor(rnd()*3)],size);
      }
    }
  });
  // Durian fruit grows on mature wood. Short thick pedicels join the
  // hanging fruit to a bowed branch, with cream flowers on lateral shoots.
  const clusters=[[-.917,1.273,.514,.429],[.843,1.59,.194,.395],[.314,1.962,.813,.412],[-.645,1.799,-.674,.391],[.44,1.317,-.714,.356]];
  clusters.forEach(([a,b,c,r],idx)=>{
    const q=at(a,b,c),fork=at(a*.569,b+.426,c*.618),p=at(a-.023,b+r+.215,c);
    branch(at(.01,b+.013,-.043),fork,.095*s,.064*s);
    branch(fork,p,.061*s,.032*s);
    const neck=at(a+.018,b+r+.083,c+.019);
    branch(p,neck,.031*s,.023*s);
    line(neck,lerp(q,p,.39),'#a57930',.04*s,.014);
    img(q,fruit,2*r*s,.098,atlas?1.12:1);
    const angle=idx*1.53;
    const f=at(a+.294*cos(angle),b+.242,c+.228*sin(angle));
    const spur=plus(f,[.024,.318*s,0]);
    line(fork,spur,'#72481a',.035*s);line(spur,f,'#ad823a',.028*s);
    img(f,blossoms[idx%3],.487*s,.063);flowers.push(f);
  });
  for(let i=0;i<5;i++){
    const p=at(.58*cos(i*2.4),1.108+.174*i,.619*sin(i*2.4));
    const spur=plus(p,[.053,.33*s,.013]);
    branch(at(.02,1.281+.151*i,0),spur,.048*s,.025*s);
    line(spur,p,'#ae7f35',.026*s);img(p,blossoms[i%3],.375*s,.039);flowers.push(p);
  }
 }
 tree(-1.42,.018,1.025);
 const recorder=recorderFace();
 function hive(x,z,s,angle){
   const local=(a,b,c)=>[x+a*s,ground+b*s,z+c*s];
   target=turf;
   for(let j=0;j<10;j++){
    const q=j*2.4;frond(local(cos(q)*.192,0,sin(q)*.182),s*(.18+.09*sin(q)),j);
   }
   target=list;
   const wood=['#ac7841','#a7743c','#624522'];
   const first=list.length;
   const stem=(y,r)=>circle(10,a=>local(r*cos(a),y,r*sin(a)));
   const foot=stem(.006,.043),cap=stem(.885,.043);
   const postColors=['#322c20','#594431','#bc9057','#986a37','#6b4628','#302214','#211d0e','#4f3823','#754c20','#63432a'];
   for(let i=0;i<10;i++){
    const j=(i+1)%10;
    poly([foot[i],cap[i],cap[j],foot[j]],postColors[i]);
   }
   box(local(0,.875,0),.248*s,.045*s,.273*s,['#949e92','#57685b','#465851']);
   board(local(0,.926,0),.751*s,.075*s,1.154*s,wood,3);
   board(local(0,1.19,0),.736*s,.454*s,1.104*s,wood,2);
   list[list.length-1].texture=grain[0];
   board(local(0,1.42,0),.748*s,.035*s,1.16*s,wood,3);
   // Under the roof, fit a shallow wooden gable on each exposed end.
   for(const sign of [1,-1]){
    for(let j=0;j<9;j++){
     const y=1.424+j*.021,w=.35-.081*(j/9)**2;
     const shade=1-j/9;
     line(local(-w,y,sign*.559),local(w,y,sign*.559),'rgb('+floor(69+72*shade)+','+floor(37+45*shade)+','+floor(17+18*shade)+')',.027*s,.029);
    }
   }
   const door=(r,y,d)=>circle(28,a=>local(-.042+r*cos(a),y+r*sin(a),d));
   const trim=poly(door(.069,1.196,.558),'#4b2507','#ffcc79',.009,.145*s);
   trim.frontAngle=angle;
   const hole=poly(door(.057,1.195,.562),'#100b05',null,0,.15*s);
   hole.frontAngle=angle;
   // The grille and screen are physically attached below the door. The
   // moving level indicator is masked to the facing side during projection.
   const panel=(x,y,z)=>local(-.016+x,.995+y,.646+z);
   box(panel(0,0,-.057),.482*s,.186*s,.108*s,['#575348','#141a1c','#101217']);
   list[list.length-1].texture=recorder;
   const sensor=panel(.17,0,.003);
   path([panel(.221,-.048,-.033),panel(.248,-.089,-.052),panel(.224,-.14,-.121),panel(.055,-.114,-.544)],'#251a0d',.013*s);
   // A continuous arched galvanized sheet. Narrow strips share a common
   // vertex ring so a smooth metal reflection can travel as the viewer orbits.
   const roof=(a,b,lift=0)=>local(.735*sin(a),.983+.662*cos(a)+lift,b);
   const divisions=52,extent=1.184;
   for(let i=0;i<divisions;i++){
    const a1=(2*i/divisions-1)*extent,a2=(2*(i+1)/divisions-1)*extent;
    const a=(a1+a2)*.5;
    const L=clamp(.28+.26*cos(2.37*a)+.405*Math.exp(-((a+.54)**2)*16)+.193*Math.exp(-((a-.68)**2)*18)+.014*sin(i*73.6),.128,.96);
    const metal='rgb('+floor(19+L*208)+','+floor(35+L*206)+','+floor(47+L*206)+')';
    for(const side of [-1,1]){
     const v=side*.708;
     const strip=poly([roof(a1,0),roof(a2,0),roof(a2,v),roof(a1,v)],metal,metal,.009,.31);
     strip.sheet=a+angle;
     line(roof(a1,v),roof(a2,v),side===1?'#fff2ce':'#c5dae3',.014*s,.368);
     line(roof(a1,v,-.018),roof(a2,v,-.018),'#344043',.018*s,.349);
    }
    line(roof(a1,0,.009),roof(a2,0,.009),'#171718',.025*s,.37);
   }
   for(const sign of [-1,1]){
    line(roof(1.184*sign,0,.008),local(.364*sign,.911,0),'#121312',.024*s,.354);
    line(local(.364*sign,.911,0),local(.072*sign,.881,0),'#161c15',.024*s,.042);
    line(roof(0,sign*.708,.017),roof(0,0,.017),'#15181a',.026*s,.402);
    path([local(0,1.65,0),local(-.103*sign,1.712,.02),local(-.136*sign,1.759,0),local(-.098*sign,1.77,-.019),local(.007*sign,1.655,0)],'#191613',.022*s,.414);
   }
   const swing=p=>[x+(p[0]-x)*cos(angle)+(p[2]-z)*sin(angle),p[1],z-(p[0]-x)*sin(angle)+(p[2]-z)*cos(angle)];
   for(let i=first;i<list.length;i++){
    const obj=list[i];obj.center=swing(obj.center);
    if(obj.pts)obj.pts=obj.pts.map(swing);
   }
   const entry=swing(local(-.042,1.195,.576));
   mic.push({sensor:swing(sensor),center:swing(panel(.038,0,.004)),s,angle,entry,
     edge:swing(panel(.1,0,.004)),peak:swing(panel(.038,.032,.004)),activity:0});
   return entry;
 }
 const doors=[hive(1.47,.88,1.18,-.36),hive(.36,-1.22,.48,-.29),hive(2.46,-.64,.505,-.19)];
 const post=[2.91,ground,-.89];
 const steel=['#d2d1bf','#808989','#4e595a'];
 box(plus(post,[0,.065,0]),.32,.13,.32,steel);
 box(plus(post,[0,1.18,0]),.084,2.36,.084,steel,undefined,undefined,undefined,4);
 const at=[2.74,1.28,-.755],aim=[-.83,.2,.28];
 const d=unit(sub(aim,at)),u=unit(cross([0,1,0],d)),v=cross(d,u);
 const body=(a,b,z)=>plus(at,plus(mul(d,z),plus(mul(u,a),mul(v,b))));
 const lens=body(0,0,.433);
 const disc=(p,r)=>circle(36,a=>plus(p,plus(mul(u,r*cos(a)),mul(v,r*sin(a)))));
 // Rounded powder-coated enclosure, black gasket, multi-coated glass lens.
 const front=disc(body(0,0,.386),.222),back=disc(body(0,0,-.364),.221);
 for(let i=0;i<front.length;i++){
  const k=(i+1)%front.length;
  const n=sin((i+.5)*T/front.length),l=clamp(.46+.42*n+.23*Math.exp(-34*(n-.58)**2));
  const tone='rgb('+floor(80+163*l)+','+floor(87+154*l)+','+floor(93+134*l)+')';
  poly([front[i],back[i],back[k],front[k]],tone,tone,.009);
 }
 for(const z of [-.317,.291]){
  const ring=disc(body(0,0,z),.223);
  for(let i=0;i<ring.length;i++)line(ring[i],ring[(i+1)%ring.length],'#40525d94',.009,.025);
 }
 poly(back,'#a7aeaa','#768382',.011);
 poly(front,'#121715','#fff5da',.022,.011);
 poly(disc(lens,.118),'#26302f','#63685c',.015,.016);
 poly(disc(body(0,0,.448),.094),'#111e21','#040c0d',.015,.022);
 poly(disc(body(0,0,.451),.067),'#0d1219','#63797b',.007,.028);
 poly(disc(body(-.031,.038,.456),.019),'#bad8d9',null,0,.036);
 for(let i=0;i<5;i++){
  const a=i*T/5+.33;
  poly(disc(body(.164*cos(a),.161*sin(a),.403),.014),'#6e6043','#2e2f27',.005,.029);
 }
 const bracket=plus(at,mul(d,-.175));
 box(plus(bracket,[0,-.241,0]),.174,.206,.14,['#6e7273','#44494d','#252a2a']);
 box(plus(post,[0,2.296,0]),.215,.146,.169,['#dadfdb','#a1a4a0','#636765']);
 path([body(0,-.083,-.367),body(0,-.23,-.411),plus(post,[0,2.108,0])],'#222422',.015);
 for(let i=0;i<2;i++){
   const n=i;
   const f=[1,4][i];
   const entry=plus(doors[n],[(rnd()-.5)*.022,0,.013]);
   const bloom=plus(flowers[f%flowers.length],[(rnd()-.5)*.074,.061,.093]);
   const a=rnd()*T;
   flight.push({entry,bloom,a,shift:(i/2+.119)%1,period:14.4+rnd()*3.45,size:.114+.022*rnd(),pickup:mic[n]});
 }
 // Allocate moving sprites once. Hidden sprites stay in the depth list so a
 // change of heading or a bee entering its hive never reallocates that list.
 for(let i=0;i<mic.length;i++){
   const o=mic[i];
   o.echo=true;o.phase=.18+i*.32;o.offset=.074;
   list.push(o);
 }
 for(const route of flight){
   route.body={asset:bee[0][0],size:route.size,center:[0,0,0],offset:.024};
   list.push(route.body);
 }
 // During camera motion retain all landmarks, sensors, flowers and flight
 // paths. Thin repeated foliage on the broad garden floor during drag.
 const leaves=new Set(foliage),moss=new Set([...soil,...meadows]),grass=new Set(grasses);
 function moving(step){
   const side=under;
   let clumps=0,dirt=0,blades=0,stones=0;
   return {under:side,list:list.filter(o=>!leaves.has(o.asset)||++clumps%step===0),
     turf:turf.filter(o=>{
       if(moss.has(o.asset))return ++dirt%step===0;
       if(grass.has(o.asset))return ++blades%step===0;
       if(o.col==='#a7a37888')return ++stones%step===0;
       return true;
     })};
 }
 const levels=[{list,under,turf},moving(2),moving(3)];
 for(const objects of [list,under]){
   for(let i=0;i<objects.length;i++){objects[i].z=0;objects[i].order=i}
 }
 return {levels,flight,light,mic,bee};
}
function renderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:true}),scene=orchard();
 // Tiny highlights on the galvanised tin remain visible in an enlarged view.
 const flecks=rng(263);
 const tin=atlas?surface(8,.86):orchardSprite(96,c=>{
   for(let i=0;i<2300;i++){
    c.fillStyle=i%2?'#2a3c4b':'#fff6dc';
    c.fillRect(2*flecks()-1,2*flecks()-1,.013+flecks()*.03,.019);
   }
 });
 let zinc,preview;
 const dist=16;
 let yaw,tilt,t,w,h,scale,cx,cy,sy,ct,st,az;
 function depth(p){return (p[2]*cy-p[0]*sy)*ct+p[1]*st}
 // Three scratch vectors are enough even for a textured face.
 const A=new Float64Array(4),B=new Float64Array(4),C=new Float64Array(4);
 function project(p,out=A){
  const x=p[0]*cy+p[2]*sy,z=p[2]*cy-p[0]*sy,depth=z*ct+p[1]*st,mag=dist/(dist-depth)*scale;
  out[0]=cx+x*mag;out[1]=az+(z*st-p[1]*ct)*mag;out[2]=mag;out[3]=depth;return out;
 }
  function stamp(p,asset,size){
  const side=p[2]*size;ctx.drawImage(asset,p[0]-side/2,p[1]-side/2,side,side);
 }
 const center=[0,-2.05,0];
 const glow=[[0,'#95812330'],[.56,'#30604019'],[1,'#0f4a4200']];
 const shade=[[0,'#000d17db'],[.55,'#00161f94'],[1,'#000d1700']];
 function stage(){
  aura(ctx,scale*4.92,cx-scale*1.39,az-scale*1.659,scale*5,glow);
  {
   ctx.save();const p=project(center);ctx.translate(p[0],p[1]);ctx.scale(1,max(.16,st));aura(ctx,scale*4.6,0,0,scale*4.63,shade);ctx.restore();
  }
 }
 const {levels,flight,mic,bee}=scene;
 const animated=[...mic,...flight.map(f=>f.body)];
 let cache;
 // The farthest projected crown and the nearest soil edge set the camera's
 // vertical limits. Sample only pitch: the image does not "breathe" on yaw.
 const framing=[];
 for(let i=0;i<=24;i++){
  const pitch=.17+.55*i/24,c=cos(pitch),s=sin(pitch);
  let top=0,bottom=(3.03*s+2.04*c+.03)/(1-(3.03*c-2.04*s)/dist);
  for(const o of levels[0].list){
    if(!o.asset)continue;
    const [x,y,z]=o.center,r=hypot(x,z);
    top=max(top,(r*s+y*c+o.size*.46)/(1+(r*c-y*s)/dist));
  }
  framing.push([top+.054,bottom+.063]);
 }
  function draw(o){
   if(o.frontAngle!=null&&cos(yaw+o.frontAngle)<=.18)return;
   if(o.bark){
    const p=project(o.base),q=project(o.tip,B),r=p[2]*o.r,end=q[2]*o.endRadius;
    const d=hypot(q[0]-p[0],q[1]-p[1]);
    if(d<.35)return;
    ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(atan2(p[0]-q[0],q[1]-p[1]));
    ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(-end,d);ctx.quadraticCurveTo(0,d+end,end,d);
    ctx.lineTo(r,0);ctx.quadraticCurveTo(0,-r,r*-1,0);ctx.closePath();ctx.clip();
    ctx.drawImage(o.bark,-r,-r,2*r,d+end+r);ctx.restore();return;
   }
   if(o.asset){
    const p=project(o.center),side=p[2]*o.size,ht=side*(o.stretch||1);
    if(p[0]+side*.5<0||p[0]-side*.5>w||p[1]+ht*.5<0||p[1]-ht*.5>h)return;
    ctx.drawImage(o.asset,p[0]-side/2,p[1]-ht/2,side,ht);return;
   }
   if(o.echo){
    // No free-floating halo. Animate only the two elements on the recorder.
    const led=project(o.sensor),r=led[2]*o.s;
    const a=o.activity;
    ctx.globalAlpha=.28+.31*a;
    stamp(led,scene.light,.104*o.s);
    ctx.globalAlpha=1;
    ctx.fillStyle=a>.42?'#c7ffb2':'#46cf9a';
    ctx.beginPath();ctx.arc(led[0],led[1],max(.56,r*.016),0,T);ctx.fill();
    const p=project(o.center),edge=project(o.edge,B),peak=project(o.peak,C);
    const dx=edge[0]-p[0],dy=edge[1]-p[1],vx=peak[0]-p[0],vy=peak[1]-p[1];
    if(dx*dx+dy*dy>3){
     ctx.beginPath();ctx.strokeStyle='#79d9c1';ctx.lineWidth=max(.54,r*.009);
     for(let i=0;i<=12;i++){
      const u=i/6-1,level=(.08+.8*a)*sin(i*2.41+t*19+o.phase)*cos(u*1.62);
      ctx.lineTo(p[0]+u*dx+level*vx,p[1]+u*dy+level*vy);
     }
     ctx.stroke();
    }
    return;
   }
   ctx.beginPath();
   const pts=o.pts;
   for(let i=0;i<pts.length;i++){
    let p=project(pts[i]);
    if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);
   }
   if(o.col){
    ctx.closePath();ctx.fillStyle=o.col;ctx.fill();
    if(o.sheet!=null){
      if(!preview){ctx.globalAlpha=atlas?.41:.21;ctx.fillStyle=zinc;ctx.fill();ctx.globalAlpha=1}
      const glint=cos(o.sheet+.32*sin(yaw)+.16);
      if(glint>.89){
       ctx.globalAlpha=.32*glint**39;ctx.fillStyle='#e1f5ff';ctx.fill();ctx.globalAlpha=1;
      }
    }
    if(o.texture){
      const p=project(pts[0]),q=project(pts[1],B),r=project(pts[3],C);
      if(abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))>2){
       ctx.save();ctx.clip();ctx.transform(q[0]-p[0],q[1]-p[1],r[0]-p[0],r[1]-p[1],p[0],p[1]);
       ctx.scale(1/256,1/256);ctx.drawImage(o.texture,-3,-3,262,262);ctx.restore();
      }
    }else if(o.col.length===7&&!o.stroke&&pts.length>=4){ctx.strokeStyle=o.col;ctx.lineWidth=.66;ctx.stroke()}
   }
   if(o.stroke){ctx.strokeStyle=o.stroke;ctx.lineWidth=max(.6,scale*o.width);ctx.stroke()}
  }
  const byDepth=(a,b)=>a.z-b.z||a.order-b.order;
  function paint(objects){
   for(const o of objects)o.z=depth(o.center)+o.offset;
   objects.sort(byDepth);
   for(const o of objects)if(!o.hidden)draw(o);
  }
 function drawOrchard(lod){
  preview=lod;if(!zinc)zinc=ctx.createPattern(tin,'repeat');
  const {list,under,turf}=levels[lod] || levels[0];
  for(const o of mic){o.hidden=cos(yaw+o.angle)<=.2;o.activity=.08}
  for(const {entry,bloom,a,shift,period,size,body,pickup} of flight){
   const phase=(t/period+shift)%1;
   // Outbound flight, feeding pause, return flight and a brief rest inside the hive.
   body.hidden=phase>.906;if(body.hidden)continue;
   const feeding=phase>=.362&&phase<.556,home=phase>=.556;
   const u=home?clamp((.906-phase)/.35):clamp(phase/.362);
   const lift=sin(u*PI),r=u*u*(3-2*u),h=sin(a+(home?1.15:0));
   const center=body.center;
   for(let i=0;i<3;i++)center[i]=entry[i]+(bloom[i]-entry[i])*r;
   center[0]+=lift*(.19*h+.077*sin(a+T*u*2.65));
   const crosses=entry[0]>1.4||bloom[2]<-.9;
   center[1]+=lift*((crosses?1.53:.83)+.28*h+.094*cos(a+15*u))+.015*r*sin(t*4.3+a);
   center[2]+=lift*(1.19+.26*cos(a)+.122*cos(13*u+a))+.021*r*sin(t*3.8+a);
   center[0]+=.032*r*sin(t*3.38+a);
   // Ahead of a crossing trajectory, clear the first hive and turn above its roof.
   if(crosses){
    const d=max(abs(center[0]-1.47)-.92,abs(center[2]-.88)-.958);
    const clear=clamp(1-d/.56)*clamp((u-.14)/.2);
    center[1]=max(center[1],-.12+1.056*clear);
   }
   const bodySize=size*clamp(u*9,.08,1);
   const x=center[0]-entry[0],y=center[1]-entry[1],z=center[2]-entry[2];
   pickup.activity=max(pickup.activity,clamp(u*17)/(1+11*(x*x+y*y+z*z)));
   const left=(entry[0]-bloom[0])*cy+(entry[2]-bloom[2])*sy>0;
   const turn=feeding&&phase>.53;
   const side=Number((home||turn)===left),beat=sin(t*(14.1+sin(a))+a);
   const frame=feeding?4:home?6+round(beat):round(1.5+1.5*beat);
   body.asset=bee[side][frame];body.size=bodySize;
  }
  if(lod){
   cache=null;stage();paint(under);for(const o of turf)draw(o);paint(list);
   return;
  }
  // Only the bees and recorder screens move when the camera is at rest.
  // Reuse one full-resolution still, repainting the moving regions in
  // depth order. This keeps the small bees behind foliage when appropriate.
  if(!cache||cache.w!==w||cache.h!==h||cache.yaw!==yaw||cache.tilt!==tilt){
   const still=typeof OffscreenCanvas==='undefined'?document.createElement('canvas'):new OffscreenCanvas(w,h);
   still.width=w;still.height=h;
   const objects=list.filter(o=>!o.echo&&!animated.includes(o));
   stage();paint(under);for(const o of turf)draw(o);paint(objects);
   still.getContext('2d').drawImage(canvas,0,0);
   for(const o of objects){
    const p=project(o.center);
    o.sx=p[0];o.sy=p[1];
    if(o.asset)o.radius=o.size*p[2]*.76+2;
    else{
     let far=0;
     for(const point of o.pts||[o.base,o.tip]){
      const v=project(point);
      far=max(far,hypot(v[0]-o.sx,v[1]-o.sy));
     }
     o.radius=far+scale*(o.r||o.width||0)*1.6+2;
    }
   }
   cache={w,h,yaw,tilt,objects,still};
  }else ctx.drawImage(cache.still,0,0);
  for(const o of animated)o.z=depth(o.center)+o.offset;
  animated.sort(byDepth);
  for(const o of animated){
   if(o.hidden)continue;
   draw(o);
   const p=project(o.center),x=p[0],y=p[1],radius=(o.echo?.24*o.s:o.size*.55)*p[2]+2;
   ctx.save();ctx.beginPath();ctx.rect(x-radius,y-radius,2*radius,2*radius);ctx.clip();
   for(const obj of cache.objects){
    if(obj.z<=o.z||abs(x-obj.sx)>obj.radius+radius||abs(y-obj.sy)>obj.radius+radius)continue;
    draw(obj);
   }
   ctx.restore();
  }
 }
 return (angle,vertical,seconds,lod=0)=>{
  yaw=angle;tilt=vertical;t=seconds;w=canvas.width;h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const k=clamp((tilt-.17)/.55)*24,index=min(floor(k),23),fraction=k-index;
  const a=framing[index],b=framing[index+1];
  const top=a[0]+(b[0]-a[0])*fraction,bottom=a[1]+(b[1]-a[1])*fraction;
  scale=min(w/7.28,h/(top+bottom));
  cx=w*.5;az=h*.5+scale*(top-bottom)*.5;
  cy=cos(yaw);sy=sin(yaw);ct=cos(tilt);st=sin(tilt);
  ctx.lineJoin=ctx.lineCap='round';
  drawOrchard(lod);
 };
}
if(typeof window==='undefined') self.prepareRenderer=renderer;
else window.mountScene=(canvas,kind='orchard',motion=true)=>{
 if(kind==='health'&&window.mountBrain)return window.mountBrain(canvas,motion);
 return window.portfolioFX.orbit(canvas,'orchard',motion,renderer);
};
})();
