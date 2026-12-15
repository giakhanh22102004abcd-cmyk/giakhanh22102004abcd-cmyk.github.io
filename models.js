/* Local, procedural perspective illustrations. No network requests or measurements. */
(() => {
'use strict';
const PI=Math.PI, T=2*PI, {cos,sin,sqrt,pow,min,max,abs}=Math;
const plus=(a,b)=>a.map((v,i)=>v+b[i]), mul=(a,t)=>a.map(v=>v*t),sub=(a,b)=>plus(a,mul(b,-1));
const unit=v=>mul(v,1/Math.hypot(...v)),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=(x,l=0,h=1)=>min(h,max(l,x));
function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function circle(n,f){return Array.from({length:n},(_,i)=>f(T*i/n,i))}
function ring(x,y,z,r,n=64,rz=r){return circle(n,a=>[x+cos(a)*r,y,z+sin(a)*rz])}
function sprite(n,paint){
  const el=document.createElement('canvas');el.width=el.height=n;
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
 const rand=rng(88+id*92);
 return orchardSprite(172,c=>{
  const g=c.createLinearGradient(-1,0,1,0);
  for(const [k,col] of [[0,'#433320'],[.22,'#896849'],[.56,'#60432e'],[.83,'#342316'],[1,'#4a3623']])g.addColorStop(k,col);
  c.fillStyle=g;c.fillRect(-1,-1,2,2);
  for(let i=0;i<490;i++){
    const x=rand()*2-1,y=rand()*2-1;
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+.141*(rand()-.5),y+.15,x-.037,y+.208,x+rand()*.06,y+.048+rand()*.54);
    c.lineWidth=.005+.052*rand();c.strokeStyle=i%3?'#1a10096d':'#c4a66c67';c.stroke();
  }
  for(let i=0;i<158;i++){
    let a=rand()*2-1,b=rand()*2-1;
    c.fillStyle=i%2?'#85a74b44':'#1d281a5c';c.beginPath();c.ellipse(a,b,.076*rand(),.04*rand(),.1,0,T);c.fill();
  }
 });
}
function makeFruit(){
 const rnd=rng(113);
 return orchardSprite(160,c=>{
  c.scale(.75,.93);
  let g=c.createRadialGradient(-.31,-.4,.08,0,0,1);
  g.addColorStop(0,'#d5de7e');g.addColorStop(.55,'#9fa439');g.addColorStop(1,'#4f4808');
  c.fillStyle=g;c.beginPath();c.arc(0,0,.9,0,T);c.fill();
  for(let j=0;j<175;j++){
    let a=j*2.4,r=.882*sqrt(1-j/175),x=r*cos(a),y=r*sin(a);
    let light=clamp(.35+(.9-r)*.7-y*.45-x*.34+rnd()*.24);
    for(let k=0;k<3;k++){
     c.fillStyle='hsl('+(55+light*17)+',52%,'+(12+light*40+(k===0?17:k===1?0:-9))+'%)';
     c.beginPath();c.moveTo(x*1.14-.03,y*1.14-.08);
     for(let i=0;i<2;i++){let t=-2.68+(i+k)*T/3;c.lineTo(x+.124*cos(t),y+.124*sin(t))}
     c.closePath();c.fill();
    }
  }
 });
}
function floralCluster(seed){
 const R=rng(seed);
 return orchardSprite(192,c=>{
   // Pendulous durian inflorescences with cream petals and long stamens.
   for(let i=0;i<12;i++){
     const a=i*2.4,d=.68*sqrt(1-i/13),x=cos(a)*d,y=sin(a)*d*.58+.09;
     c.strokeStyle='#ac853f';c.lineWidth=.034;
     c.beginPath();c.moveTo(0,-.68);c.quadraticCurveTo(x*.9,-.52,x,y);c.stroke();
     c.save();c.translate(x,y);c.rotate(a*.23);c.scale(.72+R()*.43,.74+R()*.39);
     for(let k=0;k<6;k++){
       c.rotate(T/6);
       c.beginPath();c.ellipse(0,.135,.096,.17,0,0,T);
       c.fillStyle=['#c99447','#ffda89','#fff7dc','#ffedb5','#ffffed','#f9c979'][k];c.fill();
     }
     c.beginPath();c.arc(0,0,.125,0,T);c.fillStyle='#d88f22';c.fill();
     for(let k=0;k<11;k++){
       c.rotate(T/11);c.beginPath();c.moveTo(0,.015);c.lineTo(.052,.195);c.lineWidth=.013;c.strokeStyle='#fff4c2';c.stroke();
       c.beginPath();c.arc(.052,.195,.029,0,T);c.fillStyle='#fffbdc';c.fill();
     }
     c.restore();
   }
 });
}
function leafSpray(seed,level){
 const R=rng(seed);
 return orchardSprite(144,c=>{
  const branchAngle=R()*.84-.42;
  // Each spray uses an asymmetrical set of long, folded leaves on woody twigs.
  for(let i=0;i<23;i++){
   const a=i*2.39996, d=.48*sqrt(R()),x=cos(a)*d,y=sin(a)*d*.83-.12;
   const align=branchAngle+x*1.8+R()*2.25-1.125;
   c.strokeStyle='#51391f';c.lineWidth=.014;c.beginPath();c.moveTo(0,.05);c.lineTo(x,y);c.stroke();
   c.save();c.translate(x,y);c.rotate(-align);
   c.scale(.65+R()*.62,.54+R()*.52);
   const light=clamp(level+R()*.34-.12-y*.23+i*.008);
   const hue=117-light*41+R()*12,sat=42+R()*15;
   const L=7+light*29;
   const tone=(a)=>'hsl('+hue+','+sat+'%,'+a+'%)';
   const g=c.createLinearGradient(-.12,0,.11,.04);
   g.addColorStop(0,tone(L*.87));g.addColorStop(.4,tone(L*1.52));g.addColorStop(.52,tone(L*1.25));g.addColorStop(.54,tone(L*.74));g.addColorStop(1,tone(L*.54));
   c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.21,.18,-.08,.44,.03,.615);c.bezierCurveTo(.068,.43,.184,.19,0,0);c.fill();
   c.strokeStyle=light>.5?'#e3e797a0':'#b6d0986b';c.lineWidth=.007;c.beginPath();c.moveTo(0,.02);c.quadraticCurveTo(-.024,.21,.03,.598);c.stroke();
   c.restore();
  }
 });
}
function grassPatch(seed){
 const R=rng(seed);
 return orchardSprite(96,c=>{
   c.save();c.translate(0,.36);c.scale(1,.34);aura(c,1,0,0,1,[[0,'#0e2315dc'],[1,'#14241300']]);c.restore();
   for(let i=0;i<65;i++){
     const x=(R()-.5)*1.48,y=.33+(R()-.5)*.46,h=.07+R()**3*.91,w=(R()-.5)*.6;
     const l=R()*.76+(.33-y)*.48;
     c.fillStyle='hsl('+(75+R()*37)+','+(29+R()*31)+'%,'+(16+32*l)+'%)';
     c.beginPath();c.moveTo(x-.03,y);c.quadraticCurveTo(x,y-h*.65,x+w,y-h);c.quadraticCurveTo(x+.05,y-h*.5,x+.032,y);c.fill();
   }
 });
}
function soilPatch(seed,type){
 const R=rng(seed);
 return orchardSprite(90,c=>{
  for(let i=0;i<65;i++){
   let a=i*2.4,r=.81*sqrt(R()),x=cos(a)*r,y=sin(a)*r;
   let tone=type?70+R()*37:23+R()*15;
   let s=(.54+R())*(1-r*.9);
   c.fillStyle='hsla('+tone+','+(24+R()*24)+'%,'+((type?23:15)+R()*(type?26:15))+'%,'+min(.96,.88-r*.75)+')';
   c.beginPath();c.ellipse(x,y,.32*s,.19*s,R(),0,T);c.fill();
  }
 });
}
function beeImage(frame,side){
 return orchardSprite(144,c=>{
  c.scale(side,1);
  const arc=(x,y,w,h,a,color)=>{
   c.beginPath();c.ellipse(x,y,w,h,a,0,T);c.fillStyle=color;c.fill();
  };
  const stick=(coords,W,col)=>{
   c.beginPath();coords.forEach(([x,y],j)=>j===0?c.moveTo(x,y):c.lineTo(x,y));c.lineWidth=W;c.strokeStyle=col;c.stroke();
  };
  for(let i=0;i<3;i++){
   const x=-.32+i*.19;
   stick([[x,.18],[x+.08,.32],[x-.02+i*.17,.48],[x-.06+i*.2,.49]],.032,'#2b1c0f');
  }
  stick([[-.5,0],[-.65,-.2],[-.82,-.3]],.019,'#1f160b');
  stick([[-.59,.06],[-.73,-.088],[-.91,-.1]],.015,'#2b180c');
  let g=c.createLinearGradient(0,-.22,0,.42);
  g.addColorStop(0,'#fff8c0');g.addColorStop(.23,'#ffc137');g.addColorStop(.54,'#d57509');g.addColorStop(1,'#51230d');
  arc(.296,.129,.48,.247,.18,g);
  for(let i=0;i<3;i++){
   const x=.1+i*.21;
   c.beginPath();c.moveTo(x,-.147+i*.059);c.quadraticCurveTo(x+.076,.12,x-.05,.37+.01*i);c.quadraticCurveTo(x+.091,.392,x+.109,.36);c.quadraticCurveTo(x+.194,.12,x+.101,-.129+i*.064);c.closePath();c.fillStyle='#2e2019';c.fill();
  }
  arc(.703,.212,.111,.12,.2,'#251914');
  arc(-.225,.06,.292,.296,0,g);
  arc(-.53,.03,.211,.204,-.1,'#3b2a1b');arc(-.598,-.02,.093,.129,.22,'#110e0a');arc(-.635,-.061,.026,.036,0,'#ffe5a4');
  for(let j=0;j<2;j++){
   c.save();c.translate(-.16,-.13);c.rotate((j?.17:.62)+frame*.205);
   const path=()=>{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.22,-.36,-.21,-.9,.05,-.81);c.bezierCurveTo(.33,-.75,.19,-.29,0,0);c.closePath()};
   path();c.fillStyle='#e7fbff9c';c.fill();c.strokeStyle='#fffbdda6';c.lineWidth=.016;c.stroke();
   stick([[0,0],[0,-.39],[.047,-.79]],.011,'#d6e1e2c1');stick([[0,-.37],[.17,-.54]],.014,'#effffff2');c.restore();
  }
 });
}
function plankTexture(seed,tone,handle=false){
 const R=rng(seed);
 return orchardSprite(256,c=>{
   const colors={gold:['#8a4f1c','#edb361','#bd792b'],oak:['#57381c','#ae7735','#77401e'],light:['#bb8b50','#fbd497','#d99a54'],side:['#714121','#bd8743','#875324'],roof:['#627571','#d8e2d8','#9aa9a3']};
   const g=c.createLinearGradient(0,-1,0,1),colorset=colors[tone];
   g.addColorStop(0,colorset[0]);g.addColorStop(.18,colorset[1]);g.addColorStop(.96,colorset[2]);g.addColorStop(1,colorset[0]);
   c.fillStyle=g;c.fillRect(-1,-1,2,2);
   if(tone!=='roof'){
    for(let i=0;i<100;i++){
     const y=R()*2-1,x=R()*2-1;
     c.beginPath();c.moveTo(x-1,y);c.bezierCurveTo(x-.4,y+R()*.18,x+.1,y-R()*.213,x+1,y);c.strokeStyle=i%4?'#381b0e1f':'#ffebaa4a';c.lineWidth=R()*.031;c.stroke();
    }
    c.fillStyle='#ffd68d8a';c.fillRect(-.996,-.956,1.992,.022);
    c.fillStyle='#442917cc';c.fillRect(-1,.936,2,.064);
    for(const x of [-.914,.914]){
     for(const y of [-.48,.48]){c.fillStyle='#563416';c.beginPath();c.ellipse(x,y,.016,.066,0,0,T);c.fill()}
    }
    if(handle){
      c.fillStyle='#ffe2a6ad';c.beginPath();c.ellipse(0,.145,.326,.274,0,0,T);c.fill();
      c.fillStyle='#5a3215';c.beginPath();c.ellipse(0,.078,.316,.25,0,0,T);c.fill();
      c.fillStyle='#321c13';c.fillRect(-.306,-.149,.616,.17);
    }
   }else{
    for(let i=0;i<26;i++){
      c.fillStyle=i%4?'#ffffff14':'#152e3513';c.fillRect(R()*2-1,-1,R()*.07,2);
    }
   }
 });
}
function orchard(){
 const rnd=rng(735),pick=a=>a[Math.floor(rnd()*a.length)],ground=-1.22;
 const list=[],under=[],flight=[],fruit=makeFruit(),gold=halo('#ffc248'),light=halo('#35ffda');
 const flowers=[],mic=[],bee=[[],[]];
 for(let i=0;i<5;i++){bee[0].push(beeImage(i,1));bee[1].push(beeImage(i,-1))}
 const foliage=Array.from({length:18},(_,i)=>leafSpray(i*918+616,.04+Math.floor(i/3)*.154));
 const grasses=Array.from({length:7},(_,i)=>grassPatch(741+i*46));
 const soil=Array.from({length:6},(_,i)=>soilPatch(i*73+26,i>2));
 const blossoms=Array.from({length:3},(_,i)=>floralCluster(915+i*88));
 const grain=['gold','light','side','oak','roof'].map((type,i)=>plankTexture(i*137+64,type,i<2));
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
 // Organic eroded ground, with an uneven profile and moss hanging over the edge.
 target=under;
 const edge=circle(126,a=>{
  const r=1+.017*sin(15*a)+.011*sin(22*a)+.015*rnd();
  return [3.18*r*cos(a)/(cos(a)**4+sin(a)**4)**.25,ground,2.53*r*sin(a)/(cos(a)**4+sin(a)**4)**.25];
 });
 let bottom=edge.map(([x,y,z])=>[x*.872,ground-.87+.16*rnd(),z*.872]);
 const strata=[['#251e1b','#211b19','#29211b'],['#35261f','#443227','#372a22'],['#473527','#62442d','#513628'],['#463421','#58412e','#453526'],['#283924','#444b20','#41552a']];
 for(let k=0;k<5;k++){
  const top=edge.map(([x,y,z],i)=>{
   let scale=k<4?.947+.009*k+.02*rnd():1;
   return [x*scale,y+[-.64,-.46,-.305,-.114,0][k]-(k<4?.115*rnd()+sin(i*.59)*.048:0),z*scale];
  });
  for(let i=0;i<edge.length;i++){
   let j=(i+1)%edge.length;
   poly([top[i],top[j],bottom[j],bottom[i]],pick(strata[k]));
   if(k>0)img(lerp(top[i],bottom[i],.49),soil[k===4?3+i%3:i%3],.21+rnd()*.46,.135,.49+rnd()*.32);
  }
  bottom=top;
 }
 const turf=[{pts:edge,col:'#3d5624'}];target=turf;
 const randPoint=()=>{const p=pick(edge),r=sqrt(rnd())*.968;return [p[0]*r,ground,p[2]*r]};
 for(let i=0;i<770;i++){
   const pos=randPoint();
   img(pos,soil[(i%7===0?0:3)+(i%3)],.46+rnd()*.7,0,.42);
 }
 for(const [x,z,s] of [[-1.58,.15,1.29],[.23,-1.37,.96],[.74,1.21,.8],[2.17,.45,.74],[2.26,-1.54,.41]]){
  for(let i=0;i<9;i++)poly(ring(x+.27,ground,z-.14,s*(1.16-i*.085),24,s*(.85-i*.063)),'#03191426');
 }
 const frond=(p,s,shade)=>img(p,grasses[shade%7],s,0,.85);
 for(let i=0;i<509;i++){
   const p=randPoint();
   if(p[0]>.08&&p[0]<2.86&&p[2]>-.25&&p[2]<1.79)continue;
   if(i%3===0)poly(ring(...p,.047+rnd()*.041,7,.053),'#a7a37888');
   frond(p,.18+.31*rnd(),i);
 }

 for(let i=0;i<10;i++){
  let t=i/9,x=-2.29+t*2.47,z=1.87-.23*t+.16*sin(t*4);
  const pts=circle(9,a=>[x+(.098+rnd()*.05)*cos(a),ground+.031,z+(.11+rnd()*.077)*sin(a)]);
  poly(pts.map(p=>plus(p,[.028,-.062,.017])),'#152016');poly(pts.map(p=>plus(p,[.008,-.035,0])),'#494537');poly(pts,pick(['#94937b','#8a856e','#757761']));
  poly(pts.slice(0,4),'#b4af8666');
  for(let j=0;j<5;j++)line([x-.061+rnd()*.07,ground+.04,z+j*.028-.056],[x+rnd()*.071,ground+.042,z+j*.026-.064],'#4e514b63',.011);
 }
 for(let i=0;i<edge.length;i++){
   const p=edge[i];frond(p,.18+rnd()*.23,i);img(plus(p,[0,-.036,.006]),soil[3+i%3],.33+rnd()*.17,.02,.35);
 }
 target=list;
 const bark=[barkTexture(1),barkTexture(2),barkTexture(3)];
 let woodIndex=0;
 function branch(a,b,r,endRadius=r*.63){
   target.push({bark:bark[woodIndex++%3],base:a,tip:b,r,endRadius,center:lerp(a,b,.5),offset:0});
 }
 function tree(x,z,s){
  const at=(a,b,c)=>[x+a*s,ground+b*s,z+c*s];
  let trunk=[[0,-.025,0,.222],[.052,.34,.041,.171],[-.036,.94,.02,.143],[.054,1.54,-.08,.122],[-.055,2.33,.011,.111],[.026,3.14,-.067,.067],[-.064,3.85,-.15,.037]];
  for(let j=1;j<trunk.length;j++)branch(at(...trunk[j-1]),at(...trunk[j]),s*trunk[j-1][3],s*trunk[j][3]);
  for(let i=0;i<6;i++){
    let a=i*1.048;
    branch(at(.01,.29,.021),at(.47*cos(a),.018,.38*sin(a)),.085*s,.025*s);
  }
  const limbs=[[-1.02,2.47,.06],[.87,2.53,.18],[.14,2.58,-.91],[-.29,2.71,.86],[.39,3.19,.58],[-.63,3.12,-.33],[.6,3.14,-.49],[-.04,3.66,.02]];
  limbs.forEach(([a,b,c],i)=>{
    const fork=at(.73*a,b-.52,.69*c),p=at(a,b,c);
    branch(at(0,b-.95,0),fork,s*.068,s*.048);branch(fork,p,s*.05,.026*s);
    for(let j=0;j<6;j++){
      const ang=j*2.4+.24*i,rad=.25+rnd()*.21;
      const tip=plus(p,[rad*cos(ang)*s,(rnd()-.13)*s*.49,.88*rad*sin(ang)*s]);
      line(fork,tip,'#553a1f',s*.034);
      for(let k=0;k<9;k++){
        const a=2.399*k+.15*i,b=rnd()*2-1,d=sqrt(1-b*b);
        const off=[.329*d*cos(a),.34*b,.316*d*sin(a)],q=plus(tip,mul(off,s));
        let L=clamp((q[1]-p[1])*.93-.29*off[0]+.24+.39*rnd());
        const size=(.59+rnd()*.34)*s;
        img(q,foliage[min(5,Math.floor(L*6))*3+Math.floor(rnd()*3)],size);
      }
    }
  });
  const clusters=[[-.84,1.51,.48,.376],[.78,1.45,.25,.351],[.21,1.92,.78,.275],[-.58,1.63,-.69,.314],[.5,1.41,-.58,.303]];
  clusters.forEach(([a,b,c,r],idx)=>{
    const q=at(a,b,c),fork=at(a*.72,b+.57,c*.79),p=at(a,b+.39,c);
    branch(at(.025,b+.15,-.04),fork,.048*s);line(fork,p,'#654422',.037*s);line(lerp(q,p,.67),p,'#89713e',.043*s);
    img(q,fruit,2*r*s,.099);
    const angle=idx*1.53;
    const f=at(a+.275*cos(angle),b+.225,c+.203*sin(angle));
    line(fork,f,'#766139',.023*s);img(f,blossoms[idx%3],s*.458,.045);flowers.push(f);
  });
  for(let i=0;i<5;i++){
    const p=at(.41*cos(i*2.4),1.34+.152*i,.46*sin(i*2.4));
    line(at(.02,1.77+.086*i,0),p,'#745230',.03*s);img(p,blossoms[i%3],.31*s,.039);flowers.push(p);
  }
 }
 tree(-1.49,.018,1.01);tree(.376,-1.47,.73);
 function hive(x,z,s,angle){
   const local=(a,b,c)=>[x+a*s,ground+b*s,z+c*s];
   target=turf;
   for(let j=0;j<10;j++){
    const q=j*2.4;frond(local(cos(q)*.192,0,sin(q)*.182),s*(.18+.09*sin(q)),j);
   }
   target=list;
   const wood=['#b4824d','#a7743c','#624522'];
   const first=list.length;
   // One galvanized support set directly in the ground.
   const stem=(y,r)=>circle(10,a=>local(r*cos(a),y,r*sin(a)));
   const foot=stem(.006,.034),cap=stem(.885,.035);
   const postColors=['#4a5c57','#83958d','#c3cac0','#cfd6cf','#7b8379','#46504b','#36423c','#666f62','#b1bdaf','#87968d'];
   for(let i=0;i<10;i++){
    const j=(i+1)%10;
    poly([foot[i],cap[i],cap[j],foot[j]],postColors[i]);
   }
   box(local(0,.875,0),.248*s,.048*s,.273*s,['#949e92','#57685b','#465851']);
   // The end grain has one small dark flight hole near the lower left.
   board(local(0,.926,0),.735*s,.075*s,1.154*s,wood,3);
   board(local(0,1.158,0),.688*s,.402*s,1.102*s,wood,2);
   board(local(0,1.393,0),.748*s,.078*s,1.16*s,wood,3);
   const front=list.slice(first).filter(o=>o.texture===grain[2]&&o.center[2]>z+.51*s)[0];
   if(front)front.texture=plankTexture(249,'gold',false);
   for(const side of [-1,1]){
    line(local(-.332,1.325,.555*side),local(.332,1.325,.555*side),'#52331973',.014,.018);
    line(local(-.332,1.045,.555*side),local(.332,1.045,.555*side),'#653a154d',.009,.014);
   }
   const door=(r,y,d)=>circle(21,a=>local(-.144+r*cos(a),y+r*sin(a),d));
   poly(door(.062,1.115,.556),'#624122','#ce9962',.01,.028);
   poly(door(.047,1.116,.566),'#170e08',null,0,.034);
   // Small acoustic pickup fixed to the face immediately under the entrance.
   box(local(-.136,.961,.589),.263*s,.132*s,.085*s,['#4e7066','#132d2a','#0a1b1b']);
   box(local(-.136,.962,.636),.237*s,.11*s,.02*s,['#527471','#0c1c1c','#213f39']);
   const sensor=local(-.061,.961,.657);img(sensor,light,.144*s,.028);
   for(let i=0;i<5;i++)line(local(-.22+.027*i,.994,.659),local(-.22+.027*i,.93,.659),'#829d9a',.012*s,.026);
   path([local(-.032,.94,.626),local(.039,.89,.614),local(.025,.848,.509),local(0,.853,0)],'#17271f',.013*s);
   // Thin reflective sheet bent in a barrel vault, with visible front and rear lips.
   const roof=(a,b,lift=0)=>local(.72*sin(a),.813+.825*cos(a)+lift,b);
   const divisions=30;
   for(let i=0;i<divisions;i++){
    const a1=(2*i/divisions-1)*1.214,a2=(2*(i+1)/divisions-1)*1.214;
    const a=(a1+a2)*.5;
    const L=clamp(.495+.214*cos(2.57*a)+.28*Math.exp(-((a+.55)**2)*19)+.145*Math.exp(-((a-.48)**2)*17)+.051*sin(i*3.16),.24,.99);
    const metal='rgb('+Math.floor(70+L*175)+','+Math.floor(78+L*173)+','+Math.floor(75+L*177)+')';
    for(const side of [-1,1]){
     for(let q=0;q<3;q++){
      const v1=side*q*.252,v2=side*(q+1)*.252;
      poly([roof(a1,v1),roof(a2,v1),roof(a2,v2),roof(a1,v2)],metal,metal,.008,.325);
     }
     line(roof(a1,side*.756),roof(a2,side*.756),side===1?'#f7faf0':'#abbab4',.016*s,.378);
     line(roof(a1,side*.754,-.021),roof(a2,side*.754,-.021),'#50605a',.019*s,.342);
    }
    line(roof(a1,0,.009),roof(a2,0,.009),'#101713',.032*s,.386);
   }
   // Black tie travels down the sides and closes in a small loop above the roof.
   for(const side of [-1,1]){
    line(roof(1.214*side,0,.008),local(.364*side,.911,0),'#0e140f',.027*s,.354);
    line(local(.364*side,.911,0),local(.072*side,.881,0),'#161c15',.027*s,.042);
   }
   path([local(0,1.649,0),local(-.107,1.726,-.009),local(-.124,1.774,0),local(-.055,1.746,.018),local(.029,1.644,0),local(.112,1.757,-.028)],'#101310',.021*s,.408);
   // Each hive has its own orientation, including the microphone and departure path.
   const swing=p=>[x+(p[0]-x)*cos(angle)+(p[2]-z)*sin(angle),p[1],z-(p[0]-x)*sin(angle)+(p[2]-z)*cos(angle)];
   for(let i=first;i<list.length;i++){
    const obj=list[i];obj.center=swing(obj.center);
    if(obj.pts)obj.pts=obj.pts.map(swing);
   }
   mic.push({sensor:swing(sensor),center:swing(local(-.136,.962,.674)),s:s*.676,angle});
   return swing(local(-.144,1.115,.576));
 }
 const doors=[hive(.529,1.262,1.075,.349),hive(2.194,.205,.938,.206)];
 const post=[2.26,ground,-1.55];
 const steel=['#b9d3cf','#779397','#486768'];
 box(plus(post,[0,.085,0]),.42,.17,.42,steel);
 box(plus(post,[0,1.18,0]),.111,2.36,.111,steel,undefined,undefined,undefined,4);
 const at=[2.09,1.28,-1.415],aim=[-.83,.2,.28];
 const d=unit(sub(aim,at)),u=unit(cross([0,1,0],d)),v=cross(d,u);
 const lens=plus(at,mul(d,.452));
 box(at,.49,.41,.77,['#f7ffff','#ddeceb','#a8cac9'],u,v,d,4);
 box(plus(at,mul(v,.207)),.538,.066,.88,['#e6f6f6','#a8bcbe','#effeef'],u,v,d);
 box(plus(at,mul(d,.398)),.403,.329,.068,['#163233','#0e1922','#18232b'],u,v,d);
 const disc=(p,r)=>circle(22,a=>plus(p,plus(mul(u,r*cos(a)),mul(v,r*sin(a)))));
 poly(disc(lens,.134),'#08111e','#75b8c9',.024);
 poly(disc(plus(lens,mul(d,.009)),.094),'#335764','#0d232a',.013,.012);
 poly(disc(plus(lens,mul(d,.013)),.077),'#10252f','#99c0bd',.009,.018);
 img(lens,light,.226,.061);
 for(let i=0;i<4;i++){
   const corner=plus(plus(at,mul(d,.449)),plus(mul(u,i<2?-.153:.153),mul(v,i%2?-.12:.12)));
   poly(disc(corner,.014),'#dae3e0',null,0,.042);
 }
 for(let i=0;i<5;i++){
   for(const side of [-1,1]){
    const start=plus(plus(at,mul(d,-.298+i*.046)),mul(u,.249*side));
    line(plus(start,mul(v,.098)),plus(start,mul(v,-.084)),'#627875',.014,.016);
   }
 }
 const bracket=plus(at,mul(d,-.175));
 box(plus(bracket,[0,-.241,0]),.195,.244,.15,['#314649','#314a4c','#173536']);
 box(plus(post,[0,2.296,0]),.226,.156,.169,['#c4d6d8','#919d9a','#495c59']);

 const scan=circle(40,a=>plus(aim,plus(mul(u,1.25*cos(a)),mul(v,.91*sin(a)))));
 for(let j=0;j<scan.length;j++){
   let k=(j+1)%scan.length;
   poly([lens,scan[j],scan[k]],'#3fffe512',null,0,.06);
   line(scan[j],scan[k],'#69ffd6bd',.013,.04);
   if(j%5===0)line(lens,scan[j],'#7bffeb63',.009,.025);
 }
 for(let i=0;i<18;i++){
   let n=i%2;
   const f=[1,11,3,2,7,18,0,10,1,12,7,16,5,10,1,8,0,12][i];
   const entry=plus(doors[n],[(rnd()-.5)*.022,0,.013]);
   const bloom=plus(flowers[f],[(rnd()-.5)*.117,-.043,.136]);
   const a=rnd()*T;
   flight.push({entry,bloom,a,shift:(i/18+.025)%1,period:7.3+rnd()*3.52,size:.221+.083*rnd()});
 }
 return {list,under,turf,flight,gold,light,mic,bee};
}
function cortex(){
 const rnd=rng(106),skin=[],nodes=[],edges=[],sites=[];
 const shine=halo('#47ffe4'),spark=halo('#e2ffdd');
 // Smoothly warped cortical gyri. A narrow dark fold separates each neighboring region.
 for(let i=0;i<85;i++){
  const x=2*(i+.5)/85-1,a=i*2.399963,r=sqrt(1-x*x);
  sites.push([3.03*x+.1*(rnd()-.5),1.25*(.53+1.91*r*cos(a)-.22*x-.21*x*x)+.15*rnd(),abs(r*sin(a))*2.05+.037]);
 }
 function gyri(x,y,z){
  let a=x+.18*sin(y*4+z*2)+.071*cos(5*z+x*4.6);
  let b=1.25*y+.26*sin(2.1*x-z*3)+.1*sin(4.4*x+y*4+z);
  let c=z+.17*sin(x*3-y*2.6);
  let d=1e5,d2=1e5;
  for(let q of sites){
   const e=(q[0]-a)**2+(q[1]-b)**2+(q[2]-c)**2;
   if(e<d){d2=d;d=e}else if(e<d2)d2=e;
  }
  const sylvian=abs(y+.33-.21*x+.13*cos(1.18+x*2.5))+.55*max(0,-1.69-x,x-1.04)+max(0,1.1-z);
  const central=abs(x-.18-.25*y+.16*sin(y*3+z*4))+max(0,.07-y);
  return clamp(min((sqrt(d2)-sqrt(d))*3.5,sylvian*4.8,central*4.3));
 }
 function point(p,normal,luminance,size=1,node=false){
  const light=clamp(.52+.34*normal[1]-.19*normal[0]+rnd()*.35);
  skin.push({p,n:normal,l:luminance*(light+.22),s:(.008+rnd()**2*.02)*size});
  if(node)nodes.push({p:mul(p,.97),n:normal,phase:rnd()*T,size:.14+rnd()*.22});
 }
 for(let i=0;i<21300;i++){
  const x=2*(i+.5)/21300-1,a=i*2.39996323+.003*rnd(),r=sqrt(1-x*x),y=cos(a)*r,z=sin(a)*r;
  const X=3.03*x+.06*y,Y=.53+1.91*y-.22*x-.21*x*x+.16*Math.exp(-((x+.76)**2)*7)*min(0,-y);
  const Z=abs(z)*(2.05-.09*x)+.037;
  const fold=gyri(X,Y,Z);
  const amp=.204*(fold-.46)+.034*sin(4*X+Y)+.02*sin(9*Y-3*Z);
  const cleft=.25*Math.exp(-(Z**2)*15),front=clamp((-x-.44)*4);
  const lateralBump=.29*Math.exp(-((x+.27)**2)*8)*clamp(-y*2);
  const n=[x,y,z];
  const pt=[X+amp*x,Y+y*(amp-cleft)-lateralBump+.32*front*clamp(-y*1.6),(Z+amp*abs(z))*(z>=0?1:-1)];
  const l=(.044+1.22*pow(fold,.79))*clamp(Z*2+.18);
  point(pt,n,l,1.18,fold>.37&&rnd()<.0105);
 }
 // Cerebellum and descending stem, placed behind the temporal lobes.
 for(let i=0;i<5000;i++){
  const y=2*(i+.5)/5000-1,a=i*2.39996323,r=sqrt(1-y*y),x=cos(a)*r,z=sin(a)*r;
  const ridges=.5+.5*cos(y*39+x*4+z*2);
  if(y>0.62)continue;
  let p=[1.37+x*(1.2+.052*ridges)+.15*y,-1.1+.87*y-.16*x,z*(1.59+ridges*.048)];
  point(p,[x,y,z],(.26+.59*ridges),.89,rnd()<.0017);
 }
 for(let i=0;i<1400;i++){
  let t=(i+.5)/1400,a=i*2.39996323,taper=.28+.34*(1-t)**1.5+.1*Math.exp(-((t-.3)**2)*41);
  let p=[.02+.68*t+.11*cos(5*t)+cos(a)*taper,-.71-1.93*t,taper*sin(a)];
  point(p,[cos(a),.16,sin(a)],.4+.4*cos(a*9)**2,.85,false);
 }
 nodes.forEach((a,i)=>{
   const closest=nodes.map((b,j)=>[Math.hypot(...sub(a.p,b.p)),j]).filter(([d,j])=>j!==i&&d<1.61).sort((a,b)=>a[0]-b[0]).slice(0,4);
   for(const [d,j] of closest)if(i<j)edges.push({a,b:nodes[j],phase:rnd()*T,speed:.095+rnd()*.17});
 });
 const shades=Array.from({length:32},(_,i)=>{
  let u=i/31;return 'rgba('+Math.round(14+168*u**4)+','+Math.round(144+111*min(1,1.5*u))+','+Math.round(166+88*u)+','+(.11+u*.88).toFixed(2)+')';
 });
 return {skin,nodes,edges,shine,spark,shades};
}
window.mountScene=function mountScene(canvas,kind='orchard',motion=true){
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return {destroy(){},setMotion(){},rotate(){},reset(){}};
 const health=kind==='health',scene=health?cortex():orchard();
 const home=health?-.22:.104,level=health?.205:.367;
 let yaw=home,tilt=level,t=0,playing=!!motion,last=0,handle=0,drag=null,pausedUntil=0,current=true,alive=true,dirty=true;
 let w=0,h=0,scale=1,cx=0,cy=0,sy=0,ct=0,st=0,az=0;
 const dist=health?17:20;
 const previous=[canvas.style.touchAction,canvas.style.cursor];
 canvas.style.touchAction='none';canvas.style.cursor='grab';
 function depth(p){return (p[2]*cy-p[0]*sy)*ct+p[1]*st}
 function project(p){
  const x=p[0]*cy+p[2]*sy,z=p[2]*cy-p[0]*sy,depth=z*ct+p[1]*st,mag=dist/(dist-depth)*scale;
  return [cx+x*mag,az+(z*st-p[1]*ct)*mag,mag,depth];
 }
 function strokePath(pts,color,width,closed=false){
  ctx.beginPath();
  for(let i=0;i<pts.length;i++){
   const p=project(pts[i]);if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);
  }
  if(closed)ctx.closePath();
  ctx.strokeStyle=color;ctx.lineWidth=max(.69,width*scale);ctx.stroke();
 }
 function stamp(p,asset,size){
  const side=p[2]*size;ctx.drawImage(asset,p[0]-side/2,p[1]-side/2,side,side);
 }
 const surface=(y,r,color,width=.011)=>strokePath(ring(0,y,0,r,112),color,width,true);
 function stage(){
  const y=health?-2.82:-2.32,r=health?2.67:4.18;
  aura(ctx,scale*4.92,w/2,h*.41,scale*5.0,[[0,'#137b754f'],[.64,'#08565f24'],[1,'#053e4700']]);
  if(!health){
   ctx.save();const p=project([0,y,0]);ctx.translate(p[0],p[1]);ctx.scale(1,max(.16,st));aura(ctx,scale*4.6,0,0,scale*4.63,[[0,'#000d17db'],[.55,'#00161f94'],[1,'#000d1700']]);ctx.restore();
  }
  surface(y,r,'#57e7d344');
  surface(y,r+.17,'#61f1dc1e');
  surface(y,r*.7,'#57e7d31f');
  for(let i=0;i<72;i++){
    let a=T*i/72,c=cos(a),s=sin(a),len=i%6===0?.14:.055;
    strokePath([[r*c,y,r*s],[(r+len)*c,y,(r+len)*s]],i%6===0?'#76ffe68a':'#67ffdf4d',.012);
  }
  for(let i=0;i<3;i++){
   const ang=i*T/3-t*.14;
   let trail=circle(14,(_,j)=>[(r+.17)*cos(ang+j*.026),y,(r+.17)*sin(ang+j*.026)]);
   strokePath(trail,'#7bfff0a0',.016);
   stamp(project(trail[0]),health?scene.shine:scene.gold,.17);
  }
 }
 function drawOrchard(){
  const {list,under,turf,flight,mic,bee}=scene;
  function draw(o){
   if(o.bark){
    const p=project(o.base),q=project(o.tip),r=p[2]*o.r,end=q[2]*o.endRadius;
    const d=Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(d<.35)return;
    ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(Math.atan2(p[0]-q[0],q[1]-p[1]));
    ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(-end,d);ctx.quadraticCurveTo(0,d+end,end,d);
    ctx.lineTo(r,0);ctx.quadraticCurveTo(0,-r,r*-1,0);ctx.closePath();ctx.clip();
    ctx.drawImage(o.bark,-r,-r,2*r,d+end+r);ctx.restore();return;
   }
   if(o.asset){
    const p=project(o.center),side=p[2]*o.size,ht=side*(o.stretch||1);
    ctx.drawImage(o.asset,p[0]-side/2,p[1]-ht/2,side,ht);return;
   }
   if(o.echo){
    const p=project(o.center),freq=t*.81+o.phase;
    const x=p[0],y=p[1],s=p[2]*o.s;
    for(let i=0;i<3;i++){
     const f=(freq+i/3)%1,r=s*(.213+.241*f);
     ctx.globalAlpha=(1-f)*.89;ctx.strokeStyle='#64fff0';ctx.lineWidth=max(1,s*.019);
     for(const a of [0,PI]){
      ctx.beginPath();ctx.arc(x,y,r,a-.56,a+.56);ctx.stroke();
     }
    }
    ctx.globalAlpha=1;return;
   }
   ctx.beginPath();
   const pts=o.pts;
   for(let i=0;i<pts.length;i++){
    let p=project(pts[i]);
    if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);
   }
   if(o.col){
    ctx.closePath();ctx.fillStyle=o.col;ctx.fill();
    if(o.texture){
      const p=project(pts[0]),q=project(pts[1]),r=project(pts[3]);
      if(abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))>2){
       ctx.save();ctx.clip();ctx.transform(q[0]-p[0],q[1]-p[1],r[0]-p[0],r[1]-p[1],p[0],p[1]);
       ctx.scale(1/256,1/256);ctx.drawImage(o.texture,-3,-3,262,262);ctx.restore();
      }
    }else if(o.col.length===7&&!o.stroke&&pts.length>=4){ctx.strokeStyle=o.col;ctx.lineWidth=.66;ctx.stroke()}
   }
   if(o.stroke){ctx.strokeStyle=o.stroke;ctx.lineWidth=max(.6,scale*o.width);ctx.stroke()}
  }
  function paint(objects){
   for(const o of objects)o.z=depth(o.center)+o.offset;
   objects.sort((a,b)=>a.z-b.z);
   for(const o of objects)draw(o);
  }
  paint(under);for(const o of turf)draw(o);
  const objects=list.slice();
  mic.forEach(({center,s,angle},i)=>{if(cos(yaw+angle)>.12)objects.push({echo:true,center,s,phase:.18+i*.32,offset:.074})});
  for(const {entry,bloom,a,shift,period,size} of flight){
   const phase=(t/period+shift)%1;
   // Outbound flight, feeding pause, return flight and a brief rest inside the hive.
   if(phase>.906)continue;
   const feeding=phase>=.362&&phase<.556,home=phase>=.556;
   const u=home?clamp((.906-phase)/.35):clamp(phase/.362);
   const lift=sin(u*PI),r=u*u*(3-2*u),h=sin(a+(home?1.15:0));
   const center=lerp(entry,bloom,r);
   center[0]+=lift*(.19*h+.077*sin(a+T*u*2.65));
   const crosses=entry[0]>1.4||bloom[2]<-.9;
   center[1]+=lift*((crosses?1.53:.83)+.28*h+.094*cos(a+15*u))+.032*r*sin(t*4.3+a);
   center[2]+=lift*(1.19+.26*cos(a)+.122*cos(13*u+a))+.049*r*sin(t*3.8+a);
   // Ahead of a crossing trajectory, clear the first hive and turn above its roof.
   if(crosses){
    const d=max(abs(center[0]-.529)-.834,abs(center[2]-1.262)-.879);
    const clear=clamp(1-d/.56)*clamp((u-.14)/.2);
    center[1]=max(center[1],-.12+.881*clear);
   }
   const bodySize=size*clamp(u*12,.12,1);
   const left=(entry[0]-bloom[0])*cy+(entry[2]-bloom[2])*sy>0;
   const side=Number(home===left),frame=feeding?1:Math.round((1+sin(t*26.4+a))*2);
   objects.push({asset:bee[side][frame],size:bodySize,center,offset:.024});
  }
  paint(objects);
 }
 function drawHealth(){
  const {skin,nodes,edges,shine,spark,shades}=scene;
  const bins=Array.from(shades,()=>[]),zoom=scale*dist;
  ctx.globalCompositeOperation='lighter';
  for(const o of skin){
   const p=o.p,d=p[2]*cy-p[0]*sy,mag=zoom/(dist-d*ct-p[1]*st);
   const X=cx+(p[0]*cy+p[2]*sy)*mag,Y=az+(d*st-p[1]*ct)*mag;
   const facing=depth(o.n);
   const b=clamp(o.l*(facing<-.1?.18:.74+.54*(1-abs(facing))));
   const size=max(.77,mag*o.s*(.69+b*.57));
   bins[(b*31)|0].push(X,Y,size);
  }
  for(let j=0;j<32;j++){
   ctx.fillStyle=shades[j];let bucket=bins[j];
   for(let k=0;k<bucket.length;k+=3){
    const s=bucket[k+2];ctx.fillRect(bucket[k]-s*.5,bucket[k+1]-s*.5,s,s);
   }
  }
  for(const node of nodes){node.pt=project(node.p);node.f=depth(node.n);node.pulse=sin(t*.96+node.phase)**6}
  for(const e of edges){
   const {a,b}=e;
   const f=clamp(.24+(a.f+b.f)*.52),u=(t*e.speed+e.phase)%1;
   ctx.globalAlpha=.045+f*.46;
   ctx.strokeStyle='#59fbe8';ctx.lineWidth=max(.76,scale*.01);
   ctx.beginPath();ctx.moveTo(...a.pt.slice(0,2));ctx.lineTo(...b.pt.slice(0,2));ctx.stroke();
   if(f>.35&&e.phase<2.8){
    ctx.globalAlpha=f;stamp(lerp(a.pt,b.pt,u),shine,.125);
   }
  }
  for(const node of nodes){
   ctx.globalAlpha=clamp(.24+.85*node.f,.12,.93);
   stamp(node.pt,node.pulse>.8?spark:shine,node.size*(.68+node.pulse*.8));
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 }
 function draw(){
  if(!alive||w===0||h===0||!current)return;
  ctx.clearRect(0,0,w,h);
  cx=w*.5;az=h*(health?.442:.47);
  scale=health?min(w/7.95,h/(7.27+max(0,st-.24)*1.32)):min(w/9.42,h/(8.99+max(0,sin(tilt)-.35)*2.63));
  cy=cos(yaw);sy=sin(yaw);ct=cos(tilt);st=sin(tilt);
  ctx.lineJoin=ctx.lineCap='round';stage();if(health)drawHealth();else drawOrchard();
  dirty=false;
 }
 function schedule(){if(!handle&&alive&&current&&w&&h&&!document.hidden)handle=requestAnimationFrame(frame)}
 function frame(now){
  handle=0;
  if(!alive||!current||!w||!h||document.hidden)return;
  if(playing&&!drag&&now>=pausedUntil&&now-last>=56){
    const dt=last?min(.075,(now-last)/1000):0;
    last=now;t+=dt;yaw+=dt*(health?.044:-.038);dirty=true;
  }
  if(dirty)draw();
  if(playing&&!drag)schedule();
 }
 function invalidate(){dirty=true;schedule()}
 function resize(){
  if(!alive)return;
  const dpr=clamp(window.devicePixelRatio||1,1,1.45),nw=Math.round(canvas.clientWidth*dpr),nh=Math.round(canvas.clientHeight*dpr);
  if(nw===w&&nh===h)return;
  w=nw;h=nh;
  if(w&&h){canvas.width=w;canvas.height=h;invalidate()}
 }
 function start(e){
  if(e.button!==0||drag)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.style.cursor='grabbing';canvas.setPointerCapture(e.pointerId);
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  yaw+=(e.clientX-drag.x)*4/max(200,canvas.clientWidth);
  tilt=clamp(tilt+(e.clientY-drag.y)*1.65/max(200,canvas.clientHeight),health?-.15:.27,health?.76:.72);
  drag.x=e.clientX;drag.y=e.clientY;invalidate();
 }
 function end(e){
  if(!drag||drag.id!==e.pointerId)return;
  drag=null;canvas.style.cursor='grab';pausedUntil=performance.now()+1400;schedule();
 }
 const listeners={pointerdown:start,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
 for(const type in listeners)canvas.addEventListener(type,listeners[type]);
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  current=entries[entries.length-1].isIntersecting;
  if(current){resize();invalidate()}
 }):null;
 io?.observe(canvas);
 document.addEventListener('visibilitychange',invalidate);window.addEventListener('resize',resize);
 resize();
 return {
  destroy(){
   if(!alive)return;
   alive=false;cancelAnimationFrame(handle);ro.disconnect();io?.disconnect();
   for(const type in listeners)canvas.removeEventListener(type,listeners[type]);
   document.removeEventListener('visibilitychange',invalidate);window.removeEventListener('resize',resize);
   [canvas.style.touchAction,canvas.style.cursor]=previous;
   ctx.clearRect(0,0,w,h);
  },
  setMotion(value){playing=!!value;last=0;invalidate()},
  rotate(radians){if(!Number.isFinite(radians))return;yaw+=radians;pausedUntil=performance.now()+1900;invalidate()},
  reset(){yaw=home;tilt=level;t=0;pausedUntil=performance.now()+1900;invalidate()}
 };
};
})();
