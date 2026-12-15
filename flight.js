/* Locations on the two photographs are normalized to the original images.
   The display mounted on the hive illustrates activity, not live readings. */
(()=>{
'use strict';
const {sin,cos,min,max,PI,abs}=Math;
const mix=(a,b,t)=>a+(b-a)*t,clip=t=>max(0,min(1,t)),ease=t=>(t=clip(t),t*t*(3-2*t));
const bee=window.drawHoneybee;
// Register the moving bees to the 1536 × 1024 dusk orchard.
const blossoms=[[576,350],[548,345],[866,378],[893,167],[734,237]].map(([x,y])=>[x/1536,y/1024]);
const fieldDoors=[[1079/1536,417/1024,10/1536],[778/1536,564/1024,4/1536],[1290/1536,578/1024,3/1536]];
function animateFlight(stage,field){
 const canvas=document.querySelector(stage),ctx=canvas?.getContext('2d');
 if(!ctx||!bee)return;
 const desk=document.querySelector('.workbench img'),house=document.querySelector('.beehouse'),actions=document.querySelector('.hero-actions');
 const flowers=field?null:document.querySelector('.flowers'),probe={};
 let branch;
 // Follow the slow CSS sway. The transformed box centre also gives the
 // transformed centre of the photograph, regardless of its pivot.
 function locateFlowers(base){
  const r=flowers.getBoundingClientRect();
  const transform=typeof DOMMatrixReadOnly==='function'
    ? getComputedStyle(flowers).transform : 'none';
  branch={x:r.left-base.left+r.width/2,y:r.top-base.top+r.height/2,
   w:flowers.offsetWidth||r.width,h:flowers.offsetHeight||r.height,
   matrix:transform==='none'?null:new DOMMatrixReadOnly(transform),next:time+.20};
  stamens?.layout(branch,w,h,level);
 }
 let hive,w,h,small,limit,right,visible=false,level=1,time=0,ready=false;
 const insects=Array.from({length:field?3:4},(_,i)=>({
  i,seed:i*5.398+1.09,home:field?fieldDoors[i]:[.355,.476,.031],size:0
 }));
 const dirty=[];
 const stamens=field?null:window.createBlossoms?.(canvas,ctx,flowers,touch);
 function touch(x,y,width,height){
  dirty.push(Math.floor(x),Math.floor(y),Math.ceil(width)+2,Math.ceil(height)+2);
 }
 function measure(){
  if(!visible)return;
  if(!field)canvas.style.setProperty('--sky-height',document.querySelector('.hero').offsetHeight+'px');
  const base=canvas.getBoundingClientRect();
  w=base.width;h=base.height;
  if(w<1||h<1)return;
  const zoom=min(devicePixelRatio||1,field?2:1.45,Math.sqrt((level===3?1750000:960000)/(w*h)));
  const width=Math.round(w*zoom),height=Math.round(h*zoom);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  ctx.setTransform(zoom,0,0,zoom,0,0);
  small=matchMedia('(max-width:740px)').matches;
  if(field)hive={x:0,y:0,w,h};
  else{
   const box=(small?house:desk).getBoundingClientRect(),buttons=actions.getBoundingClientRect();
   hive={x:box.left-base.left,y:box.top-base.top,w:box.width,h:box.height};
   if(flowers)locateFlowers(base);
   limit=buttons.bottom-base.top;
   right=buttons.right-base.left;
  }
  for(const b of insects){
   if(!field)b.home=small?[.355,.476,.031]:[1756/2172,325/724,26/2172];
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
  const span=small?min(15,max(11,hive.w*.12)):min(27,max(17,hive.w*.018));
  const size=mix(span*.29,span,ease((u-.1)/.87));
  const x=mix(from,b.hx,u)+air*(size*.29*sin(2.9*t+seed)+w*.007*sin(11*u+seed));
  const height=small?h*(.793+.023*cos(seed)):limit+max(24,(hive.y+hive.h*.24-limit)*.43);
  const drift=air*(h*.016*sin(seed+8*u)+size*.25*sin(2.53*t+seed));
  const lane=max(limit+23,min(height+drift,small?h:hive.y+hive.h*.211));
  const climb=ease((x-right-18)/max(1,b.hx-right-18));
  const rise=small?ease((u-.42)/.58):ease((climb-.32)/.68);
  const door=ease((p-.872)/.123),inside=ease((p-.943)/.057);
  b.x=x;b.y=mix(lane,b.hy,rise);b.size=size*(1-.64*inside);
  b.yaw=PI+.15*air*sin(seed+7*u)+door*PI*.5;
  b.pitch=.035*sin(t*2.3+seed)+.17*sin(rise*PI)*Math.sign(height-b.hy);
  b.contact=0;b.fold=door*.96;b.inside=inside;b.pollen=.72;
  b.opacity=ease(p/.16)*(.37+.55*ease(u))*(1-inside**3);
  b.activity=ease((p-.805)/.13)*(1-inside);
 }
 // Three separate flowers. Anchor the mouth to each stamen, not the body centre.
 // Motion is entirely local to a bee, so all three can take off independently.
 const perches=[
  {u:677,v:286,angle:.21,span:1.00,seconds:5.1,reach:.97,lift:1.01},
  {u:388,v:484,angle:.05,span:.93,seconds:5.8,reach:.79,lift:.60},
  {u:215,v:321,angle:.27,span:.88,seconds:4.7,reach:.56,lift:1.25}
 ];
 if(!field){
  for(const b of insects.slice(1)){
   b.perch=perches[b.i-1];
   const button=document.createElement('button');
   button.className='bee-perch';
   button.hidden=true;
   button.type='button';
   button.setAttribute('aria-label','Cho ong '+b.i+' bay khỏi hoa');
   button.title='Chạm để ong bay';
   button.addEventListener('click',()=>{
    if(!visible||b.takeoff!=null)return;
    b.takeoff=time;b.arrived=false;
    stamens?.release(b.i-1,b.anchorX,b.anchorY,true);
    button.setAttribute('aria-disabled','true');
   });
   b.button=button;
   canvas.parentElement.append(button);
  }
 }
 function rest(b){
  b.takeoff=null;
  b.button.removeAttribute('aria-disabled');
 }
 function forage(b,t){
  if(!branch?.w||!flowers.complete||!flowers.naturalWidth)return;
  if(t>=branch.next)locateFlowers(canvas.getBoundingClientRect());
  const {u,v,angle,span,seconds,reach,lift}=b.perch;
  const scale=span*(small?max(18,min(23,branch.w*.122)):max(22,min(35,branch.w*.091)));
  const dx=branch.w*(u/820-.5),dy=branch.h*(v/547-.5),m=branch.matrix;
  const x=branch.x+(m?m.a*dx+m.c*dy:dx);
  const y=branch.y+(m?m.b*dx+m.d*dy:dy);
  b.anchorX=x;b.anchorY=y;
  const age=b.takeoff==null?0:t-b.takeoff;
  if(b.takeoff!=null&&age>=seconds*.981&&!b.arrived){
   b.arrived=true;
   stamens?.release(b.i-1,x,y);
  }
  if(age>=seconds)rest(b);
  const f=b.takeoff==null?0:clip(age/seconds);
  const air=ease(f/.047)*(1-ease((f-.933)/.067));
  const flutter=.07*sin(3.3*t+b.seed)**8;
  const feeding=1-air;
  const yaw=angle+.097*sin(t*1.53+b.seed);
  const pitch=-.29+.044*cos(4.7*t+b.seed);
  b.pollen=.51+.15*sin(t*.61+b.seed);
  bee.contact(probe,scale,yaw,pitch,t,1,b.pollen,b.i);
  const startX=x-probe.tipX+scale*.048*sin(2*t+b.seed);
  const startY=y-probe.tipY+scale*.026*sin(3*t+b.seed);
  // The hidden hit area follows the stem, never the part of the page crossed
  // during flight. A flying bee cannot block navigation or another insect.
  const tapX=max(22,min(w-22,Math.round(startX))),tapY=Math.round(startY);
  if(b.tapX!==tapX||b.tapY!==tapY){
   b.button.style.transform='translate3d('+tapX+'px,'+tapY+'px,0)';
   b.tapX=tapX;b.tapY=tapY;
  }
  if(b.button.hidden&&bee.load().naturalWidth)b.button.hidden=false;
  b.size=scale;
  b.x=startX;b.y=startY;
  b.yaw=yaw;b.pitch=pitch;
  b.fold=b.contact=feeding-flutter*feeding;b.inside=0;b.opacity=1;
  if(!air)return;
  // A short, almost vertical take-off, a banking circuit and a slower landing.
  // Keep the desktop orbit to the left of the heading. On narrow screens,
  // the safe route runs below the two calls to action.
  const p=ease((f-.008)/.98),arc=sin(PI*p);
  const side=small?min(w*.61,startX+w*.37*reach):min(w*.282,startX+branch.w*.76*reach);
  const ceiling=small?limit+24:max(86,branch.y-branch.h*.98);
  const top=max(ceiling,startY-lift*min(157,branch.h*.79));
  const bank=sin(2*PI*p);
  const away=sin(PI*min(1,p*1.04))**1.32;
  const breeze=sin(10.4*f+b.seed)*.65+.35*cos(21*f+b.seed);
  const bounce=sin(PI*min(1,f/.19));
  b.x=mix(startX,side,away)+air*(scale*(.63*bank+.27*breeze)-min(12,startX*.18)*bounce);
  b.y=mix(startY,top,arc)-air*(scale*.95*bounce+bank*min(29,branch.h*.155)+scale*.22*sin(25*f+b.seed));
  if(small)b.y=max(limit+13,b.y);
  b.x=max(scale*.58,min(w-scale*.58,b.x));
  b.size=scale*(1-.47*arc+.13*bounce);
  b.yaw=mix(yaw,PI*(1-ease((p-.42)/.18))+.23*sin(4*PI*f+b.seed),air);
  b.pitch=mix(pitch,.27*cos(PI*p)+.11*breeze,air);
  b.opacity=1-.13*arc;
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
  const cx=hive.x+hive.w*(field?1049/1536:small?.276:1750/2172),cy=hive.y+hive.h*(field?466/1024:small?.610:397/724);
  const sx=hive.x+hive.w*(field?1096/1536:small?.397:1744/2172),sy=hive.y+hive.h*(field?467/1024:small?.607:448/724);
  const r=hive.w*(field?.011:small?.041:19/2172),pad=r*2.3+6;
  touch(min(cx,sx)-pad,min(cy,sy)-pad,abs(sx-cx)+2*pad,abs(sy-cy)+2*pad);
  ctx.save();ctx.strokeStyle='#80ffe9';ctx.lineWidth=.9;
  if(activity>.08){
   const q=(t*1.17)%1;
   ctx.globalAlpha=.2*activity*sin(PI*q);
   ctx.beginPath();ctx.arc(cx,cy,r*(1+1.24*q),0,2*PI);ctx.stroke();
  }
  ctx.globalAlpha=field?1:.68;ctx.translate(sx,sy);ctx.rotate(.028);
  const length=hive.w*(field?.018:small?.119:46/2172),amp=hive.h*(field?.009:small?.024:8/724);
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
  const count=field&&(small||level===2)?2:insects.length;
  let activity=0;
  for(let i=0;i<count;i++){
   const b=insects[i];b.size=b.activity=0;
   if(field)pollinate(b,time);
   else if(i>0)forage(b,time);
   else homeward(b,time);
   activity=max(activity,b.activity);
  }
  signal(time,activity);
  stamens?.draw(time);
  for(let i=count-1;i>=0;i--)paint(insects[i],time);
 }
 window.portfolioFX.watch(canvas,(active,quality)=>{
  level=quality;visible=active&&quality>1;
  if(!visible){
   stamens?.pause();
   if(!field)for(const b of insects.slice(1)){
    b.button.hidden=true;
    if(quality===1)rest(b);
   }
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
  sizes.observe(house);sizes.observe(actions);sizes.observe(desk);
  if(flowers)sizes.observe(flowers);
  document.fonts?.ready.then(measure);
 }
}
animateFlight('#foragers',false);
animateFlight('#fieldFlight',true);
})();
