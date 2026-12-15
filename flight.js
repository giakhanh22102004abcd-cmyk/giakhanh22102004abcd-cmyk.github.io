/* Bees live in the photograph's own coordinate space. The oscilloscope and
   acoustic activity are a visual simulation, not measurements. */
(()=>{
'use strict';
const {sin,cos,min,max,PI,abs}=Math;
const mix=(a,b,t)=>a+(b-a)*t,clip=t=>max(0,min(1,t)),ease=t=>(t=clip(t),t*t*(3-2*t));
const bee=window.drawHoneybee;
function animateFlight(stage,field){
 const canvas=document.querySelector(stage),ctx=canvas?.getContext('2d');
 if(!ctx||!bee)return;
 // Several separate landing sites per corolla. Points are normalized to the
 // original macro photograph. Last two values describe face angle and tilt.
 const blossoms=field?[[.392,.31],[.431,.465],[.569,.35],[.585,.148],[.482,.22]]:[
  [.877,.570,-.45,-.24], [.497,.881,.36,-.44], [.282,.598,-.22,-.48],
  [.753,.651,.37,-.27], [.392,.895,-.35,-.31], [.189,.598,.40,-.19],
  [.929,.436,-.28,-.36]
 ];
 const branch=document.querySelector('.flowers'),house=document.querySelector('.beehouse');
 const actions=document.querySelector('.hero-actions');
 let flowers,hive,w,h,small,limit,visible=false,level=1,time=0,ready=false,zoom,baseLength;
 const countMax=field?10:12;
 const insects=Array.from({length:countMax},(_,i)=>{
  const seed=i*5.398+1.09,depth=.5+.5*sin(i*19.332+.4);
  const back=field&&(i===1||i===6||i===9);
  const home=field?i===6?[.84245,.49902,.0032]:back?[.53906,.49512,.0041]:[.70313,.40625,.0067]:[.355,.476,.031];
  return {i,seed,depth,back,home,offset:.106+i*.61803399,period:(field?9.3:12.2)+2.8*depth+1.2*cos(seed),
   sway:sin(seed),lift:sin(seed*2),size:0,x:0,y:0};
 });
 const order=insects.slice();
 const busy=new Int16Array(blossoms.length);
 busy.fill(-1);
 // Reuse small dirty regions, including the old region when a bee goes inside.
 const dirty=new Float32Array(4*(countMax+3));
 let used=0;
 function touch(x,y,w,h){
  dirty[used++]=Math.floor(x);dirty[used++]=Math.floor(y);
  dirty[used++]=Math.ceil(w)+2;dirty[used++]=Math.ceil(h)+2;
 }
 let flowerRig,source;
 function cutStamens(){
  if(field||!branch.naturalWidth||!branch.complete||branch.currentSrc===source&&flowerRig)return;
  source=branch.currentSrc;
  flowerRig?.dispose();
  flowerRig=window.createBlossoms?.(branch);
  branch.style.opacity=flowerRig?'0':'';
 }
 function measure(){
  if(!visible)return;
  const base=canvas.getBoundingClientRect();
  w=base.width;h=base.height;
  if(w<1||h<1)return;
  zoom=min(devicePixelRatio||1,field?2:level===3?1.55:1.2,Math.sqrt((level===3?1750000:960000)/(w*h)));
  const width=Math.round(w*zoom),height=Math.round(h*zoom);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  ctx.setTransform(zoom,0,0,zoom,0,0);
  const local=el=>{const r=el.getBoundingClientRect();return {x:r.left-base.left,y:r.top-base.top,w:r.width,h:r.height}};
  flowers=field?{x:0,y:0,w,h}:local(branch);
  cutStamens();
  if(flowerRig)branch.style.opacity='0';
  hive=field?flowers:local(house);
  small=w<741;
  limit=field?0:actions.getBoundingClientRect().bottom-base.top;
  baseLength=field?min(25,w*.038):min(43,max(small?17:25,w*.029));
  for(const b of insects){
   b.hx=hive.x+hive.w*b.home[0];b.hy=hive.y+hive.h*b.home[1];b.radius=b.home[2]*hive.w;
   b.scale=baseLength*(.69+.37*b.depth)*(b.back?.57:1);
  }
  draw();
 }
 function signal(t,activity){
  const cx=hive.x+hive.w*(field?.68555:.276),cy=hive.y+hive.h*(field?.45313:.610);
  const sx=hive.x+hive.w*(field?.71549:.397),sy=hive.y+hive.h*(field?.4541:.607);
  const r=hive.w*(field?.011:.041),pad=r*2.3+6;
  touch(cx-pad,cy-pad,sx-cx+2*pad,2*pad);
  ctx.save();ctx.strokeStyle='#80ffe9';ctx.lineWidth=.9;
  if(activity>.08){
   const q=(t*1.17)%1;
   ctx.globalAlpha=.58*activity*sin(PI*q);
   ctx.beginPath();ctx.arc(cx,cy,r*(1+1.24*q),0,2*PI);ctx.stroke();
  }
  ctx.globalAlpha=1;ctx.translate(sx,sy);ctx.rotate(.028);
  const length=hive.w*(field?.018:.119),amp=hive.h*(field?.009:.024);
  ctx.lineWidth=field?.92:1.1;
  ctx.beginPath();
  const n=max(10,min(35,Math.ceil(length*1.1)));
  for(let k=0;k<=n;k++){
   const u=k/n,s=u*22-t*19;
   const y=(.68*sin(s)+.24*sin(s*1.94)+.15*cos(s*.61))*(.21+.79*activity)*amp*sin(u*PI);
   ctx.lineTo((u-.5)*length,y);
  }
  ctx.stroke();ctx.restore();
 }
 function locate(b,t){
  const {i,seed,sway,lift,hx,hy,scale,back}=b;
  const cycle=t/b.period+b.offset, lap=Math.floor(cycle), q=cycle-lap;
  b.size=b.activity=b.contact=0;
  if(!field&&b.site!=null&&(q>.91||q<.022)){
   if(busy[b.site]===i)busy[b.site]=-1;
   b.site=null;
  }
  if(q>.954)return;
  let idx=field?(back&&i!==6?(i+lap)%2:(2*i+lap+Math.floor(i/3))%blossoms.length):(3*i+2*lap)%blossoms.length;
  if(!field&&q>=.022&&q<=.91){
   if(b.site==null){
    const preferred=idx;
    let j=0;
    // Only reserve a site for overlapping visits, not the entire flight.
    for(;j<blossoms.length;j++){
     const other=insects[busy[idx]];
     if(!other||Math.abs(other.arrival-(t+(.425-q)*b.period))>2.7)break;
     idx=(idx+1)%blossoms.length;
    }
    if(j===blossoms.length)idx=preferred;
    b.arrival=t+(.425-q)*b.period;
    b.site=idx;busy[idx]=i;
   }
   idx=b.site;
  }
  const loc=blossoms[idx], fx=flowers.x+flowers.w*loc[0],fy=flowers.y+flowers.h*loc[1];
  const returning=q>.554;
  // Briefly hesitate before contact, crawl on the stamens, then pirouette
  // toward the camera and take off in the other direction.
  const travel=returning?clip((q-.554)/.378):clip((.378-q)/.355);
  const u=ease(travel)+.026*sin(PI*travel)**2*sin(3*PI*travel+seed);
  const arc=sin(PI*u),touchdown=ease((q-.314)/.056)*(1-ease((q-.491)/.04));
  const turn=ease((q-.505)/.074);
  const door=returning?ease((q-.888)/.064):1-ease(q/.061);
  const inside=returning?ease((q-.923)/.031):1-ease(q/.031);
  const bank=mix(.025*cos(t*4+seed),.23*sin(6.7*u+seed)+.095*sin(12*u),arc);
  // Turn through the front or the rear according to the approach side.
  // A bee pivots in the flower before taking off, rather than sliding away.
  const probe=sin(t*(3.7+.4*sway)+seed);
  const yaw=(field||loc[2]>=0?1:-1)*PI*(turn+door*.49)+bank*(1-door)+
    (field?0:touchdown*(loc[2]+.18*probe));
  const size=scale*(1-.29*u-.12*arc)*(1-.62*inside);
  const approach=sin(PI*clip((q-.265)/.128))**2;
  // Small independent hovering motions disappear as feet touch down.
  const drift=(sin(t*3.32+seed)+.44*cos(t*5.31+seed*2));
  const stride=touchdown*sin(27*q+seed);
  const x0=fx+scale*(.424+.074*sway+.044*stride+.21*approach-(field?0:touchdown*(.074+.056*probe)));
  const y0=fy-scale*(.217+.071*cos(seed)+.026*stride+.32*approach-(field?0:touchdown*(.057+.037*probe)));
  let x=mix(x0,hx,u)+arc*scale*(drift*.31+.53*sin(8*u+seed));
  let y=mix(y0,hy,u);
  if(field){
   y+=arc*h*((returning?.039:-.073)+.088*lift-.031*sin(u*PI*3+seed));
  }else{
   // Descend through a clear corridor beneath the heading and buttons.
   const lane=min(h-baseLength,max(limit+baseLength*1.27+13,h*((small?.788:.776)+(returning?.051:0)+.037*sway)));
   const blend=ease(u/(small?.19:.224))*ease((1-u)/.191);
   y=mix(y,lane,blend)+arc*h*(.017*cos(seed+7*u)+.012*sin(seed*2+12*u));
  }
  y+=arc*scale*(.297*drift+.121*sin(5*t+seed));
  // The visible body turns into the tunnel. A rim mask below occludes it
  // when it crosses the entrance, instead of dissolving in mid-air.
  const weight=sin(PI*travel);
  const pitch=mix(.05*sin(t*4+seed)+.16*cos(u*7+seed)*weight,(field?-.29:loc[3])+.087*cos(t*7+seed),touchdown);
  b.x=x;b.y=y;b.size=size;b.pitch=pitch;b.yaw=yaw;b.contact=touchdown;
  b.pollen=ease((q-.386-.009*sway)/.112);b.fold=max(touchdown,door*.95);
  if(flowerRig&&touchdown>0&&bee.contact){
   bee.contact(b,size,yaw,pitch,t,touchdown,b.pollen,i);
   const anchor=ease((q-.324)/.051)*(1-ease((q-.486)/.054));
   // Anchor the moving proboscis instead of pinning the body in space.
   const px=fx+size*(.065*stride+.04*probe),py=fy+size*(.025*stride+.028*probe);
   b.x=mix(b.x,px-b.tipX,anchor*.88);
   b.y=mix(b.y,py-b.tipY,anchor*.88);
   flowerRig.land(b,idx,probe);
  }
  b.inside=inside;b.opacity=(1-.13*arc)*(1-.21*Number(back))*(1-inside**3);
  if(!back)b.activity=1-ease(min(q,abs(q-.932))/.11);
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
 function scout(t){
  // A nearby scout holds station above the hive. Her body pitches forward
  // in a short acceleration and eases back before the next change in course.
  const a=.61*t+.36,baseY=small?.208:.307;
  const x=w*((small?.835:.847)+.035*cos(a)+.017*sin(2.03*a)+.0032*sin(4.8*a));
  const y=h*(baseY+.032*sin(.86*a)+.019*sin(1.89*a)+.0039*cos(6.3*a));
  const len=min(108,w*(small?.1:.064))*(1+.063*cos(.74*a));
  const yaw=.25+.37*sin(a+.8)+.072*cos(t*1.53);
  touch(x-len-3,y-len-3,2*len+6,2*len+6);
  bee(ctx,x,y,len,yaw,-.065+.072*cos(t*1.3)+.059*sin(a),t,0,0,24);
 }
 function draw(dt=0){
  if(!w||!h||!flowers)return;
  for(let n=0;n<used;n+=4)ctx.clearRect(dirty[n],dirty[n+1],dirty[n+2],dirty[n+3]);
  used=0;
  let activity=.04;
  flowerRig?.begin(flowers,time,level);
  const count=level===1?(field?4:3):field?(level===2?6:w<380?7:10):small?(level===2?5:7):level===2?8:12;
  for(let n=count;n<insects.length;n++){
   const b=insects[n];
   if(b.site!=null){if(busy[b.site]===b.i)busy[b.site]=-1;b.site=null}
  }
  for(let n=0;n<count;n++){
   const b=insects[n];
   locate(b,time);activity=max(activity,b.activity);
   // Back-to-front, even when paths cross at a blossom.
   let j=n;
   while(j>0&&order[j-1].size>b.size){order[j]=order[j-1];j--}
   order[j]=b;
  }
  if(flowerRig){
   touch(flowers.x-26,flowers.y-16,flowers.w+52,flowers.h+45);
   flowerRig.step(dt);
   flowerRig.paint(ctx,false);
  }
  signal(time,activity);
  for(let i=0;i<count;i++)paint(order[i],time);
  if(flowerRig)flowerRig.paint(ctx,true);
  if(!field)scout(time);
 }
 window.portfolioFX.watch(canvas,(active,quality)=>{
  visible=active; level=quality;
  if(!visible){
   used=0;
   if(!field)branch.style.opacity='';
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
  // Avoid a jump after an expensive layout or a dropped mobile frame.
  time+=min(dt,level===3?.042:.056);draw(dt);
  return level===3?60:30;
 });
 const sizes=new ResizeObserver(measure);
 sizes.observe(canvas);
 if(!field){
  [branch,house,actions].forEach(el=>sizes.observe(el));
  branch.addEventListener('load',measure);
 }
}
animateFlight('#foragers',false);
animateFlight('#fieldFlight',true);
})();
