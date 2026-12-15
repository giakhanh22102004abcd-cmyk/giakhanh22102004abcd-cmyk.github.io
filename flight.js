/* Locations on the two photographs are normalized to the original images.
   The display mounted on the hive illustrates activity, not live readings. */
(()=>{
'use strict';
const {sin,cos,min,max,PI,abs}=Math;
const mix=(a,b,t)=>a+(b-a)*t,clip=t=>max(0,min(1,t)),ease=t=>(t=clip(t),t*t*(3-2*t));
const bee=window.drawHoneybee;
// Pollen-bearing tips on the large and lower blossoms of the 820 × 547 branch.
const anthers=[[647,300],[430,472],[586,391],[363,472]];
// Register the moving bees to the 1536 × 1024 dusk orchard.
const blossoms=[[576,350],[548,345],[866,378],[893,167],[734,237]].map(([x,y])=>[x/1536,y/1024]);
const fieldDoors=[[1079/1536,417/1024,10/1536],[778/1536,564/1024,4/1536],[1290/1536,578/1024,3/1536]];
function animateFlight(stage,field){
 const canvas=document.querySelector(stage),ctx=canvas?.getContext('2d');
 if(!ctx||!bee)return;
 const house=document.querySelector('.beehouse'),actions=document.querySelector('.hero-actions');
 const flowers=field?null:document.querySelector('.flowers'),probe={};
 let branch;
 // Follow the slow CSS sway. The transformed box centre also gives the
 // transformed centre of the photograph, regardless of its pivot.
 function locateFlowers(base){
  const r=flowers.getBoundingClientRect();
  const transform=level===3 && typeof DOMMatrixReadOnly==='function'
    ? getComputedStyle(flowers).transform : 'none';
  branch={x:r.left-base.left+r.width/2,y:r.top-base.top+r.height/2,
   w:flowers.offsetWidth||r.width,h:flowers.offsetHeight||r.height,
   matrix:transform==='none'?null:new DOMMatrixReadOnly(transform),next:time+.20};
 }
 let hive,w,h,small,limit,right,visible=false,level=1,time=0,ready=false;
 const insects=Array.from({length:field?3:2},(_,i)=>({
  i,seed:i*5.398+1.09,home:field?fieldDoors[i]:[.355,.476,.031],size:0
 }));
 const dirty=[];
 function touch(x,y,width,height){
  dirty.push(Math.floor(x),Math.floor(y),Math.ceil(width)+2,Math.ceil(height)+2);
 }
 function measure(){
  if(!visible)return;
  const base=canvas.getBoundingClientRect();
  w=base.width;h=base.height;
  if(w<1||h<1)return;
  const zoom=min(devicePixelRatio||1,field?2:1.45,Math.sqrt((level===3?1750000:960000)/(w*h)));
  const width=Math.round(w*zoom),height=Math.round(h*zoom);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  ctx.setTransform(zoom,0,0,zoom,0,0);
  small=w<741;
  if(field)hive={x:0,y:0,w,h};
  else{
   const box=house.getBoundingClientRect(),buttons=actions.getBoundingClientRect();
   hive={x:box.left-base.left,y:box.top-base.top,w:box.width,h:box.height};
   if(flowers)locateFlowers(base);
   limit=buttons.bottom-base.top;
   right=buttons.right-base.left;
  }
  for(const b of insects){
   b.hx=hive.x+hive.w*b.home[0];b.hy=hive.y+hive.h*b.home[1];b.radius=b.home[2]*hive.w;
  }
  draw();
 }
 // The single returning bee only rises above the buttons once clear of them.
 function homeward(b,t){
  const cycle=t/(small?12.8:16.8)+.385;
  const lap=Math.floor(cycle),phase=cycle-lap;
  const seed=b.seed+lap*2.39;
  const p=phase/(small?.79:.64+.04*sin(seed));
  if(p>=1)return;
  const u=ease(p/.966);
  const from=w*((small?.385:.433)+.096*sin(seed*1.7));
  const air=sin(PI*u);
  const span=small?min(15,max(11,hive.w*.12)):min(23,max(16,hive.w*.088));
  const size=mix(span*.29,span,ease((u-.1)/.87));
  const x=mix(from,b.hx,u)+air*(size*.29*sin(2.9*t+seed)+w*.007*sin(11*u+seed));
  const height=h*((small?.793:.802)+.023*cos(seed));
  const drift=air*(h*.016*sin(seed+8*u)+size*.25*sin(2.53*t+seed));
  const lane=max(limit+32,min(height+drift,small?h:h-.07*w-16));
  const climb=ease((x-right-18)/max(1,b.hx-right-18));
  const rise=small?ease((u-.42)/.58):climb;
  const door=ease((p-.872)/.123),inside=ease((p-.943)/.057);
  b.x=x;b.y=mix(lane,b.hy,rise);b.size=size*(1-.64*inside);
  b.yaw=PI+.15*air*sin(seed+7*u)+door*PI*.5;
  b.pitch=.035*sin(t*2.3+seed)+.17*sin(rise*PI)*Math.sign(height-b.hy);
  b.contact=0;b.fold=door*.96;b.inside=inside;b.pollen=.72;
  b.opacity=ease(p/.16)*(.37+.55*ease(u))*(1-inside**3);
  b.activity=ease((p-.805)/.13)*(1-inside);
 }
 // A second, local bee spends most of its time feeding. Its mouth, rather
 // than its centre, is anchored to the stamens using the renderer's rig.
 function forage(b,t){
  if(!branch?.w||!flowers.complete||!flowers.naturalWidth)return;
  if(level===3 && t>=branch.next)locateFlowers(canvas.getBoundingClientRect());
  const cycle=t/7.6,step=Math.floor(cycle),phase=cycle-step;
  const a=anthers[step%anthers.length],z=anthers[(step+1)%anthers.length];
  const u=ease((phase-.67)/.33),arc=sin(PI*u);
  const landed=1-ease((phase-.64)/.068)+ease((phase-.946)/.054);
  const turn=z[0]>a[0]?ease(u/.27)*(1-ease((u-.69)/.31)):0;
  const scale=small?max(12,min(16,branch.w*.087)):max(16,min(23,branch.w*.073));
  b.size=scale*(1-.12*arc);
  b.yaw=.14+.12*sin(t*1.53)+(PI-.28)*turn;
  b.pitch=mix(.07*sin(t*2.4),-.31+.053*cos(4.7*t),landed);
  b.fold=b.contact=landed;b.inside=0;b.pollen=.52+.15*sin(t*.61);
  b.opacity=1-.085*arc;
  bee.contact(probe,b.size,b.yaw,b.pitch,t,landed,b.pollen,b.i);
  const dx=branch.w*(mix(a[0],z[0],u)/820-.5);
  const dy=branch.h*(mix(a[1],z[1],u)/547-.5),m=branch.matrix;
  const x=branch.x+(m?m.a*dx+m.c*dy:dx);
  const y=branch.y+(m?m.b*dx+m.d*dy:dy);
  b.x=x-probe.tipX+scale*(.05*sin(2*t)+arc*(.58+.16*cos(3*t)));
  b.y=y-probe.tipY+scale*(.03*sin(3*t)-arc*(1.25+.18*sin(4*t)));
 }
 // The separate interactive orchard still demonstrates pollination.
 function pollinate(b,t){
  const {seed,i,hx,hy}=b;
  const cycle=t/(13+i*1.43)+.38+i/3,lap=Math.floor(cycle),q=cycle-lap;
  if(q>.954)return;
  const flower=blossoms[(2*i+lap)%(i===1?2:blossoms.length)];
  const scale=min(24,w*.036)*(i===0?1:.51);
  const returning=q>.554;
  const u=ease(returning?(q-.554)/.378:(.378-q)/.355);
  const arc=sin(PI*u),land=ease((q-.314)/.056)*(1-ease((q-.491)/.04));
  const turn=ease((q-.505)/.074);
  const door=returning?ease((q-.888)/.064):1-ease(q/.061);
  const inside=returning?ease((q-.923)/.031):1-ease(q/.031);
  const drift=sin(t*3.32+seed)+.44*cos(t*5.31+seed*2);
  const stride=land*sin(27*q+seed);
  b.x=mix(flower[0]*w+scale*(.42+.06*stride),hx,u)+arc*scale*(drift*.31+.53*sin(8*u+seed));
  b.y=mix(flower[1]*h-scale*(.22+.04*stride),hy,u)+arc*(scale*.27*drift+
   h*((returning?.039:-.073)+.088*sin(seed*2)-.031*sin(u*PI*3+seed)));
  b.size=scale*(1-.27*u-.12*arc)*(1-.62*inside);
  b.yaw=PI*(turn+door*.49)+arc*.23*sin(6.7*u+seed)*(1-door);
  b.pitch=mix(.05*sin(t*4+seed)+.16*cos(u*7+seed)*arc,-.29+.087*cos(t*7+seed),land);
  b.contact=land;b.pollen=ease((q-.386)/.112);b.fold=max(land,door*.95);
  b.inside=inside;b.opacity=(1-.13*arc)*(i===0?1:.79)*(1-inside**3);
  if(!i)b.activity=1-ease(min(q,abs(q-.932))/.11);
 }
 function signal(t,activity){
  const cx=hive.x+hive.w*(field?1049/1536:.276),cy=hive.y+hive.h*(field?466/1024:.610);
  const sx=hive.x+hive.w*(field?1096/1536:.397),sy=hive.y+hive.h*(field?467/1024:.607);
  const r=hive.w*(field?.011:.041),pad=r*2.3+6;
  touch(cx-pad,cy-pad,sx-cx+2*pad,2*pad);
  ctx.save();ctx.strokeStyle='#80ffe9';ctx.lineWidth=.9;
  if(activity>.08){
   const q=(t*1.17)%1;
   ctx.globalAlpha=.2*activity*sin(PI*q);
   ctx.beginPath();ctx.arc(cx,cy,r*(1+1.24*q),0,2*PI);ctx.stroke();
  }
  ctx.globalAlpha=field?1:.68;ctx.translate(sx,sy);ctx.rotate(.028);
  const length=hive.w*(field?.018:.119),amp=hive.h*(field?.009:.024);
  ctx.lineWidth=field?.92:1.1;
  ctx.beginPath();
  const n=max(10,min(35,Math.ceil(length*1.1)));
  for(let k=0;k<=n;k++){
   const u=k/n,s=u*22-t*10;
   const y=(.68*sin(s)+.24*sin(s*1.94)+.15*cos(s*.61))*(.21+.79*activity)*amp*sin(u*PI);
   ctx.lineTo((u-.5)*length,y);
  }
  ctx.stroke();ctx.restore();
 }
 function paint(b,t){
  const {x,y,size,contact,inside}=b;
  if(size<.8||b.opacity<.012)return;
  const pad=size+3;
  touch(x-pad,y-pad,pad*2,pad*2);
  if(contact>.1){
   ctx.fillStyle='#321907';ctx.globalAlpha=.26*contact;
   ctx.beginPath();ctx.ellipse(x-size*.1,y+size*.32,size*.42,size*.095,-.17,0,2*PI);ctx.fill();
  }
  if(inside>.01){
   ctx.save();ctx.beginPath();
   ctx.arc(b.hx,b.hy,b.radius+size*(1-ease(inside*1.8)),0,PI*2);ctx.clip();
  }
  ctx.globalAlpha=b.opacity;
  bee(ctx,x,y,size,b.yaw,b.pitch,t,b.fold,b.pollen,b.i,field?0:b.contact);
  if(inside>.01)ctx.restore();
  ctx.globalAlpha=1;
 }
 function draw(){
  if(!w||!h||!hive)return;
  for(let n=0;n<dirty.length;n+=4)ctx.clearRect(dirty[n],dirty[n+1],dirty[n+2],dirty[n+3]);
  dirty.length=0;
  if(level===1)return;
  const count=field?(small||level===2?2:3):2;
  let activity=0;
  for(let i=0;i<count;i++){
   const b=insects[i];b.size=b.activity=0;
   if(field)pollinate(b,time);
   else if(i===1)forage(b,time);
   else homeward(b,time);
   activity=max(activity,b.activity);
  }
  signal(time,activity);
  if(!field&&count===2&&insects[0].size<insects[1].size){
   paint(insects[0],time);paint(insects[1],time);
  }else for(let i=count-1;i>=0;i--)paint(insects[i],time);
 }
 window.portfolioFX.watch(canvas,(active,quality)=>{
  level=quality;visible=active&&quality>1;
  if(!visible){
   dirty.length=0;
   if(canvas.width>1)canvas.width=canvas.height=1;
   return;
  }
  if(!ready){
   const atlas=bee.load();ready=true;
   if(!atlas.complete)atlas.addEventListener('load',measure,{once:true});
  }
  measure();
 },dt=>{
  time+=min(dt,.06);draw();
  return level===3?40:30;
 });
 const sizes=new ResizeObserver(measure);
 sizes.observe(canvas);
 if(!field){
  sizes.observe(house);sizes.observe(actions);
  if(flowers)sizes.observe(flowers);
  document.fonts?.ready.then(measure);
 }
}
animateFlight('#foragers',false);
animateFlight('#fieldFlight',true);
})();
