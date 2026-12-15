/* Local orthographic bee renderer. Geometry in head-to-tip units of 200.
   Cache body surfaces by bearing; articulate legs and both wing pairs live. */
(function(root){
'use strict';
const PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs,
  clamp=v=>Math.max(0,Math.min(1,v)), lerp=(a,b,t)=>a+(b-a)*t;
const tilt=.235, st=sin(tilt),ct=cos(tilt);
function canvas(w,h){
 const a=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
 a.width=w;a.height=h;return a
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
root.drawHoneybee=function(ctx,x,y,lengthPx,yaw,pitch,time,landed=0,pollen=0,seed=0){
 if(!(lengthPx>0))return;
 if(!atlas?.naturalWidth)return;
 const flip=cos(yaw)<0?-1:1,angle=Math.asin(sin(yaw)),c=cos(angle),s=sin(angle);
 const f=clamp(landed),p=clamp(pollen),scale=lengthPx/200,
  phase=time*(73+sin(seed*47)*5)+seed*12.8,drift=sin(8*time+seed*7.3);
 const project=(x,y,z)=>[x*c+z*s,-y*ct+(-x*s+z*c)*st];
 ctx.save();ctx.translate(x,y);ctx.scale(flip*scale,scale);ctx.rotate(pitch*c);
 ctx.lineJoin=ctx.lineCap='round';
 ctx.imageSmoothingEnabled=true;
 const opacity=ctx.globalAlpha;
 function line(a,b,w,color){
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
 }
 function limbs(side){
  // At distant bearings an entire leg is only a few screen pixels.
  if(lengthPx<38){
   ctx.beginPath();
   for(let l=0;l<3;l++){
    ctx.moveTo(...project(-50+17*l,-8,side*14));
    ctx.lineTo(...project(-58+34*l-11*f,-28,side*28));
    ctx.lineTo(...project(-51+48*l-18*f,-45-13*f,side*38));
   }
   ctx.strokeStyle='#8a481b';ctx.lineWidth=6;ctx.stroke();
   if(p>.01){
    ctx.fillStyle='#ffb20c';ctx.beginPath();
    ctx.arc(...project(33-15*f,-39-7*f,side*38),12*sqrt(p),0,TAU);ctx.fill();
   }
   return;
  }
  for(let l=0;l<3;l++){
   const flutter=(1-f)*sin(time*6+l*2+side+seed);
   const A=project(-50+17*l,-8,side*14);
   const B=project([-58,-22,10][l]-f*11,[-28,-30,-27][l]+flutter*4,side*(27+l*3));
   const C=project([-51,-2,46][l]-f*(l===0?26:17),-44-f*8+flutter*4,side*(33+f*13+l*4));
   const D=project([-34,12,67][l]-f*(l===0?55:21),-49-f*15+flutter*5,side*(30+f*20+l*4));
   const E=[D[0]+(l===0?-8:7),D[1]-3];
   line(A,B,7,'#4a2814');line(B,C,l===2?9:5.8,'#6d3c18');line(C,D,4.2,'#9a531b');
   line(D,E,2.5,'#dd9654');line([A[0],A[1]-1],[B[0],B[1]-1],2,'#be8134');
   line([B[0],B[1]-2],[C[0],C[1]-2],1.8,'#dc9342');
   if(l===2&&p>.01){
    const x=lerp(B[0],C[0],.73),y=lerp(B[1],C[1],.73),r=12*sqrt(p);
    let g=ctx.createRadialGradient(x-r*.29,y-r*.31,0,x,y,r);g.addColorStop(0,'#fff7a8');g.addColorStop(.45,'#ffb20c');g.addColorStop(1,'#d86804');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,r*1.12,r*.88,.31,0,TAU);ctx.fill();
    ctx.fillStyle='#ffc338';for(let z=0;z<7;z++){ctx.beginPath();ctx.arc(x+sin(8*z)*r*.8,y+cos(7*z)*r*.73,r*.14,0,TAU);ctx.fill()}
   }
  }
 }
 function antenna(side){
  if(lengthPx<25)return;
  const A=project(-94,8,side*10),B=project(-108,26+4*drift,side*21),C=project(-121,24+4*drift,side*35),D=project(-134,11+3*drift,side*39);
  ctx.beginPath();ctx.moveTo(...A);ctx.bezierCurveTo(...B,...C,...D);ctx.lineWidth=2.7;ctx.strokeStyle='#b97a41';ctx.stroke();
  ctx.fillStyle='#e9ad72';ctx.beginPath();ctx.arc(...D,2.2,0,TAU);ctx.fill()
 }
 function wings(side){
  if(!wingImage)wingImage=wingTexture();
  const A=project(-33,28,side*15),mov=1-f;
  const traces=lengthPx<34||f>.94?1:2;
  for(let n=traces-1;n>=0;n--){
   const ph=phase-n*.47;
   const phi=.39+sin(ph)*1.08;
   const reach=78+cos(ph)*22;
   const tip=project(lerp(reach,88,f),lerp(35+101*sin(phi),18,f),side*lerp(21+96*cos(phi),25,f));
   const dx=tip[0]-A[0],dy=tip[1]-A[1],len=Math.max(1,Math.hypot(dx,dy));
   const thick=.45+.47*abs(cos(phi+.4)*mov+f);
   ctx.save();ctx.translate(...A);ctx.rotate(Math.atan2(dy,dx));
   ctx.scale(len/144,thick*(dx<0?-1:1));
   ctx.globalAlpha=opacity*(n===0?(side===1?.87:.68):mov*(n===1?.27:.14));
   ctx.drawImage(wingImage,-1,-26,150,75);
   ctx.restore()
  }
 }
 limbs(-1);antenna(-1);wings(-1);
 const A=project(-94,-19,0),B=project(-100-8*f,-24-12*f,0),D=project(-100-10*f,-23-42*f,0);
 line(A,B,4,'#955521');line(B,D,2.8,'#de9359');
 const index=16+Math.round(angle*32/PI);
 ctx.drawImage(atlas,index%6*112,Math.floor(index/6)*70,112,70,-112,-70,224,140);
 limbs(1);antenna(1);wings(1);
 ctx.restore()
}
root.drawHoneybee.load=loadAtlas;
})(window);
