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
 const mirrored=!field&&!!document.querySelector('.bio-work');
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
 let hive,w,h,small,limit,right,safeX,visible=false,level=1,time=0,ready=false;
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
   // Leave room for both wings and the moving 44 px hit area.
   safeX=small?w*.59:w*.27;
   if(!small)for(const el of document.querySelectorAll?.('.statement > *')||[]){
    safeX=min(safeX,(mirrored?base.right-el.getBoundingClientRect().right:el.getBoundingClientRect().left-base.left)-26);
   }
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
 // Each bee walks a different part of its flower between short flights.
 // Positions are anther coordinates on the original 820 × 547 photograph.
 const perches=[
  {u:677,v:286,angle:.19,span:1,seconds:5.1,reach:.97,lift:1.01,first:.36,walk:56},
  {u:388,v:484,angle:.05,span:.94,seconds:5.8,reach:.79,lift:.60,first:2.53,walk:43},
  {u:215,v:321,angle:.27,span:.90,seconds:4.7,reach:.56,lift:1.25,first:4.76,walk:38}
 ];
 function resetBee(b){
  b.route=null;b.lap=0;b.next=time+b.perch.first;b.lastTap=-1;b.returned=-10;
 }
 // Preserve the current body pose, including any midair displacement, when
 // a pointer or keyboard activation redirects a bee into a longer circuit.
 function launch(b,manual){
  const wide=manual||b.lap%3===1;
  const phase=b.seed+2.399*b.lap++;
  const duration=manual?b.perch.seconds:(wide?3.94:2.56)+.32*sin(phase);
  b.route={manual,wide,phase,duration,start:time,
   dx:(b.x-b.anchorX)/branch.w,dy:(b.y-b.anchorY)/branch.h,
   bearing:b.yaw,pitch:b.pitch,contact:b.contact,
   size:b.size/branch.w,pollen:b.pollen,opacity:b.opacity};
  if(manual&&b.contact>.55)stamens?.release(b.i-1,b.anchorX,b.anchorY,true);
 }
 if(!field)for(const b of insects.slice(1)){
  b.perch=perches[b.i-1];resetBee(b);
  const button=document.createElement('button');
  button.className='bee-perch';button.hidden=true;button.type='button';
  button.setAttribute('aria-label',tr('Cho ong '+b.i+' bay một vòng', 'Send bee '+b.i+' on a flight'));
  button.title=tr('Chạm để ong bay', 'Tap to make the bee fly');
  // Keep a tap on the same insect even as it flies past the fingertip.
  button.addEventListener('pointerdown',e=>{
   if(e.button===0)button.setPointerCapture?.(e.pointerId);
  });
  button.addEventListener('click',()=>{
   if(!visible||!b.size||time-b.lastTap<.24)return;
   b.lastTap=time;launch(b,true);
  });
  b.button=button;canvas.parentElement.append(button);
 }
 function forage(b,t){
  if(!branch?.w||!flowers.complete||!flowers.naturalWidth||!bee.load().naturalWidth)return;
  if(t>=branch.next)locateFlowers(canvas.getBoundingClientRect());
  const {u,v,angle,span,reach,lift,walk}=b.perch;
  const scale=span*(small?max(18,min(23,branch.w*.122)):max(22,min(35,branch.w*.091)));
  // Short steps, a pause to probe and a fan of the wings. Keep the tip of
  // the tongue against the flower even as the abdomen swings around it.
  const seek=t*(1.55+.14*b.i)+b.seed,step=sin(4.76*seek);
  const sweep=sin(seek+.46*sin(2*seek));
  const U=u+walk*(.88*sweep+.12*step);
  const V=v+walk*(.38*cos(1.57*seek)+.16*sin(2.36*seek));
  const dx=branch.w*(U/820-.5),dy=branch.h*(V/547-.5),m=branch.matrix;
  const x=branch.x+(m?m.a*dx+m.c*dy:dx),y=branch.y+(m?m.b*dx+m.d*dy:dy);
  b.anchorX=x;b.anchorY=y;
  if(b.route&&t>=b.route.start+b.route.duration){
   stamens?.release(b.i-1,x,y);
   b.next=t+(b.route.manual?4.36:2.74)+.63*b.i+.63*sin(b.route.phase);
   b.route=null;b.returned=t;
  }
  const direction=angle+.48*cos(seek)+.14*sin(2.91*seek);
  const yaw=mirrored?PI-direction:direction;
  const pitch=-.30+.12*cos(2.75*seek)+.038*step;
  const flutter=.28*max(0,sin(2.67*seek))**9+.026*step*step;
  const feeding=1-flutter,pollen=.56+.31*(1-ease((t-b.returned)/2.73))+.05*sweep;
  bee.contact(probe,scale,yaw,pitch,t,feeding,pollen,b.i);
  const rootX=x-probe.tipX,rootY=y-probe.tipY;
  b.size=scale;b.x=rootX;b.y=rootY;
  b.yaw=yaw;b.pitch=pitch;b.pollen=pollen;
  b.contact=feeding;b.inside=0;b.opacity=1;
  if(!b.route&&t>=b.next)launch(b,false);
  if(b.route){
   const r=b.route,f=clip((t-r.start)/r.duration);
   // A quick lift, a slower hovering inspection, a banking turn and
   // a decelerating approach. The return point keeps swaying with the stem.
   const leave=ease(f/.102),settle=ease((f-.853)/.147);
   const liftOff=ease(f/.253),land=ease((f-.642)/.358);
   const airborne=liftOff*(1-land),travel=ease((f-.054)/.45)*(1-ease((f-.552)/.406));
   const swing=sin(2*PI*f),hover=sin(f*PI)**2;
   const phase=r.phase;
   const range=r.manual?branch.w*(small?.82:.65):r.wide?branch.w*.39:scale*1.42;
   const ceiling=small?limit+25:max(90,branch.y-branch.h*.98);
   const rise=r.manual?lift*min(157,branch.h*.77):r.wide?min(branch.h*.48,scale*3.11):scale*(1.48+.29*cos(phase));
   // Stagger the vertical lanes so the centre bee stays below and
   // between its neighbours while exploring the upper parts of the bloom.
   const lane=b.i===1?safeX:(mirrored?w-branch.x:branch.x)+branch.w*(b.i===2?.118:-.126);
   const distance=(mirrored?-1:1)*min(range*reach,max(0,(r.manual?safeX:lane)-(mirrored?w-rootX:rootX)));
   const offset=1-ease(f/.48);
   const liftY=min(rise,max(0,rootY-ceiling));
   const wobble=.26*sin(7.8*t+phase)+.12*sin(t*14.72+phase*2);
   const bank=scale*((r.wide?.86:.49)*swing+.21*cos(4.28*t+phase))*
     (r.manual||b.i===1?1:.62);
   const skip=scale*.44*sin(PI*min(f/.29,1))**2;
   b.x=rootX+offset*(x+branch.w*r.dx-rootX)+travel*distance+airborne*bank;
   b.y=rootY+offset*(y+branch.h*r.dy-rootY)-airborne*liftY-skip+
     hover*scale*(.44*swing+wobble);
   b.size=mix(branch.w*r.size,scale,leave)*(1-(r.wide?.28:.115)*hover);
   const turn=ease((f-.421)/.213);
   const heading=PI*(mirrored?turn:1-turn)+.21*sin(6*t+phase);
   b.yaw=mix(mix(r.bearing,heading,leave),yaw,settle);
   b.pitch=mix(mix(r.pitch,.19*cos(f*PI)+.11*wobble,leave),pitch,settle);
   b.contact=r.contact*(1-ease(f/.059))+feeding*ease((f-.91)/.09);
   b.opacity=mix(r.opacity,1,leave)-.09*hover;
   b.pollen=mix(r.pollen,.87+.05*sweep,ease((f-.33)/.57));
  }
  b.fold=b.contact;
  b.x=mirrored?min(w-22,max(w-safeX,b.x)):max(22,min(safeX,b.x));
  if(small)b.y=max(limit+24,min(h-23,b.y));
  const tapX=Math.round(b.x),tapY=Math.round(b.y);
  if(b.tapX!==tapX||b.tapY!==tapY){
   b.button.style.transform='translate3d('+tapX+'px,'+tapY+'px,0)';
   b.tapX=tapX;b.tapY=tapY;
  }
  b.button.hidden=false;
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
    if(quality===1)resetBee(b);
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
