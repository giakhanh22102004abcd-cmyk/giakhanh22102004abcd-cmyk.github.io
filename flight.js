/* Foragers fly in local scene coordinates. The microphone display is simulated. */
(()=>{
'use strict';
const {sin,cos,min,max,PI,abs,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t,clip=t=>max(0,min(1,t)),ease=t=>(t=clip(t),t*t*(3-2*t));
const bee=window.drawHoneybee;
function animateFlight(stage,field){
 const canvas=document.querySelector(stage),ctx=canvas?.getContext('2d');
 if(!ctx||!bee)return;
 const blossoms=field?[[.392,.31],[.431,.465],[.569,.35],[.585,.148],[.482,.22]]:[[.769,.435],[.768,.775],[.499,.807],[.311,.663]];
 const branch=document.querySelector('.flowers'),house=document.querySelector('.beehouse');
 const actions=document.querySelector('.hero-actions');
 let flowers,hive,w,h,zoom,small,limit,visible=false,level=1,time=0,ready=false;
 const dirty=[];
 const point=(rect,x,y)=>[rect.x+rect.w*x,rect.y+rect.h*y];
 function measure(){
  if(!visible)return;
  const base=canvas.getBoundingClientRect();
  w=base.width;h=base.height;
  if(w<1||h<1)return;
  zoom=min(devicePixelRatio||1,field?2:level===3?1.65:1.25,Math.sqrt((level===3?2100000:1050000)/(w*h)));
  const width=Math.round(w*zoom),height=Math.round(h*zoom);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  ctx.setTransform(zoom,0,0,zoom,0,0);
  const local=el=>{const r=el.getBoundingClientRect();return {x:r.left-base.left,y:r.top-base.top,w:r.width,h:r.height}};
  flowers=field?{x:0,y:0,w,h}:local(branch);
  hive=field?flowers:local(house);
  small=w<741;
  limit=field?0:actions.getBoundingClientRect().bottom-base.top;
  draw();
 }
 function signal(t,activity){
  const [cx,cy]=field?point(hive,.68555,.45313):point(hive,.276,.610);
  const [sx,sy]=field?point(hive,.71549,.4541):point(hive,.397,.607);
  const r=hive.w*(field?.011:.041);
  const pad=r*3.2+8;
  dirty.push([cx-pad,cy-pad,sx-cx+2*pad,2*pad]);
  ctx.save();
  ctx.strokeStyle='#80ffe9';ctx.lineWidth=1.25;
  for(let k=0;k<2;k++){
   const q=(t*.84+k*.5)%1;
   ctx.globalAlpha=(.17+.68*activity)*(1-q);
   ctx.beginPath();ctx.arc(cx,cy,r*(1+2.1*q),0,2*PI);ctx.stroke();
  }
  ctx.globalAlpha=1;ctx.translate(sx,sy);ctx.rotate(.028);
  const length=hive.w*(field?.018:.119),amp=hive.h*(field?.009:.024);
  ctx.lineWidth=field?.94:1.1;ctx.shadowBlur=4;ctx.shadowColor='#00ffbf';
  ctx.beginPath();
  for(let n=0;n<=48;n++){
   const u=n/48,s=n*.84-t*22;
   const a=(.15+.85*activity)*amp*sin(u*PI);
   const y=(.7*sin(s)+.27*sin(s*2.14)+.14*cos(s*.62))*a;
   ctx.lineTo((u-.5)*length,y);
  }
  ctx.stroke();ctx.restore();
 }
 function draw(){
  if(!w||!h||!flowers)return;
  for(const rect of dirty)ctx.clearRect(...rect);
  dirty.length=0;
  let activity=.12;
  const count=level===1?(field?4:3):field?(level===2?6:small&&w<380?7:10):small?(level===2?5:7):level===2?8:13;
  const baseLength=field?min(25,w*.038):min(46,max(small?20:27,w*.031));
  const t=time;
  for(let i=0;i<count;i++){
   const seed=i*5.398+1.09,depth=.5+.5*sin(i*19.332+.4);
   const cycle=t/((field?8.4:12.1)+3.5*depth+1.05*cos(seed))+.103+i*.61803399;
   const q=cycle%1;
   if(q>.944)continue;
   const back=field&&i%5===1;
   const loc=back?blossoms[i%2]:blossoms[(2*i+Math.floor(cycle)+Math.floor(i/3))%blossoms.length];
   const [fx,fy]=point(flowers,...loc);
   const [hx,hy]=back?point(hive,.53906,.49512):field?point(hive,.70313+sin(seed)*.0015,.40625):point(hive,.355+sin(seed)*.008,.476);
   const returning=q>=.55,travel=returning?clip((q-.55)/.378):clip((.365-q)/.365);
   const u=.32*travel+.68*ease(travel),arc=sin(PI*u);
   const waiting=ease((q-.338)/.055)*(1-ease((q-.516)/.045));
   const turn=ease((q-.53)/.057),pack=ease((q-.392)/.119);
   const scale=baseLength*(.66+.42*depth)*(back?.58:1);
   const size=scale*(1-.37*u-.26*arc)*(.63+.37*min(ease(q/.04),ease((.944-q)/.045)));
   const wander=(sin(t*3.63+seed)+.52*cos(t*5.73+seed*2))*arc;
   const x=mix(fx+scale*(.431+.068*sin(seed)),hx,u)+wander*scale*.26;
   const y0=fy-scale*(.195+.07*cos(seed)+.036*sin(t*8+seed));
   let y=mix(y0,hy,u);
   if(field){
    y+=arc*h*((returning?.05:-.076)+.116*sin(seed*2)-.032*sin(u*PI*3+seed));
   }else{
    // Cross the valley below the interactive text. Only climb near a branch or the hive.
    const lane=max(limit+baseLength*.96+13,h*((small?.75:.758)+.055*Number(returning)+.037*sin(seed)));
    const edge=small?.215:.24;
    const blend=ease(u/edge)*ease((1-u)/edge);
    y=mix(y,lane,blend);
    y+=arc*h*(.018*cos(seed+7*u)+.014*sin(seed*2+15*u));
   }
   y+=wander*size*.21;
   const bearing=PI*turn+.15*sin(t*2.55+seed)+.2*sin(seed+u*5)*arc;
   const pitch=mix(.045*sin(t*5+seed)+.10*cos(u*9+seed),-.27+.08*cos(t*7),waiting);
   const al=min(ease(q/.024),ease((.934-q)/.024));
   ctx.globalAlpha=al*(1-.13*arc);
   dirty.push([x-size-3,y-size-3,2*size+6,2*size+6]);
   bee(ctx,x,y,size,bearing,pitch,t,waiting,pack,i);
   ctx.globalAlpha=1;
   if(!back)activity=max(activity,exp(-(((q-.887)/.06)**2)),.6*exp(-(((q-.046)/.056)**2)));
  }
  signal(t,activity);
  if(!field){
   // A nearer bee scouts above the entrance. The long axis banks at the turns.
   const a=.68*t+.53,baseY=small?.212:.313;
   const x=w*((small?.831:.846)+.038*cos(a)+.017*sin(2.25*a));
   const y=h*(baseY+.036*sin(.78*a)+.013*sin(2.4*a)+.004*cos(8.1*a));
   const len=min(108,w*(small?.091:.062))*(1+.073*cos(.74*a));
   const yaw=.19+.31*sin(a+.8)+.14*cos(t*1.5);
   dirty.push([x-len-3,y-len-3,2*len+6,2*len+6]);
   bee(ctx,x,y,len,yaw,-.066+.065*cos(t*2),t,0,0,24);
  }
 }
 window.portfolioFX.watch(canvas,(active,quality)=>{
  visible=active;
  level=quality;
  if(!visible){
   dirty.length=0;
   if(canvas.width>1)canvas.width=canvas.height=1;
   return;
  }
  const atlas=bee.load();
  if(!ready){
   ready=true;
   if(!atlas.complete)atlas.addEventListener('load',measure,{once:true});
  }
  measure();
 },dt=>{
  time+=dt;draw();
  return level===3?60:30;
 });
 const sizes=new ResizeObserver(measure);
 sizes.observe(canvas);
 if(!field)[branch,house,actions].forEach(el=>sizes.observe(el));
}
animateFlight('#foragers',false);
animateFlight('#fieldFlight',true);
})();
