/* The garden is opt-in. Keep its photos and pollinators off the ocean's critical path. */
(()=>{
'use strict';
const root=document.documentElement, params=new URLSearchParams(location.search);
const garden=params.get('scene')==='garden',change=document.querySelector('#change-scene');
const canvas=document.querySelector('#ocean'),play=document.querySelector('#breach');
const profile=!canvas,reduced=matchMedia('(prefers-reduced-motion:reduce)');
if(profile){
 root.classList.add('sea-profile');
 function settings(){
  let off=false;
  try{off=localStorage.getItem('gk-effects')==='off'}catch{}
  root.dataset.fx=off||reduced.matches||navigator.connection?.saveData?'1':'2';
 }
 settings();reduced.addEventListener('change',settings);addEventListener('pageshow',settings);
}else if(garden){
 for(const t of document.querySelectorAll('.garden-only'))t.replaceWith(t.content);
 const valley=document.createElement('script');
 valley.src=document.querySelector('#valley-script').content.querySelector('script').src;
 document.head.append(valley);
 canvas.remove();
}else root.classList.add('tide');
document.addEventListener('DOMContentLoaded',()=>{
 if(!profile){
 const en=root.lang==='en';
 change.textContent=garden?(en?'Ocean':'Đại dương'):(en?'Orchard':'Khu vườn');
 const url=new URL(location.href);
 if(garden)url.searchParams.delete('scene');else url.searchParams.set('scene','garden');
 url.hash='trang-chu';change.href=url;change.hidden=false;
 if(garden)return;
 if(en)document.querySelector('.photograph span').textContent='(resized, WebP conversion and color overlay)';
 const photo=new Image();
 photo.onload=()=>root.classList.add('has-photo');
 photo.src='assets/moorea.webp';
 play.querySelector('span').textContent=en?'Whale jump':'Cá voi vượt sóng';
 }
 const c=canvas?.getContext('2d');
 if(!profile&&!c)return;
 const {sin,cos,PI,abs,max,min,pow,sqrt,exp}=Math,TAU=PI*2;
 const clamp=(n,a=0,b=1)=>min(b,max(a,n)),mix=(a,b,t)=>a+(b-a)*t;
 const sky=document.createElement('canvas'),s=sky.getContext('2d');
 let w,h,d,L,cx,water,mobile,t=0,seed=95,visible=false,frame=0,last=0,px=0,py=0,tx=0,ty=0;
 let motion=false,jump=-1;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function stops(g,values){values.forEach(([x,v])=>g.addColorStop(x,v));return g}
 function disk(ctx,x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
 }
 function glow(ctx,x,y,r,rgb,alpha){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function line(ctx,points,color,size){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke();
 }
 function backdrop(){
  seed=95;
  const mx=cx+.115*L,my=water-.48*L,r=.265*L;
  s.fillStyle=stops(s.createLinearGradient(0,water-L,0,water),[[0,'#031020'],[.32,'#092042'],[.65,'#19567c'],[.88,'#559aa9'],[1,'#fdc89f']]);
  s.fillRect(0,0,w,h);
  glow(s,mx,my,L*.65,'61,230,234',.34);
  glow(s,mx+L*.23,water-.07*L,L*.4,'255,173,129',.56);
  for(let i=0;i<650;i++){
   const x=rand()*w,y=rand()*water;
   const a=rand()*.75,sz=rand()**4*1.25+.18;
   disk(s,x,y,sz,'rgba(218,246,255,'+a+')');
   if(i%23===1){
    glow(s,x,y,9,'96,217,255',.46);
    line(s,[[x,y-4],[x,y+4]],'#d6fffcab',.7);
    line(s,[[x-3,y],[x+3,y]],'#d6fffcab',.7);
   }
  }
  glow(s,mx,my,r*1.48,'187,255,244',.52);
  disk(s,mx,my,r,stops(s.createLinearGradient(mx,my-r,mx,my+r),[[0,'#f7fff3'],[.44,'#c3f5e8'],[1,'#85ceda']]));
  s.save();s.clip();
  for(let i=0;i<1450;i++){
   const x=rand()*2-1,y=rand()*2-1;
   disk(s,mx+x*r,my+y*r,r*(rand()**5*.16+.003),'#32799d09');
  }
  s.restore();
  for(let j=0;j<3;j++){
   s.beginPath();s.arc(mx,my,r*(1.1+j*.24),-PI*.93,PI*.4);
   s.strokeStyle='#b7f7ff44';s.lineWidth=.75;s.stroke();
  }
  for(let n=0;n<5;n++){
   const a=-2.4+n*1.02;
   disk(s,mx+cos(a)*r*1.34,my+sin(a)*r*1.34,2.2,'#d7ffff');
  }
  // Hazy headlands, each ridge nearer than the last.
  for(let k=0;k<5;k++){
   s.beginPath();s.moveTo(0,water+2);
   for(let x=0;x<w+4;x+=2){
    const u=(x-cx)/L,v=u*8+3*k;
    const ridge=(.34+.21*sin(v)+.11*sin(v*2.3)+.047*sin(v*6)+.013*sin(v*17)+.018*rand());
    const height=(.1+.31*min(1,abs(u)*2))*(1-k*.134)*ridge;
    s.lineTo(x,water-L*height+k*.009*L);
   }
   s.lineTo(w,water+2);s.fillStyle=['#52788d77','#33597598','#234764bc','#112e4cea','#0b2038'][k];s.fill();
  }
  s.fillStyle=stops(s.createLinearGradient(0,water,0,h),[[0,'#34738b'],[.15,'#104765'],[.55,'#082441'],[1,'#06111b']]);
  s.fillRect(0,water,w,h-water);
  for(let k=0;k<2600;k++){
   const a=rand(),x=rand()*w,y=water+a*a*(h-water),shine=exp(-((x-mx)**2)/(.017*L*L));
   s.fillStyle=rand()<.5?'rgba(148,239,240,'+(.08+.35*shine)*(1-a)+')':'#03142940';
   s.fillRect(x,y,(.004+rand()*.053)*L,.45+a*2);
  }
 }
 // Humpback in profile. Coordinates are in thousandths of body length.
 // The tail stock bends into the flukes while the paired flippers bank separately.
 const freckles=Array.from({length:580},()=>[rand(),rand(),rand()]);
 function whale(x,y,pitch,roll,bend,beat,c,L){
  const stroke=(path,color,width)=>{
   c.lineWidth=width;c.strokeStyle=color;c.stroke(path);
  };
  const fill=(path,color)=>{c.fillStyle=color;c.fill(path)};
  const grad=(x0,y0,x1,y1,...colors)=>stops(c.createLinearGradient(x0,y0,x1,y1),colors);
  function speckle(x0,y0,width,height,scale,ink){
   c.fillStyle=ink;c.beginPath();
   for(const [u,v,r] of freckles){
    const x1=x0+u*width,y1=y0+v*height,size=.25+scale*r**4;
    c.moveTo(x1+size,y1);c.arc(x1,y1,size,0,TAU);
   }
   c.fill();
  }
  c.save();c.translate(x,y);c.rotate(pitch);c.scale(L/1000,L/1000);
  c.translate(-420,-25);c.lineJoin=c.lineCap='round';
  const tail=420*(bend+.18)+13*beat;
  // Far flipper seen beyond the pleats.
  c.save();c.translate(309,88);c.rotate(.19-.19*beat);
  const far=new Path2D('M-42 -22 Q-60 22 -44 72 C-32 109 8 183 76 209 Q90 211 85 195 C73 144 58 124 57 77 Q56 23 38 -12Z');
  fill(far,grad(-18,20,80,203,[0,'#09213d'],[.56,'#285e7d'],[1,'#9bd9dc']));
  stroke(far,'#87d6ea',2);c.restore();
  // Swept, notched flukes in a banked horizontal plane.
  c.save();c.translate(866,tail);c.rotate(-.16+.18*beat);
  c.transform(1,0,-.23+roll*.7,.83+.14*beat,0,0);
  const flukes=new Path2D('M-42 0 C-1 -30 16 -106 99 -139 Q133 -151 165 -174 Q171 -172 165 -159 C140 -112 135 -67 98 -19 L80 1 Q109 61 87 128 Q80 163 86 203 Q86 217 75 208 C12 168 -15 103 -15 62 Q-16 32 -42 0Z');
  fill(flukes,grad(12,-161,75,199,[0,'#83d2da'],[.19,'#327a99'],[.45,'#122d4b'],[.66,'#1d4868'],[.98,'#7abcca']));
  stroke(flukes,grad(0,-130,0,177,[0,'#a6eaf1'],[.34,'#a6eaf100'],[.53,'#a6eaf100'],[1,'#a6eaf1']),2.5);
  c.clip(flukes);
  fill(new Path2D('M-24 1 Q69 -32 164 -172 Q98 -30 66 -2 Q66 101 83 214 Q23 88 24 24Z'),'#071d3999');
  stroke(new Path2D('M-30 10 Q20 -90 102 -138 M-21 16 Q-4 147 81 210'),grad(0,-130,0,177,[0,'#eafff6'],[.36,'#eafff600'],[.52,'#eafff600'],[1,'#eafff6']),8);
  speckle(-20,-175,190,390,3,'#c4f7ff44');
  c.restore();
  // High arched back, low falcate dorsal fin and broad blunt rostrum.
  const back='M-10 -24 C-7 -62 45 -94 113 -111 Q131 -115 155 -122 C231 -160 368 -178 493 -144 Q536 -134 572 -115 C594 -103 618 -126 633 -117 Q615 -90 654 -72 C711 -38 798 '+(tail-19)+' 873 '+(tail-22);
  const body=new Path2D(back+' Q956 '+tail+' 881 '+(tail+22)+' C723 '+(tail+19)+' 654 74 509 117 C384 154 238 168 118 128 C28 99 -27 24 -10 -24Z');
  fill(body,grad(356,-175,330,149,[0,'#abf2ed'],[.075,'#529db3'],[.21,'#32698a'],[.46,'#143651'],[.67,'#0b213b'],[1,'#335a76']));
  stroke(body,grad(758,0,871,0,[0,'#79bdcf'],[1,'#79bdcf00']),2.6);
  c.save();c.clip(body);
  glow(c,165,-124,215,'142,235,241',.31);
  glow(c,721,-27,102,'21,130,172',.36);
  for(const [u,v,a] of freckles){
   disk(c,u*910-10,v*250-154,2+19*a,'rgba(4,32,66,'+(.055*a)+')');
  }
  speckle(-10,-154,892,220,2.5,'#c4f5ff55');
  speckle(0,-107,253,108,1.6,'#cdf9ef77');
  const lip='M-15 -30 C37 -39 90 -8 161 2 Q211 12 263 2';
  const bib=new Path2D(lip+' C350 25 405 66 542 59 Q626 53 764 26 Q610 56 510 148 L438 190 H-33Z');
  fill(bib,grad(160,-10,163,157,[0,'#57849a'],[.13,'#aecbd0'],[.52,'#e3eee6'],[.86,'#8bbcc8'],[1,'#376c84']));
  c.save();c.clip(bib);
  // Ventral grooves fan around the lower jaw, converging behind the shoulder.
  for(let i=0;i<17;i++){
   const a=i/16;
   const groove=new Path2D('M'+(-12+a*9)+' '+(-26+a*62)+' C'+(73-a*33)+' '+(-27+a*163)+' '+(182-a*14)+' '+(63+a*114)+' '+(565+a*58)+' '+(68+a*54));
   stroke(groove,grad(385,0,565,0,[0,'#244966a8'],[1,'#24496600']),2.9);
   c.translate(0,2);stroke(groove,grad(385,0,565,0,[0,'#f3fff6aa'],[1,'#f3fff600']),1.6);c.translate(0,-2);
  }
  speckle(-10,0,640,150,1.2,'#143a5738');
  c.restore();
  stroke(new Path2D(lip),'#041327',7);
  stroke(new Path2D('M-9 -35 Q31 -46 111 -13 T246 -4'),'#73adbc',2);
  stroke(new Path2D('M13 -13 Q88 12 159 20'),'#ecfff3a1',4);
  stroke(new Path2D(back),grad(780,0,870,0,[0,'#b0fff2'],[1,'#b0fff200']),7);
  stroke(new Path2D('M12 -54 Q68 -108 164 -118 Q320 -182 464 -143'),'#c7fffd77',5);
  c.restore();
  // Paired rows of rostral tubercles and a recessed eye near the mouth corner.
  for(let i=0;i<14;i++){
   const a=i/14,X=5+143*a,Y=-45-61*sqrt(a)+4*sin(i*11);
   for(let j=0;j<2;j++){
    const r=3.7+1.7*sin(11*i+j),yy=Y+j*(6+28*sqrt(a));
    disk(c,X,yy,r+1,'#0d395b');disk(c,X,yy-2,r,'#5196a9');disk(c,X-1,yy-3,r*.46,'#b8f8f3');
   }
  }
  const eye=276;
  stroke(new Path2D('M244 2 Q264 -18 294 -9'),'#5194ac',3);
  stroke(new Path2D('M254 9 Q268 20 290 8'),'#406b88',3);
  disk(c,eye,1,11,'#07162a');disk(c,eye,1,7.8,'#a77949');disk(c,eye,0,6.9,'#031121');disk(c,eye-2,-3,2.8,'#f7ffff');
  // Tapered near flipper with a scalloped leading edge and mottled white underside.
  c.save();c.translate(342,34);c.rotate(.14*beat+roll-.19);
  const fin=new Path2D('M5 -15 C-34 1 -38 39 -25 67 Q-27 80 -11 94 Q-13 103 3 113 Q2 124 23 136 Q22 143 44 153 Q49 167 73 172 Q84 188 110 192 Q126 210 158 211 Q231 241 289 223 Q305 217 287 210 C233 185 168 144 135 99 Q108 64 86 18 C68 -15 35 -31 5 -15Z');
  c.save();c.translate(4,7);fill(fin,'#031b3326');c.restore();
  fill(fin,grad(47,144,145,32,[0,'#e3fff4'],[.13,'#a6d5de'],[.29,'#5797b0'],[.54,'#275775'],[.86,'#0e304e'],[1,'#193e59']));
  c.save();c.clip(fin);
  speckle(-34,35,332,190,3.4,'#ebfffa88');
  fill(new Path2D('M-23 39 Q70 213 288 219 Q133 217 70 177 L-57 95Z'),'#e2fff6a1');
  stroke(new Path2D('M25 22 Q96 174 271 217'),'#98dbe450',4);
  c.restore();c.restore();
  c.restore();
 }
 function depths(){
  const layer=document.createElement('canvas');
  layer.id='depths';layer.setAttribute('aria-hidden','true');
  document.body.prepend(layer);
  const g=layer.getContext('2d');
  if(!g)return;
  const dust=Array.from({length:210},()=>[rand(),rand(),rand(),rand()]);
  const fish=new Path2D('M-13 0Q-5 -6 6 -1L12 -4Q10 0 12 4L6 1Q-5 6 -13 0');
  let W,H,time=0,range=1,cover=0,level=1;
  function paint(){
   if(!W||!H)return;
   const offset=level===1?0:max(0,scrollY);
   const depth=clamp(offset/range),angle=depth*TAU;
   const light=W*(.52+.37*cos(angle*1.44)+.045*sin(time*.28));
   const grad=stops(g.createLinearGradient(0,0,0,H),[[0,'#082941'],[.49,'#06162b'],[1,'#020c1b']]);
   g.fillStyle=grad;g.fillRect(0,0,W,H);
   glow(g,light,-.17*H,max(.69*W,.86*H),'21,188,198',.245+.065*cos(angle));
   glow(g,W-light,.68*H,H*.72,'25,93,155',.18);
   // Refracted columns fan out from a drifting patch of light overhead.
   for(let i=0;i<30;i++){
    const [a,b,k,r]=dust[i],q=a-.5+.025*sin(time*.48+r*9);
    const x=light+q*W*.7,y=H*(.38+.62*b),dx=q*H*.95-.22*H;
    const f=stops(g.createLinearGradient(0,0,0,y),[[0,'rgba(116,243,247,'+(.011+.061*k)+')'],[1,'#66cce500']]);
    g.fillStyle=f;g.beginPath();g.moveTo(x,0);g.lineTo(x+W*.05*r,0);
    g.lineTo(x+dx+W*.14*r,y);g.lineTo(x+dx,y);g.fill();
   }
   // A distant pod and two schools move at different speeds and depths.
   const unit=min(W,H*1.5);
   for(let j=0;j<2;j++){
    const a=time*.12+angle*1.35+j*PI;
    const progress=(time*.015+depth*.89+.32+j*.32)%1;
    const x=W*(j?progress*1.6-.3:1.3-progress*1.6),y=H*(.39+.21*j+.16*sin(a*1.6));
    const length=unit*(j?.22:.46)*(.9+.16*cos(a*1.6));
    g.save();g.globalAlpha=j?.13:.18;g.translate(x,y);
    g.scale(j?-1:1,1);
    whale(0,0,-.22*cos(a*1.6),.16*sin(a),-.18+.15*sin(time*1.17-j-.8),sin(time*1.17-j),g,length);
    g.restore();
    for(let i=0;i<29;i++){
     const [u,v,k,r]=dust[i+32*j];
     const X=W*(1.3-((time*.017+depth*2.6+.52*j+.34*u)%1.65));
     const Y=H*(.21+j*.45)+unit*((v-.5)*.115*u+.048*sin(X/W*5+time*.45)+.008*cos(time*2+r*12));
     const size=(.18+.4*k)*min(1,W/650);
     g.save();g.translate(X,Y);g.rotate(.14*sin(time*2+r*23));
     g.scale(size*(.83+.17*sin(time*5+r*32)),size);
     g.fillStyle=i%3?'#010f20a6':'#7ae0ea45';g.fill(fish);g.restore();
    }
   }
   for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,H);
    for(let i=0;i<=200;i++){
     const u=i/200,f=u*10+offset*.0006*(1+j)+j*31;
     const ridge=.08*sin(f)+.023*sin(f*3)+.012*cos(f*12)+.005*sin(f*38);
     g.lineTo(W*u,H*(.85+j*.08+ridge-.22*pow(abs(2*u-1),3)));
    }
    g.lineTo(W,H);g.closePath();g.fillStyle=['#0c2c4288','#06172ecc','#030e1dee'][j];g.fill();
    g.strokeStyle='#4faabb28';g.stroke();
   }
   for(const [u,v,k,r] of dust){
    const x=W*u+13*sin(v*12+time*.4),y=H*(1-((v+(time*17+offset*.32)*(.17+k*k)/H)%1));
    const size=.45+1.48*k*k;
    g.globalAlpha=.13+.25*r+.11*sin(time*1.2+v*63);
    if(k>.94){
     g.beginPath();g.arc(x,y,size*2,0,TAU);g.strokeStyle='#7bd2f880';g.stroke();
     disk(g,x-1,y-2,.93,'#d5fffc');
    }else disk(g,x,y,size,'#8af3ed');
   }
   g.globalAlpha=1;
  }
  function measure(){
   W=layer.clientWidth;H=layer.clientHeight;
   range=max(1,root.scrollHeight-H);cover=canvas?.clientHeight||0;
   const scale=min(devicePixelRatio,1.25,sqrt(1250000/max(1,W*H)));
   layer.width=Math.round(W*scale);layer.height=Math.round(H*scale);
   g.setTransform(scale,0,0,scale,0,0);paint();
  }
  const sizes=new ResizeObserver(measure);
  sizes.observe(layer);sizes.observe(document.body);
  window.portfolioFX.watch(layer,(_,tier)=>{
   level=tier;if(level===1)time=0;
   paint();
  },dt=>{
   if(scrollY+H<cover*.84)return 8;
   time+=dt;paint();return level===3?24:15;
  });
  // Keep native hash navigation, history, focus and scroll interruption intact.
  let wash;
  document.addEventListener('click',e=>{
   const target=e.target.closest('a[href^="#"],[data-door],[data-jump-model]');
   if(!target||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||level===1||reduced.matches)return;
   const dest=document.getElementById(target.hash?.slice(1)||
    (target.dataset.door && target.dataset.door!=='visual'?'du-an':'mo-hinh'));
   if(!dest||!layer.animate||!dest.matches('section,footer'))return;
   const distance=dest.getBoundingClientRect().top;
   if(abs(distance)<160)return;
   wash?.remove();
   wash=document.createElement('div');wash.className='sea-wash';
   wash.setAttribute('aria-hidden','true');document.body.append(wash);
   const el=wash,sign=distance>0?1:-1;
   const anim=el.animate([{transform:'translateY('+sign*100+'%)',opacity:0},
    {transform:'translateY(0)',opacity:1,offset:.45},
    {transform:'translateY('+sign*(-100)+'%)',opacity:0}],
    {duration:min(1050,560+abs(distance)*.09),easing:'ease-in-out'});
   anim.onfinish=()=>el.remove();
  });
 }
 depths();
 if(profile)return;
 const spray=Array.from({length:330},()=>[rand(),rand(),rand(),rand()]);
 function foam(x,y,strength,time){
  for(const [a,b,k,r] of spray){
   const age=(a+time*.6)%1,side=k<.5?-1:1;
   const dx=side*(.02+b*.23)*age+.05*(k-.5);
   const dy=(age*age-age)*(.16+r*.81);
   const X=x+L*dx*strength,Y=y+L*dy*strength;
   c.globalAlpha=(1-age)*.95;
   if(b<.22)line(c,[[X,Y],[X+side*L*.006,Y+(2*age-1)*.018*L]],'#adfff6',L*.0018);
   else disk(c,X,Y,L*(.0008+.0028*k)*strength,'#c2fffc');
  }
  c.globalAlpha=1;
 }
 function ocean(time){
  for(let n=0;n<28;n++){
   const v=n/28,y=water+pow(v,1.6)*(h-water),amp=L*(.002+.015*v);
   c.beginPath();
   for(let i=0;i<=120;i++){
    const u=i/120,phase=u*w/L*22+time*.96+n*4;
    const yy=y+amp*(sin(phase)+.35*cos(phase*2.3+time)+.3*sin(phase*.46+n));
    c.lineTo(w*u,yy);
   }
   c.strokeStyle=n%3?'#99ecff36':'#73e5e782';c.lineWidth=1+v*1.2;c.stroke();
   c.lineTo(w,y+amp*4);c.lineTo(0,y+amp*4);c.fillStyle='rgba(3,25,48,'+(.03+v*.08)+')';c.fill();
  }
  for(const [a,b,k,r] of spray){
   const xx=cx+(b-.5)*1.7*L+.016*L*sin(time+a*TAU);
   const yy=water+(h-water)*k*k;
   c.globalAlpha=(1-k)*(.5+.5*sin(time*1.8+r*30));
   c.fillStyle='#b6fff4';c.fillRect(xx,yy,a*L*.032,1+r);
  }
  c.globalAlpha=1;
 }
 function render(){
  c.drawImage(sky,0,0,w,h);
  const phase=t*.93;
  let altitude=.39+.018*sin(phase),pitch=.36+.044*cos(phase),drift=0,beat=sin(phase*1.33),splash=.68;
  if(jump>=0){
   // Dive first, then follow a ballistic crest. The turn happens below water.
   const u=clamp(jump/4.8);
   if(u<.38){
    const f=u/.38;
    altitude-=1.13*f*f;pitch-=1.68*f;
    drift=-.15*f;splash*=1-f;
   }else{
    const f=(u-.38)/.62;
    altitude+=(-1.13+2.65*f-1.52*f*f)*(1-f*f);
    pitch+=.79*(1-f)**1.6;drift=.18*(1-f);
    splash*=f;
   }
   beat+=sin(u*TAU*3)*sin(u*PI);
  }
  const x=cx+L*(drift+.018*px),y=water-L*(altitude+.018*py);
  c.save();c.beginPath();c.rect(0,0,w,water+L*.01);c.clip();
  // Separate waves for water entry and exit. Each expands from a fixed impact.
  const wake=cx+L*.44;
  const impact=cx-L*.30;
  const plume=jump<0?0:1.78*exp(-((jump-1.1)**2)*5);
  const lift=jump<0?0:1.84*exp(-((jump-2.94)**2)*4);
  const emergence=cx+.15*L;
  if(plume>.025)foam(impact,water,plume,t);
  if(lift>.025)foam(emergence,water,lift,t+.6);
  // Water sheets separate into droplets trailing off the moving flukes.
  for(const [a,b,k,r] of spray){
   const age=(a+t*.58)%1, u=.22+b*.35;
   const v=.08-.3*(u-.22)+.04*sin(phase-.6);
   const start=y+L*(u*sin(pitch)+v*cos(pitch));
   const X=x+L*(u*cos(pitch)-v*sin(pitch)+age*.082+(k-.5)*.036);
   const Y=mix(start,water,age*age);
   if(start>=water)continue;
   const length=(.004+r*r*.059)*L*age;
   line(c,[[X,Y],[X+length*.25,Y+length]],'rgba(189,255,252,'+(.45*(1-age)*r)+')',.6+k);
  }
  if(splash>.03)foam(wake,water,splash,t);
  whale(x,y,pitch+.033*px,.19+.07*sin(phase)+.09*py,-.18+.092*sin(phase-.6)+.075*sin(phase*2)*sin(PI*max(0,jump)/4.8),beat,c,L);
  c.restore();
  ocean(t);
  if(plume>.025)foam(impact,water+L*.018,plume*.81,t+.1);
  if(lift>.025)foam(emergence,water+L*.016,lift*.84,t+.4);
  if(splash>.03)foam(wake,water+L*.015,splash*.79,t+.3);
  for(const [center,age] of [[wake,0],[impact,jump-.78],[emergence,jump-2.52]]){
   if(age<0||age>1.9)continue;
   c.globalAlpha=center===wake?splash:1-age/1.9;
   for(let j=0;j<4;j++){
    c.beginPath();c.ellipse(center,water+L*.027,L*(.085+j*.052+.019*sin(t-j)+age*.14),L*(.012+j*.009+age*.02),0,.17,2.9);
    c.strokeStyle='#97fcf492';c.lineWidth=1.5;c.stroke();
   }
   c.globalAlpha=1;
  }
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  if(!w||!h)return;
  mobile=matchMedia('(max-width:900px)').matches;
  d=min(devicePixelRatio,1.75,sqrt(2400000/(w*h)));
  canvas.width=sky.width=Math.round(w*d);canvas.height=sky.height=Math.round(h*d);
  c.setTransform(d,0,0,d,0,0);s.setTransform(d,0,0,d,0,0);
  L=mobile?min(.735*w,450):min(w*.406,h*.79);
  cx=mobile?w*.428:w*.698;water=mobile?h-max(85,L*.22):h*.795;
  backdrop();render();
 }
 function tick(now){
  frame=0;
  if(!visible||document.hidden||!motion)return;
  const dt=now-last;
  if(dt>=1000/(root.dataset.fx==='3'?32:24)-1){
   last=now;const seconds=min(.07,dt/1000);t+=seconds;
   px+=(tx-px)*.085;py+=(ty-py)*.085;
   if(jump>=0){jump+=seconds;if(jump>4.8){jump=-1;root.classList.remove("breaching")}}

   if(jump>=0||!root.classList.contains("has-photo"))render();
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);
  motion=root.dataset.fx!=='1';play.hidden=!motion;
  if(!motion){jump=-1;px=py=0;t=0;root.classList.remove("breaching");render()}
  if(motion&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function leap(){
  if(!motion)return;
  if(jump<0){
   jump=0;root.classList.add('breaching');
  }

 }
 play.onclick=leap;
 const hero=canvas.parentElement;
 hero.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const rect=canvas.getBoundingClientRect();
  tx=clamp((e.clientX-rect.left-cx)/L*2,-1,1);
  ty=clamp((e.clientY-rect.top-water)/L*2+.7,-1,1);
 });
 hero.addEventListener('pointerleave',()=>{tx=ty=0});
 hero.addEventListener('click',e=>{
  if(e.target.closest('button,a,.statement'))return;
  const box=canvas.getBoundingClientRect();
  if(abs(e.clientX-box.left-cx)<L*.55&&abs(e.clientY-box.top-water+L*.38)<L*.4)leap();
 });
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-fx']});
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(canvas);
 document.addEventListener('visibilitychange',sync);
 resize();sync();
});
})();
