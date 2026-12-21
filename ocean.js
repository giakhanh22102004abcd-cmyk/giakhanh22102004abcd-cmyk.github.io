/* The garden is opt-in. Keep its photos and pollinators off the ocean's critical path. */
(()=>{
'use strict';
const root=document.documentElement, params=new URLSearchParams(location.search);
const garden=params.get('scene')==='garden',change=document.querySelector('#change-scene');
const canvas=document.querySelector('#ocean'),play=document.querySelector('#breach');
if(garden){
 for(const t of document.querySelectorAll('.garden-only'))t.replaceWith(t.content);
 const valley=document.createElement('script');
 valley.src=document.querySelector('#valley-script').content.querySelector('script').src;
 document.head.append(valley);
 canvas.remove();
}else root.classList.add('tide');
document.addEventListener('DOMContentLoaded',()=>{
 const en=root.lang==='en';
 change.textContent=garden?(en?'Ocean':'Đại dương'):(en?'Orchard':'Khu vườn');
 const url=new URL(location.href);
 if(garden)url.searchParams.delete('scene');else url.searchParams.set('scene','garden');
 url.hash='trang-chu';change.href=url;change.hidden=false;
 if(garden)return;
 play.querySelector('span').textContent=en?'Whale jump':'Cá voi vượt sóng';
 const c=canvas.getContext('2d');
 if(!c)return;
 const {sin,cos,PI,abs,max,min,pow,sqrt,exp}=Math,TAU=PI*2;
 const clamp=(n,a=0,b=1)=>min(b,max(a,n)),mix=(a,b,t)=>a+(b-a)*t;
 const sky=document.createElement('canvas'),s=sky.getContext('2d');
 let w,h,d,L,cx,water,mobile,t=0,seed=95,visible=false,frame=0,last=0,px=0,py=0,tx=0,ty=0;
 let motion=false,jump=-1,auto=14;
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
 // Ring sections of a humpback from rostrum through tail stock.
 const profile=[[0,.004],[.012,.029],[.04,.052],[.09,.073],[.17,.094],[.27,.11],[.38,.116],[.48,.104],[.6,.082],[.72,.058],[.84,.033],[.94,.018],[1,.014]];
 function radius(u){
  const i=profile.findIndex(p=>p[0]>=u);
  if(i<=0)return profile[0][1];
  const [a,x]=profile[i-1],[b,y]=profile[i];
  return mix(x,y,(u-a)/(b-a));
 }
 const ring=[0,.012,.028,.052,.085,.127,.175,.23,.29,.35,.42,.49,.56,.63,.7,.77,.83,.88,.93,.965,1];
 const marks=Array.from({length:150},()=>[rand()*.82+.02,rand()*1.28-1.47,.0005+rand()**3*.0022]);
 function whale(x,y,pitch,roll,bend,beat){
  const bank=sin(roll),level=cos(roll);
  const spine=u=>.45*(u-.31)**2-.065+bend*pow(u,3);
  function point(u,v,z){
   return [(u-.42)*L,(spine(u)+v*level+z*bank)*L,(z*level-v*bank)*L];
  }
  function surface(u,a){
   const r=radius(u);return point(u,r*sin(a),r*cos(a)*.9);
  }
  c.save();c.translate(x,y);c.rotate(pitch);c.lineJoin='round';
  function facet(a,b,e,col){
   c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.closePath();
   c.fillStyle=c.strokeStyle=col;c.lineWidth=.68;c.fill();c.stroke();
  }
  // Paired flukes and long pectoral fins articulate independently of the spine.
  function fin(side,tail){
   const near=side===1;
   const path=tail?
    [[.91,0,0],[.95,-.013,.07],[1.014,-.04,.133],[1.082,-.07,.187],[1.075,-.04,.116],[1.052,-.01,.056],[1.016,0,0]]:
    [[.296,.014,.078],[.326,.078,.122],[.417,.142,.162],[.531,.179,.222],[.642,.182,.244],[.601,.155,.213],[.48,.104,.162],[.407,.048,.117],[.37,.018,.083]];
   const mesh=path.map(([u,v,z])=>tail?point(u,v+z*(beat*.19+side*.86),side*z):point(u,v+z*(beat*.23+(near?0:-.34)),side*z));
   const pivot=tail?point(1.012,-.02+.07*(beat*.19+side*.86),.07*side):point(.421,.093+beat*.04,.144*side);
   for(let i=0;i<mesh.length;i++)facet(pivot,mesh[i],mesh[(i+1)%mesh.length],(near?['#173b60','#235885','#337c9e','#5ac7cf','#174067','#0e2648','#122e52','#215776','#193252']:['#0d2543','#16375c','#20526f','#42859d'])[i%(near?9:4)]);
   line(c,mesh.slice(0,5),near?'#acefe9':'#509bb4',.0027*L);
  }
  fin(-1,false);fin(-1,true);fin(1,true);
  facet(point(.535,-.077,0),point(.656,-.115,0),point(.64,-.055,0),'#163657');
  const angles=[-1.57,-1.31,-1.04,-.8,-.56,-.32,-.08,.13,.32,.52,.76,1,1.26,1.57];
  const grid=ring.map(u=>angles.map(a=>surface(u,a-roll)));
  // Shade the visible hemisphere by its normal, with a pale pleated throat.
  for(let i=0;i<ring.length-1;i++){
   const u=ring[i];
   for(let j=0;j<angles.length-1;j++){
    const a=angles[j]-roll,shine=exp(-((a+1.28)**2)*3.4),light=exp(-((u-.37)**2)*12);
    const pale=a>.035+u*.48&&u<.71;
    const paint=q=>{
     const f=sin(i*31+j*19+q*3.2)*3;
     if(pale)return 'hsl(188 41% '+(30+light*19+sin(a)*28+f)+'%)';
     return 'hsl('+(215-shine*28)+' '+(56+shine*8)+'% '+(13+shine*39+light*6+f)+'%)';
    };
    const a0=grid[i][j],a1=grid[i][j+1],b0=grid[i+1][j],b1=grid[i+1][j+1];
    facet(a0,b0,b1,paint(0));facet(a0,b1,a1,paint(1));
   }
  }
  line(c,grid.map(row=>row[0]),'#bafff6',.003*L);
  for(let n=0;n<10;n++){
   const path=[];
   for(let k=0;k<=33;k++){
    const u=.006+k*.018;
    path.push(surface(u,.29+n*.115+u*.48+.14*sin(u*5)));
   }
   line(c,path,'#173d5a9c',.0017*L);
  }
  line(c,ring.filter(u=>u<=.29).map(u=>surface(u,.07+.21*sin(11*u))),'#031328',.0045*L);
  for(const [u,a,r] of marks){
   const [x1,y1]=surface(u,a);disk(c,x1,y1,r*L,'#affff1a6');
  }
  const [ex,ey]=surface(.25,-.026);
  disk(c,ex,ey,L*.009,'#031020');disk(c,ex-.001*L,ey-.002*L,L*.0035,'#dffffa');
  fin(1,false);
  c.restore();
 }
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
  let altitude=.378+.018*sin(phase),pitch=.49+.044*cos(phase),drift=0,beat=sin(phase*1.33),splash=.68;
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
   const v=.45*(u+.11)**2-.065+(-.18+.059*sin(phase-.6))*(u+.42)**3;
   const start=y+L*(u*sin(pitch)+v*cos(pitch));
   const X=x+L*(u*cos(pitch)-v*sin(pitch)+age*.082+(k-.5)*.036);
   const Y=mix(start,water,age*age);
   if(start>=water)continue;
   const length=(.004+r*r*.059)*L*age;
   line(c,[[X,Y],[X+length*.25,Y+length]],'rgba(189,255,252,'+(.45*(1-age)*r)+')',.6+k);
  }
  if(splash>.03)foam(wake,water,splash,t);
  whale(x,y,pitch+.033*px,.19+.07*sin(phase)+.09*py,-.18+.059*sin(phase-.6),beat);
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
   if(jump>=0){jump+=seconds;if(jump>4.8){jump=-1;auto=t+17}}
   else if(t>auto)jump=0;
   render();
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);
  motion=root.dataset.fx!=='1';play.hidden=!motion;
  if(!motion){jump=-1;px=py=0;t=0;auto=14;render()}
  if(motion&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function leap(){
  if(!motion)return;
  if(jump<0)jump=0;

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
