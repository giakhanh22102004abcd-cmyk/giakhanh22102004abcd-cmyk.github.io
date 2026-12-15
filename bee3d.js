/* Local orthographic renderer. Cache a projected thorax, legs, antennae and the
   far wing as a single layer. The near wings and pollen baskets remain live. */
(function(root){
'use strict';
const PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos, sqrt=Math.sqrt,
  clamp=v=>Math.max(0,Math.min(1,v)), lerp=(a,b,t)=>a+(b-a)*t;
const tilt=.235, st=sin(tilt),ct=cos(tilt);
function canvas(w,h){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);
 const a=document.createElement('canvas');a.width=w;a.height=h;return a
}
let wingImage,atlas;
function loadAtlas(){
 if(!atlas){
  atlas=new Image();
  atlas.decoding='async';
  atlas.src='assets/bee-atlas.webp';
 }
 return atlas;
}
function wingTexture(){
 const cv=canvas(150,58),c=cv.getContext('2d');
 c.translate(2,26);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(46,-14,118,-29,141,-12);
 c.bezierCurveTo(152,-1,131,23,102,23);c.bezierCurveTo(68,24,32,9,0,0);
 let g=c.createLinearGradient(0,-19,8,24);
 ['#ffefb5e6','#dbf5ffb2','#a2dafa88','#c5b4e27c','#e8ffffbd'].forEach((v,i)=>g.addColorStop(i/4,v));
 c.fillStyle=g;c.fill();c.strokeStyle='#e7fcffdc';c.lineWidth=1.8;c.stroke();c.clip();
 c.lineCap='round';c.lineJoin='round';
 for(const arr of [
  [0,0,49,-8,91,-15,115,-17,138,-12],[1,0,54,-3,74,-8,103,-9,130,-6,145,-1],
  [0,0,47,4,78,1,98,3,118,15],[43,-2,49,-8,66,-18],
  [53,-3,58,3,61,19],[74,-8,78,1,72,12,89,21],[72,12,49,5],
  [89,-15,93,-9,89,1,86,13,100,22],[103,-9,98,3,89,17],
  [118,-8,112,2,102,6,111,24],[112,2,134,10],[130,-6,133,2,141,5]
 ]){
  c.beginPath();c.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2)c.lineTo(arr[i],arr[i+1]);
  c.strokeStyle='#fffcdbcd';c.lineWidth=1.9;c.stroke();c.lineWidth=1.1;c.strokeStyle='#6c5743c5';c.stroke();
 }
 const pair=canvas(150,75),out=pair.getContext('2d');
 out.save();out.translate(1,26);out.rotate(.203);out.scale(.68,.76);out.drawImage(cv,4,-20);out.restore();
 out.drawImage(cv,0,0);
 return pair
}
// At video frame rates a real wingbeat spans several complete strokes per
// exposure. Integrate the transparent wing over an arc instead of aliasing
// a fast sine against the actual refresh rate.
let sweep,grain;
function makeWings(){
 wingImage=wingTexture();
 sweep=canvas(183,190);
 const g=sweep.getContext('2d');
 for(let j=-6;j<=6;j++){
  const a=j*PI/12;
  g.setTransform(1,0,0,1,5,99);
  g.rotate(.385*sin(a));
  g.scale(.97-.09*cos(a),.64+.16*cos(a));
  g.globalAlpha=j===-6?.20:j===6?.16:.032;
  g.drawImage(wingImage,-1,-26);
 }
 grain=canvas(40,40);
 const q=grain.getContext('2d'),fill=q.createRadialGradient(14,13,0,20,20,18);
 fill.addColorStop(0,'#fff7ae');fill.addColorStop(.4,'#ffca28');fill.addColorStop(1,'#a34007');
 q.fillStyle=fill;q.beginPath();q.arc(20,20,18,0,TAU);q.fill();
 q.fillStyle='#ffd249';
 for(let k=0;k<12;k++){q.beginPath();q.arc(20+sin(8*k)*17,20+cos(7*k)*15,1.7,0,TAU);q.fill()}
}
const poses=Array.from({length:33},(_,i)=>{
 const angle=(i-16)*PI/32, c=cos(angle),s=sin(angle);
 const project=(x,y,z)=>[x*c+z*s,-y*ct+(-x*s+z*c)*st];
 return {i,c,s,project,hinge:project(-33,28,15),basket:project(34,-36,39),rest:project(17,-46,45)};
});
const sheets=[];
function shell(i,rest,close){
 // One immutable tile per visited pose. Painting a new yaw must not
 // invalidate the entire browser texture or stall on a large GPU upload.
 const dim=close?192:96, slot=(close?1:0)+(rest?2:0);
 const tiles=sheets[slot]||(sheets[slot]=[]);
 if(tiles[i])return tiles[i];
 const image=canvas(dim,dim),g=image.getContext('2d'),{project}=poses[i];
 const r=dim/320;
 g.translate(160*r,194*r);g.scale(r,r);
 g.lineJoin=g.lineCap='round';
 function segment(a,b,width,color){
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function legs(side){
  for(let l=0;l<3;l++){
   const a=project(-50+17*l,-8,side*14);
   const b=project([-58,-22,10][l]-rest*11,[-28,-30,-27][l],side*(27+l*3));
   const c=project([-51,-2,46][l]-rest*(l===0?26:17),-44-rest*8,side*(33+rest*13+l*4));
   const d=project([-34,12,67][l]-rest*(l===0?55:21),-49-rest*15,side*(30+rest*20+l*4));
   segment(a,b,7,'#42200f');segment(b,c,l===2?9:5.8,'#603010');segment(c,d,4.2,'#854410');
   segment(d,[d[0]+(l===0?-8:7),d[1]-3],2.5,'#de9863');
   segment([a[0],a[1]-1],[b[0],b[1]-1],2,'#be8134');
   segment([b[0],b[1]-2],[c[0],c[1]-2],1.8,'#dc9342');
  }
 }
 function antenna(side){
  const a=project(-94,8,side*10),b=project(-108,26,side*21),c=project(-121,24,side*35),d=project(-134,11,side*39);
  g.beginPath();g.moveTo(...a);g.bezierCurveTo(...b,...c,...d);
  g.lineWidth=3;g.strokeStyle='#b97a41';g.stroke();
  g.fillStyle='#e9ad72';g.beginPath();g.arc(...d,2.2,0,TAU);g.fill()
 }
 legs(-1);antenna(-1);
 const a=project(-94,-19,0),b=project(-100-8*rest,-24-12*rest,0),d=project(-100-10*rest,-23-42*rest,0);
 segment(a,b,4,'#955521');segment(b,d,2.8,'#de9359');
 const h=project(-33,28,-15),t=rest?project(88,18,-25):project(50,100,-107);
 g.save();g.translate(...h);g.rotate(Math.atan2(t[1]-h[1],t[0]-h[0]));
 g.scale(Math.hypot(t[0]-h[0],t[1]-h[1])/144,t[0]<h[0]?-.72:.72);
 g.globalAlpha=rest?.55:.85;
 if(!rest)g.drawImage(sweep,-5,-99);
 g.globalAlpha=rest?.62:.32;g.drawImage(wingImage,-1,-26);
 g.restore();
 g.drawImage(atlas,i%6*112,Math.floor(i/6)*70,112,70,-112,-70,224,140);
 legs(1);antenna(1);
 return tiles[i]=image.transferToImageBitmap?image.transferToImageBitmap():image;
}
root.drawHoneybee=function(ctx,x,y,lengthPx,yaw,pitch,time,landed=0,pollen=0,seed=0){
 if(!(lengthPx>.6)||!atlas?.naturalWidth)return;
 if(!wingImage)makeWings();
 const flip=cos(yaw)<0?-1:1;
 // Fold into the atlas' [-90°,90°] azimuth range. The head points left at 0.
 const angle=Math.asin(sin(yaw)), i=16+Math.round(angle*32/PI);
 const {c,s,hinge,basket,rest}=poses[i], f=clamp(landed), scale=lengthPx/200;
 const close=lengthPx>49, sprite=shell(i,f>.55?1:0,close);
 const alpha=ctx.globalAlpha;
 ctx.save();ctx.translate(x,y);ctx.scale(flip*scale,scale);ctx.rotate(pitch*c);
 ctx.drawImage(sprite,-160,-194,320,320);
 if(pollen>.01){
  const r=13*sqrt(clamp(pollen));
  ctx.drawImage(grain,lerp(basket[0],rest[0],f)-r,lerp(basket[1],rest[1],f)-r,2*r,2*r);
 }
 // Fore- and hind-wing move as a coupled pair. Tilt the sweep on takeoff,
 // fold over the abdomen when feeding. No per-frame paths or gradients.
 const phase=time*(24+2.1*sin(seed*47))+seed*12.8,move=1-f;
 const stroke=sin(phase)*move,span=lerp(90-14*stroke,10,f),reach=lerp(102+14*cos(phase),121,f);
 const dx=reach*c+span*s,dy=-(lerp(67+28*stroke,-10,f))*ct+(-reach*s+span*c)*st;
 const length=Math.max(1,Math.hypot(dx,dy))/144;
 const thick=(dx<0?-1:1)*(.78+.1*stroke);
 ctx.translate(hinge[0],hinge[1]);ctx.rotate(Math.atan2(dy,dx));ctx.scale(length,thick);
 if(f<.98){ctx.globalAlpha=alpha*.9*move;ctx.drawImage(sweep,-5,-99)}
 ctx.globalAlpha=alpha*(.5+.34*f+.09*stroke);
 ctx.drawImage(wingImage,-1,-26);ctx.restore();
};
root.drawHoneybee.load=loadAtlas;
})(window);
