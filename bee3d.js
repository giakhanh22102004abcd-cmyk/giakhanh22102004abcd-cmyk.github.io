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
  atlas.decoding='sync';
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
// Contact rig. Each leg has five landmarks (hip, knee, ankle, tarsus and
// hook). A single projected skeleton drives both drawing and flower forces.
// Feet alternate by tripod, with one short recovery and a long loaded stance.
const smooth=v=>(v=clamp(v),v*v*(3-2*v));
const rigs=[];
const hipX=[-50,-33,-16],toes=[-89,-15,47],sole=[-54,-62,-71],spread=[44,54,52];
const flyingKnee=[-58,-22,10],flyingAnkle=[-51,-2,46],flyingFoot=[-34,12,67];
const upper=[34,33,39],lower=[35,37,45];
const head=60,mouth=62,joint=64,tip=66,feelers=68;
function skeleton(yaw,pitch,t,f,pollen,seed){
 const key=seed&31;
 const rig=rigs[key]||(rigs[key]={xy:new Float32Array(84),load:new Float32Array(6)});
 const leaving=pollen>.7;
 if(rig.t===t&&rig.f===f&&rig.yaw===yaw&&rig.pitch===pitch&&rig.seed===seed&&rig.leaving===leaving)return rig;
 rig.t=t;rig.f=f;rig.yaw=yaw;rig.pitch=pitch;rig.seed=seed;rig.leaving=leaving;
 const m=rig.xy, c=rig.c=Math.abs(cos(yaw)), s=rig.s=sin(yaw);
 const i=rig.i=16+Math.round(Math.asin(s)*32/PI);
 const shape=poses[i];
 // Match the atlas exactly at the head. The free ends move continuously
 // across atlas bearings so the stigma and tarsi do not jump between frames.
 function put(k,x,y,z,ca=c,sa=s){
  m[k]=x*ca+z*sa;
  m[k+1]=-y*ct+(-x*sa+z*ca)*st;
 }
 const variation=sin(4.13*seed+1.7),seek=t*(5.2+.59*variation)+seed*2.1;
 const probe=sin(seek)+.24*sin(2.74*seek);
 const feed=smooth((f-(leaving?.57:.36))/(leaving?.41:.59));
 rig.feed=feed;
 rig.fold=smooth((f-(leaving?.63:.43))/(leaving?.36:.53));
 put(head,-76,-1,0,shape.c,shape.s);
 put(mouth,-89,-22,0,shape.c,shape.s);
 put(joint,-98-9*feed,-24-feed*(12+2*probe),2*feed*sin(seek*.8));
 put(tip,-100-feed*(18+4*probe),-23-feed*(39+4*cos(seek)),feed*5*sin(seek*.76));
 for(let side=0;side<2;side++){
  const sign=2*side-1,k=feelers+8*side;
  // Independent scapes pivot while the flexible tips sweep the next anther.
  const a=seek*(side?1.37:1.12)+sign*1.61;
  const sweep=sin(a)+.32*cos(2.41*a),fan=feed*(5+8*cos(.77*a));
  put(k,-94,8,sign*10,shape.c,shape.s);
  put(k+2,-108,26+feed*(-7+3*sweep),sign*21);
  put(k+4,-121,24+feed*(-19+6*sweep),sign*(35+fan));
  put(k+6,-134+feed*(7+5*cos(a)),11+feed*(-26+12*sweep),sign*(39+fan));
  for(let l=0;l<3;l++){
   const n=2*l+side,j=10*n;
   // Forelegs reach first. During liftoff the wings open before release.
   const delay=(leaving?2-l:l)*.115;
   const reach=smooth((f-delay)/.69);
   const grasp=smooth((f-delay-.21)/.47);
   const stretch=sin(PI*reach);
   const cycle=(t*(.98+.115*variation)+seed*.713+.5*((l+side)%2)+l*.046)%1;
   const swing=clamp(cycle/.26);
   const lift=sin(PI*swing)**2*feed;
   const shift=(smooth(swing)-smooth((cycle-.26)/.74)-.5)*feed;
   rig.load[n]=grasp*(1-lift);
   const dir=l===0?-1:1;
   const ax=hipX[l],ay=-8,az=14;
   const ex=lerp(flyingFoot[l]+dir*7,toes[l]+sign*(3+l)+shift*11+variation*3,reach)+dir*stretch*6;
   const ey=lerp(-46,sole[l]+(pitch+.3)*toes[l]*.62+lift*12,reach)-stretch*8;
   const ez=lerp(30+4*l,spread[l]+4*sin(seed+sign*2+l)-5*lift,reach)+stretch*8;
   const dx=ex-dir*(7-3*grasp),dy=ey+lerp(-3,5,grasp),dz=ez+grasp*3;
   const cx=lerp(flyingAnkle[l],dx-dir*(12+3*l),reach);
   const cy=lerp(-44,dy+10+2*l,reach),cz=lerp(33+l*4,dz-7,reach);
   // Two-bone inverse kinematics in a plane through the ankle. Project a
   // preferred knee direction perpendicular to the leg before bending.
   const ux=cx-ax,uy=cy-ay,uz=cz-az,len2=ux*ux+uy*uy+uz*uz;
   const ang=(upper[l]**2-lower[l]**2+len2)/(2*len2);
   const vx=l===0?-.24:l===1?.74:1,vy=l===0?-.79:.34,vz=l===0?-.26:.48;
   const dot=(ux*vx+uy*vy+uz*vz)/len2;
   const nx=vx-dot*ux,ny=vy-dot*uy,nz=vz-dot*uz;
   const bend=sqrt(Math.max(0,upper[l]**2-ang*ang*len2)/Math.max(.001,nx*nx+ny*ny+nz*nz));
   const bx=lerp(flyingKnee[l],ax+ang*ux+bend*nx,reach);
   const by=lerp(l===0?-28:l===1?-30:-27,ay+ang*uy+bend*ny,reach);
   const bz=lerp(27+l*3,az+ang*uz+bend*nz,reach);
   put(j,ax,ay,sign*az);put(j+2,bx,by,sign*bz);
   put(j+4,cx,cy,sign*cz);put(j+6,dx,dy,sign*dz);put(j+8,ex,ey,sign*ez);
  }
 }
 return rig;
}
// Pixel offsets from the body centre. Feet run fore to hind, far side first.
// Reuse 'out' across frames. Pressure falls to zero when a foot lifts.
function contact(out,lengthPx,yaw,pitch,t,landed=1,pollen=0,seed=0){
 const r=skeleton(yaw,pitch,t,clamp(landed),pollen,seed),m=r.xy;
 const scale=lengthPx/200,flip=cos(yaw)<0?-1:1;
 const a=scale*cos(pitch*r.c),b=scale*sin(pitch*r.c);
 const px=k=>flip*(a*m[k]-b*m[k+1]),py=k=>b*m[k]+a*m[k+1];
 out.headX=px(head);out.headY=py(head);
 out.mouthX=px(mouth);out.mouthY=py(mouth);
 out.tipX=px(tip);out.tipY=py(tip);
 out.probeWeight=r.feed;
 const feet=out.feet||(out.feet=new Float32Array(12));
 const load=out.footWeight||(out.footWeight=new Float32Array(6));
 for(let n=0;n<6;n++){
  feet[2*n]=px(n*10+8);feet[2*n+1]=py(n*10+8);load[n]=r.load[n];
 }
 return out;
}
function paintContact(ctx,r,alpha,pollen){
 const m=r.xy,f=r.fold,active=1-f;
 const phase=r.t*(24+2.1*sin(r.seed*47))+r.seed*12.8;
 const stroke=sin(phase)*active;
 const smallMove=f*(.9*sin(r.t*5+r.seed)+2.6*sin(r.t*3.1+r.seed)**12);
 function trace(w,color){ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()}
 function legs(side){
  // Batch the three matching segments on one side into one path per layer.
  const n=10*side;
  ctx.beginPath();
  for(let j=n;j<60;j+=20){
   ctx.moveTo(m[j],m[j+1]);ctx.lineTo(m[j+2],m[j+3]);ctx.lineTo(m[j+4],m[j+5]);
  }
  trace(6.8,side?'#422514':'#422314');
  trace(3,side?'#ad6121':'#84491f');
  ctx.beginPath();
  for(let j=n;j<60;j+=20){
   ctx.moveTo(m[j+4],m[j+5]);ctx.lineTo(m[j+6],m[j+7]);ctx.lineTo(m[j+8],m[j+9]);
  }
  trace(3.8,side?'#7c3e11':'#5b2d14');
  const k=feelers+side*8;
  ctx.beginPath();ctx.moveTo(m[k],m[k+1]);
  ctx.bezierCurveTo(m[k+2],m[k+3],m[k+4],m[k+5],m[k+6],m[k+7]);
  trace(3,side?'#b97032':'#95532a');
  if(pollen>.01){
   const size=(side?13:10)*sqrt(clamp(pollen)),j=n+40;
   const x=lerp(m[j+2],m[j+4],.78),y=lerp(m[j+3],m[j+5],.78);
   ctx.drawImage(grain,x-size,y-size,size*2,size*2);
  }
 }
 function wings(sign){
  const far=sign<0,hx=-33*r.c+sign*15*r.s,hy=-28*ct+(33*r.s+sign*15*r.c)*st;
  const span=sign*lerp(far?92:90-14*stroke,9+smallMove,f);
  const reach=lerp(far?83:102+14*cos(phase),123,f);
  const dx=reach*r.c+span*r.s;
  const dy=-lerp(far?72:67+28*stroke,-9+smallMove,f)*ct+(-reach*r.s+span*r.c)*st;
  ctx.save();ctx.translate(hx,hy);ctx.rotate(Math.atan2(dy,dx));
  ctx.scale(Math.max(1,Math.hypot(dx,dy))/144,(dx<0?-1:1)*(far?.72:.78+.1*stroke-.19*f));
  if(active>.02){ctx.globalAlpha=alpha*(far?.85:.9)*active;ctx.drawImage(sweep,-5,-99)}
  ctx.globalAlpha=alpha*(far?.32+.3*f:.5+.34*f+.09*stroke);
  ctx.drawImage(wingImage,-1,-26);
  ctx.restore();
 }
 ctx.lineCap=ctx.lineJoin='round';
 legs(0);wings(-1);
 const pose=poses[r.i];
 if(!pose.body){
  const tile=canvas(112,70);
  tile.getContext('2d').drawImage(atlas,r.i%6*112,Math.floor(r.i/6)*70,112,70,0,0,112,70);
  pose.body=tile.transferToImageBitmap?tile.transferToImageBitmap():tile;
 }
 ctx.drawImage(pose.body,-112,-70,224,140);
 ctx.beginPath();ctx.moveTo(m[mouth],m[mouth+1]);ctx.lineTo(m[joint],m[joint+1]);trace(4.3,'#6b340e');
 ctx.beginPath();ctx.moveTo(m[joint],m[joint+1]);ctx.lineTo(m[tip],m[tip+1]);trace(2.8,'#be6e23');
 legs(1);wings(1);
}
root.drawHoneybee=function(ctx,x,y,lengthPx,yaw,pitch,time,landed=0,pollen=0,seed=0,touchdown=landed){
 if(!(lengthPx>.6)||!atlas?.naturalWidth||!atlas.complete)return;
 if(!wingImage)makeWings();
 const flip=cos(yaw)<0?-1:1;
 // Fold into the atlas' [-90°,90°] azimuth range. The head points left at 0.
 const angle=Math.asin(sin(yaw)), i=16+Math.round(angle*32/PI);
 const {c,s,hinge,basket,rest}=poses[i], f=clamp(landed), scale=lengthPx/200;
 if(touchdown>.001){
  const rig=skeleton(yaw,pitch,time,clamp(touchdown),pollen,seed);
  ctx.save();ctx.translate(x,y);ctx.scale(flip*scale,scale);ctx.rotate(pitch*rig.c);
  paintContact(ctx,rig,ctx.globalAlpha,pollen);ctx.restore();return;
 }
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
root.drawHoneybee.contact=contact;
root.drawHoneybee.load=loadAtlas;
})(window);
