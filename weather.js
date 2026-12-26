/* The weather layer uses the same pixel coordinate system as orchard.webp.
   A cached seamless density field casts soft shadows onto the cloud decks.
   Each wet leaf gets its own narrow canvas, leaving the rest of the sky idle. */
(()=>{
'use strict';
const sky=document.querySelector('.hero .environment .sky');
if(!sky)return;
const layer=document.createElement('div');
layer.className='orchard-weather';
layer.setAttribute('aria-hidden','true');
sky.after(layer);
const image=new Image();
const {sin,cos,PI,max,min,sqrt,exp}=Math;
const clamp=n=>min(1,max(0,n));
const smooth=n=>(n=clamp(n),n*n*(3-2*n));
let width=0,height=0,level=0,running=false,elapsed=0,lastLayout='';
let streams=[];
const clouds={};
function atmosphere(type){
 if(!clouds[type]){
  const deck=document.createElement('div'),canvas=document.createElement('canvas');
  deck.className='mist '+type;
  // Repeat the original seamless density field with a CSS texture.
  canvas.width=canvas.height=1;
  canvas.style.background='url("assets/cloud-'+type+'.webp") repeat-x 0 0 / 50% 100%';
  deck.append(canvas);layer.prepend(deck);
  clouds[type]=deck;
 }
}
// Pixel coordinates of the petiole tips. Height is the wet portion to replace.
// The time columns are the nominal refill time and first release, in seconds.
const tips=[
 [403.8,134,18,5.4,5.6,1.18,1],
 [326.4,128.5,15,4.4,7.9,3.6,1],
 [213.8,606,27,8.6,6.2,2.2,-1],
 [380.8,388,20,5.6,10.3,5.2,1],
 [1681.0,342,5.4,2.1,8.3,2.8,-1],
 [1745.8,390.5,8,2.5,11.9,6.7,-1],
 [311.6,469,18,5.4,12.3,7.8,-1]
];
const mobileTips=[
 [54,506,4,1.8,5.6,1.15,1],
 [1768.6,599.5,9,2.5,6.5,3.45,-1],
 [131.5,754,16,4.2,7.4,2,-1],
 [1745.8,390.5,8,2.4,9,5.1,-1]
];
function makeStream(tip,i,sx,sy,offset,mobile){
 const [u,v,length,r0,period,release,dir]=tip;
 const x=offset+sx*u,y=v*sy;
 if(x<4||x>width-4)return;
 const R=max(mobile?2.1:2.4,r0*sqrt(sx*sy)*1.06);
 const span=2*Math.ceil(4*R+13),half=span/2;
 const box=layer.appendChild(document.createElement('canvas'));
 const end=min(height*.97-y,(u===326.4?52*sy:height));
 const dpr=min(devicePixelRatio||1,level===2?1.25:2);
 const top=R*3+2;
 box.className='dew';
 box.style.left=(x-half)+'px';box.style.top=(y-top)+'px';
 box.style.width=span+'px';box.style.height=(end+top+3)+'px';
 box.width=Math.ceil(span*dpr);box.height=Math.ceil((end+top+3)*dpr);
 const ctx=box.getContext('2d');
 ctx.setTransform(dpr,0,0,dpr,half*dpr,top*dpr);
 const cover=document.createElement('canvas');
 cover.width=48;cover.height=72;
 if(!mobile&&image.naturalWidth){
  // A patch of empty sky next to the droplet removes only the embedded drop.
  const c=cover.getContext('2d');
  const adj=(u===213.8||u===326.4||u>1500)?-1:1;
  c.drawImage(image,u-2*r0+adj*3*r0,v-length*.17,4*r0,length*1.5,0,0,48,72);
  c.globalCompositeOperation='destination-in';
  c.translate(24,32);c.scale(23,35);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'white');g.addColorStop(.7,'white');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(-1,-1,2,2);
 }
 streams.push({ctx,box,cover,u,v,dir,r0,R,end,half,period,release:release+elapsed,start:elapsed+release-period,cycle:0,seq:i,span,top,sx,sy,x,y,length,mobile,previous:0});
}
function resize(){
 if(!running)return;
 const rect=sky.getBoundingClientRect();width=rect.width;height=rect.height;
 const layout=[width,height,level,devicePixelRatio,image.naturalWidth].join('-');
 if(lastLayout===layout)return;
 lastLayout=layout;
 for(const d of streams)d.box.remove();
 streams=[];
 if(!width||!height||level<2)return;
 const mobile=matchMedia('(max-width:540px)').matches;
 const sy=height/846;
 const sx=mobile?sy:(width/1860)*(matchMedia('(max-width:740px)').matches?1.21:matchMedia('(max-width:910px)').matches?1.14:1);
 const data=mobile?mobileTips:tips;
 data.forEach((tip,i)=>{
  if(level===2&&(mobile?i>1:![0,2,4].includes(i)))return;
  const offset=mobile?(tip[0]>930?width-1860*sx:(.45*width-1860*sx)*.01):(width-1860*sx)*.5;
  makeStream(tip,i,sx,sy,offset,mobile);
 });
}
function water(d,x,y,r,vertical,neck,t,flight,strength){
 const c=d.ctx;
 if(strength<.01||r<.25)return;
 c.save();c.translate(x,y);c.scale(r,r*vertical);
 c.globalAlpha=strength;
 c.beginPath();
 if(flight)c.arc(0,0,1,0,PI*2);
 else{
  const neckR=clamp(2.26-neck)*.30;
  c.moveTo(-neckR,-neck);c.lineTo(neckR,-neck);
  c.bezierCurveTo(neckR+.03,-neck*.65,1,-.63,1,.10);
  c.bezierCurveTo(1,.70,.54,1.03,0,1.04);
  c.bezierCurveTo(-.54,1.03,-1,.70,-1,.10);
  c.bezierCurveTo(-1,-.63,-neckR-.03,-neck*.65,-neckR,-neck);
 }
 c.closePath();
 c.save();c.clip();
 // The inverted, magnified local landscape seen through a convex bead.
 if(image.naturalWidth){
  const k=r/d.sx;
  const a=d.u+x/d.sx,b=d.v+y/d.sy;
  c.save();c.rotate(PI);c.globalAlpha=strength*.79;
  c.drawImage(image,a-3*k,b-4*k,6*k,8*k,-1,-1.2,2,2.6);
  c.restore();
 }
 const g=c.createLinearGradient(.24,-1,-.18,1);
 g.addColorStop(0,'rgba(128,182,201,.43)');g.addColorStop(.45,'rgba(0,29,46,.75)');
 g.addColorStop(.72,'rgba(62,125,148,.54)');g.addColorStop(.94,'rgba(164,226,238,.89)');g.addColorStop(1,'white');
 c.fillStyle=g;c.fillRect(-1,-neck,2,neck+2);
 const rad=c.createRadialGradient(-.24,.21,.3,-.04,.05,1.11);
 rad.addColorStop(0,'#00343700');rad.addColorStop(.74,'#51efeb19');rad.addColorStop(1,'#d5f2f9e2');
 c.fillStyle=rad;c.fillRect(-1,-neck,2,neck+2);
 c.restore();
 c.strokeStyle='#bce4f381';c.lineWidth=.077;c.stroke();
 const a=.5+.5*sin(t*3.8+d.seq);
 c.lineCap='round';c.strokeStyle='rgba(215,255,255,'+(.58+.37*a)+')';c.lineWidth=.145;
 c.beginPath();c.moveTo(-.78,.07);c.quadraticCurveTo(-.81,-.2,-.55,-.38);c.stroke();
 const caustic=c.createRadialGradient(-.26,.73,.09,-.26,.73,.81);
 caustic.addColorStop(0,'#fbffff');caustic.addColorStop(.28,'#cdf0ffab');caustic.addColorStop(1,'#03c6db00');
 c.fillStyle=caustic;c.fillRect(-1,.08,1.9,1.35);
 c.fillStyle='#efffff';c.beginPath();c.ellipse(-.19,.74,.53,.19,.34,0,PI*2);c.fill();
 c.beginPath();c.arc(-.42,-.49,.14,0,PI*2);c.fill();
 c.restore();
}
function render(d,t){
 const {ctx:c,period,seq,span,top,half,R,dir,sx,sy,cover,mobile}=d;
 let age=t-d.release;
 if(age>1.10){
  d.start=d.release;
  d.cycle++;
  d.release+=period*(1+.14*sin(7.748*d.cycle+seq*2.57));
  age=t-d.release;
 }
 const collecting=age<0?clamp((t-d.start-1.1)/(d.release-d.start-1.1)):0;
 const pinch=age<0?smooth(1+age/.29):0;
 const grow=Math.cbrt(smooth(collecting));
 const phase=sin(2.3*t+seq);
 const h=1+.12*grow+pinch*.23;
 const neck=1.10+.56*grow+.60*pinch;
 const r=R*(.15+.85*grow);
 const dz=(16+age*height*1.15)*age+R*3.4;
 c.clearRect(-half,-top,span,max(top+5*R,top+d.previous+6*R));
 d.previous=0;
 if(!mobile)c.drawImage(cover,-2*d.r0*sx,-d.length*.17*sy,4*d.r0*sx,d.length*1.5*sy);
 const drift=phase*.11*r;
 const alpha=mobile?.68:.96;
 water(d,drift,r*h*neck-.14*R,r,h,neck,t,false,alpha);
 if(age>=0&&dz<d.end){
  const wind=dir*(age*8+age*age*3);
  const fallR=R*(.95-.12*min(1,age));
  const ratio=1+.33*exp(-age*11)*cos(age*45)+age*.34;
  const fade=1-smooth((dz/d.end-.74)/.26);
  const dist=(32+age*height*2.3)*.0035;
  if(age>.09)water(d,wind,dz-dist,fallR,ratio,1.03,t,true,.21*alpha*fade);
  water(d,wind,dz,fallR,ratio,1.03,t,true,alpha*fade);
  if(age<.17)water(d,wind*.65,dz-2*R-age*29,fallR*.26,1.06,1.03,t,true,.77*(1-age/.17));
  d.previous=dz;
 }
}
window.portfolioFX.watch(sky,(visible,quality)=>{
 level=quality;
 running=visible&&level>1;
 layer.classList.toggle('paused',!running);
 if(!running){
  for(const d of streams)d.box.remove();
  streams=[];
  lastLayout='';
  return;
 }
 if(!image.src)image.src=CSS.supports?.('background-image','image-set(url("a.avif") type("image/avif"))')?'assets/orchard.avif':'assets/orchard.webp?v=5';
 atmosphere('low');
 if(level===3)atmosphere('high');
 if(clouds.high)clouds.high.hidden=level<3;
 resize();
},dt=>{
 elapsed+=dt;
 for(const d of streams){
  // A stationary bead grows slowly. The final neck and fall need full cadence.
  const age=elapsed-d.release;
  if((age<-.32||age>1.1)&&elapsed-d.painted<.085)continue;
  render(d,elapsed);d.painted=elapsed;
 }
 return level===3?60:30;
});
new ResizeObserver(resize).observe(sky);
image.addEventListener('load',resize);
})();
