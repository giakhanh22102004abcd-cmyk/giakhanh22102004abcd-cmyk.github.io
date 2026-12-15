/* Local orthographic bee renderer. Geometry in head-to-tip units of 200.
   Cache body surfaces by bearing; articulate legs and both wing pairs live. */
(function(root){
'use strict';
const PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs,
  clamp=v=>Math.max(0,Math.min(1,v)), lerp=(a,b,t)=>a+(b-a)*t;
const tilt=.235, st=sin(tilt),ct=cos(tilt), frames=new Map();
function canvas(w,h){
 const a=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
 a.width=w;a.height=h;return a
}
const anatomy=[
 // x,y,z and three radii. +z is the insect's left side, +x toward the tail.
 [33,2,0,41,32,32,0],[-25,6,0,36,33,34,1],
 [-76,-1,0,24,29,27,2],[-83,3,-21,13,21,10,3],[-83,3,21,13,21,10,3],
 [-98,-4,0,5,10,11,4],[-89,-22,0,9,5,9,4],
 [47,0,0,38,30,30,0],[63,-2,0,30,25,25,0],[79,-6,0,20,17,17,0],[92,-10,0,10,9,9,0]
];
function body(index){
 if(frames.has(index))return frames.get(index);
 const a=index*PI/32,s=sin(a),c=cos(a),W=224,H=140,X=W/2,Y=H/2;
 const surf=canvas(W,H),ctx=surf.getContext('2d'),img=ctx.createImageData(W,H),pix=img.data,
   depth=new Float32Array(W*H).fill(-1e5);
 let rng=21230;
 const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 const dx=-s*ct,dy=st,dz=c*ct;
 // Orthographic ray / quadric intersection, keeping the foremost surface.
 for(const [x,y,z,rx,ry,rz,k] of anatomy){
  const u=X+x*c+z*s,v=Y-y*ct+(-x*s+z*c)*st,d=(-x*s+z*c)*ct+y*st,
   rr=Math.max(rx,ry,rz)+1,xx=1/(rx*rx),yy=1/(ry*ry),zz=1/(rz*rz),
   A=xx*dx*dx+yy*dy*dy+zz*dz*dz;
  for(let j=Math.max(0,Math.floor(v-rr));j<Math.min(H,v+rr);j++)
   for(let i=Math.max(0,Math.floor(u-rr));i<Math.min(W,u+rr);i++){
    const U=i-u,V=j-v,ax=U*c-V*s*st,ay=-V*ct,az=U*s+V*c*st,
     B=ax*xx*dx+ay*yy*dy+az*zz*dz,C=ax*ax*xx+ay*ay*yy+az*az*zz-1,D=B*B-A*C;
    if(D<0) continue;
    const t=(-B+sqrt(D))/A,b=j*W+i;
    if(t+d<depth[b])continue;
    const lx=ax+t*dx,ly=ay+t*dy,lz=az+t*dz;
    const gx=lx*xx,gy=ly*yy,gz=lz*zz,q=1/sqrt(gx*gx+gy*gy+gz*gz),
     nx=(gx*c+gz*s)*q,ny=(gy*ct+(gx*s-gz*c)*st)*q,nz=(gx*dx+gy*dy+gz*dz)*q;
    const lit=clamp(.05-.37*nx+.85*ny+.46*nz),
     spec=Math.pow(clamp(-.32*nx+.54*ny+.7784*nz),k===3?60:28),
     edge=(1-clamp(nz))**2, rim=edge*clamp(.3+ny*.84+nx*.45),
     blue=edge*clamp(.16-ny*.9-nx*.32),r=random();
    let R,G,Bb;
    if(k===0){
     // Interlocking lamellae curve round the abdomen at each segment.
     const w=(lx+x-46)/56,ang=Math.asin(Math.min(.9999,Math.max(-.9999,w)));
     const p=(ang+w*.8)*1.65+.72+ly*.009+r*.05+.15*(ly/ry)**2;
     const cycle=p-Math.floor(p);
     const gold=clamp((cycle-.42-.11*w)*14)*clamp((.96-cycle)*20)*clamp((.79-w)*7);
     const line=cycle>.88&&cycle<.95?1:0;
     R=42+gold*210+line*31;G=26+gold*122+line*44;Bb=22+gold*13+line*29;
    }else if(k===1){
     R=201+r*52;G=100+r*66;Bb=14+r*32;
    }else if(k===2){
     const gold=.29+.45*clamp(ly/14)+r*.2;
     R=181*gold;G=105*gold;Bb=33*gold;
    }else if(k===3){R=16;G=13;Bb=19}
    else{R=55;G=32;Bb=15}
    let bright=(.36+lit*.85)*(k===3?1:.85+r*.29);
    if(k===0)bright*=.83+.19*clamp((ly+12)*.045);
    const sheen=k===3?58*Math.pow(clamp(.05*nx+.74*ny+.67*nz),7):0;
    const shine=spec*(k===3?350:k===1?39:88)+sheen;
    const m=4*b;
    pix[m]=R*bright+shine+rim*222+blue*73;
    pix[m+1]=G*bright+shine*.95+rim*167+blue*136;
    pix[m+2]=Bb*bright+shine*.92+rim*83+blue*157;
    pix[m+3]=255;depth[b]=t+d;
   }
 }
 // Individually lit, depth-tested hairs anchored to the surface.
 for(const [x,y,z,rx,ry,rz,k] of anatomy.slice(0,3)){
  for(let i=0;i<[3200,6900,1750][k];i++){
   const vy=random()*2-1,th=random()*TAU,r=sqrt(1-vy*vy),vx=r*cos(th),vz=r*sin(th);
   const px=x+rx*vx,py=y+ry*vy,pz=z+rz*vz,
    uu=px*c+pz*s,vv=-px*s+pz*c,
    u=uu+X,v=Y-py*ct+vv*st,d=vv*ct+py*st,
    h=random(),len=(.35+.65*random())*[3.2,8.7,4][k],
    ex=vx*.78+.32+.5*(random()-.5),ey=vy*.85-.2+.5*(random()-.5),ez=vz+.4*(random()-.5),
    ax=ex*c+ez*s,az=-ex*s+ez*c,ay=-ey*ct+az*st,ad=az*ct+ey*st,
    L=.35+.85*clamp(.47+.83*vy-.22*ax)+.45*clamp(1-abs(ad));
   const bright=(k===0?.72:k===2?.61:.91)*L*(.51+.70*h);
   const red=245*bright,green=(117+h*63)*bright,blue=(28+h*59)*bright;
   for(let n=0;n<len;n++){
    const tx=Math.round(u+ax*n),ty=Math.round(v+ay*n);
    if(tx<0||tx>=W||ty<0||ty>=H)continue;
    const j=ty*W+tx;
    if(depth[j]>d+ad*n+1.1)continue;
    const m=j*4,f=(1-n/len*.65)*(k===0?.26:.6);
    const p=pix[m+3]?f:1;
    pix[m]=lerp(pix[m],red,p);pix[m+1]=lerp(pix[m+1],green,p);pix[m+2]=lerp(pix[m+2],blue,p);
    pix[m+3]=Math.max(pix[m+3],255*f);
   }
  }
 }
 ctx.putImageData(img,0,0);frames.set(index,surf);return surf
}
let wingImage, warming=false;
function warmCache(){
 if(warming || typeof requestIdleCallback!=='function')return;
 warming=true;
 let turn=0;
 function step(deadline){
  if(turn>32 || frames.size===33)return;
  if(deadline.timeRemaining()>=6){
   const index=(turn%2===0?-1:1)*Math.ceil(turn/2);turn++;
   body(index);
  }
  requestIdleCallback(step)
 }
 requestIdleCallback(step)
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
 warmCache();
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
 ctx.drawImage(body(Math.round(angle*32/PI)),-112,-70);
 limbs(1);antenna(1);wings(1);
 ctx.restore()
}
})(window);
