/* Independent anatomical illustration. The geometry is procedural, not from a scan. */
(() => {
'use strict';
const {PI,cos,sin,abs,min,max,sqrt,exp,floor,pow}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),gauss=x=>exp(-x*x);
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
let cached=null;
function createAnatomy(){
  let seed=1259;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const count=158000,xyz=new Float32Array(count*3),norm=new Float32Array(count*3),rgb=new Float32Array(count*3),idx=new Uint32Array(count*6);
  let n=0,q=0; const vessels=[],corticalStart=[];
  function mesh(rows,cols,point,sign,close=true){
    const start=n;
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      let p=point(i/rows,j/cols),k=3*n++;
      xyz[k]=p[0];xyz[k+1]=p[1];xyz[k+2]=p[2];rgb[k]=p[3];rgb[k+1]=p[4];rgb[k+2]=p[5];
    }
    const row=cols+1;
    // Smooth the inner walls of narrow folds before differentiating the mesh.
    if(!close){
      const copy=xyz.slice(3*start,3*n);
      const before=rgb.slice(3*start,3*n);
      for(let i=1;i<rows;i++)for(let j=1;j<cols;j++){
        const k=3*(row*i+j),a=k+start*3;
        for(let m=0;m<3;m++){
          const o=k+m;
          xyz[a+m]=copy[o]*.34+.12*(copy[o-3]+copy[o+3]+copy[o-row*3]+copy[o+row*3])+.045*(copy[o-3-row*3]+copy[o+3-row*3]+copy[o-3+row*3]+copy[o+3+row*3]);
          rgb[a+m]=before[o]*.5+.125*(before[o-3]+before[o+3]+before[o-row*3]+before[o+row*3]);
        }
      }
    }
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      let a=start+i*row+j,k=a*3;
      if(i<rows&&j<cols){
        idx[q++]=a;idx[q++]=sign>0?a+1:a+row;idx[q++]=sign>0?a+row:a+1;
        idx[q++]=sign>0?a+row:a+1;idx[q++]=sign>0?a+1:a+row;idx[q++]=a+row+1;
      }
      let u=k+(j<cols?3:close?3-3*cols:0),v=k-(j?3:close?3-3*cols:0),
          w=k+(i<rows?row*3:0),l=k-(i?row*3:0);
      if((i===0||i===rows)&&close){u+=i?-row*3:row*3;v+=i?-row*3:row*3}
      let ax=xyz[u]-xyz[v],ay=xyz[u+1]-xyz[v+1],az=xyz[u+2]-xyz[v+2],
          bx=xyz[w]-xyz[l],by=xyz[w+1]-xyz[l+1],bz=xyz[w+2]-xyz[l+2];
      let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
      const s=sign/sqrt(x*x+y*y+z*z+1e-20);
      norm[k]=x*s;norm[k+1]=y*s;norm[k+2]=z*s;
    }
  }
  // Tessellate a folded cortical mantle independently on each side.
  for(const side of [1,-1]){
    const sites=[];
    for(let i=0;i<72;i++){
      const z=(i+.2+random()*.55)/72,r=sqrt(1-z*z),a=i*2.399963+random()*.18;
      sites.push([r*cos(a)*3.13,r*sin(a)*2.12,z*2.26]);
    }
    function cortex(X,Y,Z){
      let x=X*3.13,y=Y*2.12,z=Z*2.26;
      const upper=smooth((y+.4)*1.1),f=side*.28;
      let a=x+.172*sin(3.17*y+1.27*x+z+f)+.099*sin(4.8*z-2.7*y+x*3.21)+.048*sin(8*y-3.5*x+4*z);
      let b=y+.175*sin(x*2.93+z*2.16-f)+.106*cos(4.95*x-3.8*z+y*2.42)+.038*sin(9*x-3*y-3*z);
      let c=z+.21*cos(x*2.87+y*2.67)+.087*sin(y*5.4-z*2.7+x*2.6)+.036*cos(8*x-7*y+z);
      let d=1e5,e=1e5;
      for(const p of sites){
        let dx=a-p[0],dy=b-p[1],dz=c-p[2],v=dx*dx+dy*dy+dz*dz;
        if(v<d){e=d;d=v}else if(v<e)e=v;
      }
      const sylvian=y+.72-.19*x-.09*sin(x*2+1.5)+.044*sin(5*x+2*y);
      const lateral=abs(sylvian)+.78*max(0,x-1.26,-1.76-x)+max(0,1.22-z);
      const central=abs(x+.21-.28*y+.09*sin(4*y-.89*z)+.055*sin(y*6+2.5*z))+1.32*max(0,-.09-y);
      const primary=min(central,lateral*.81);
      const fold=(sqrt(e)-sqrt(d))*.54;
      const small=.038*cos(x*3+y*2+z)*sin(3*y-4*z)+.012*sin(x*8+5*z-6*y);
      const g=1/sqrt(1+(fold/.071)**2);
      const major=1/sqrt(1+(primary/.09)**2);
      const midline=gauss(z/.179);
      const smallCrease=gauss((sin(a*3.83+1.31*b+1.62*c)+.56*sin(b*3.55-1.34*a+2*c)+.42*cos(3*a-1.65*c-1.78*b))/.285)*(1-g)*smooth(.52+.42*cos(2*b+.7*z)+.35*sin(a*2.5+z*.5));
      const depth=.225*g+.258*major*(1-.56*g)+midline*.226+small+.105*smallCrease+.006*sin(13*x+11*y+7*z)*cos(14*y-5*z+15*x)+.004*cos(x*33-7*z)*sin(y*29+19*z);
      const ao=1-.735*g**1.6-.42*major**1.8-.33*midline-.33*smallCrease;
      const basal=smooth(-Y*1.13);
      let px=x*(1.035-.035*X*X)-X*depth+.21*Y+.06*Y*Y;
      let py=.45+y*(.98-.046*X)-.198*X-.264*X*X-Y*depth;
      py+=basal*(.688*gauss((X+.68)/.36)+.695*gauss((X-.61)/.42)+.126*(1-Z));
      let pz=side*(.012+z*(.997+.101*X-.055*Y)-Z*depth);
      const warmth=(.82+.14*upper+.036*sin(a*6+z*4)+.024*sin(b*7-x*3)+.016*cos(b*31+a*36-c*10)*sin(c*53-b*18)+.012*sin(a*83-b*134+c*78))*(1-.23*basal);
      let l=clamp(ao,.14,1)*warmth;
      return [px,py,pz,210*l+28,170*l-8*g,149*l-7*g];
    }
    corticalStart.push(n);
    mesh(214,255,(u,v)=>{
      let a=u*PI,b=v*PI;
      return cortex(-cos(a),sin(a)*cos(b),sin(a)*sin(b));
    },side,false);
    // A branching web of thin pial vessels follows the three-dimensional cortex.
    function vessel(width,blue,knots){
      const last=knots.length-1;
      for(let h=0;h<last;h++){
        const a=knots[max(0,h-1)],b=knots[h],c=knots[h+1],d=knots[min(last,h+2)];
        if(width>.0066&&h>0&&h<last-1&&h%2===1){
          for(const direction of [-1,1]){
            let ax=(c[0]-b[0]),ay=(c[1]-b[1]);
            const den=.15/max(.06,sqrt(ax*ax+ay*ay));
            ax*=den;ay*=den;
            let branch=[b],px=b[0],py=b[1],dx=(ax*.31-direction*ay*.68),dy=(ay*.31+direction*ax*.68);
            for(let j=0;j<4;j++){
              px+=dx*.58+.035*sin(21*px+27*py);
              py+=dy*.58+.035*sin(31*px-15*py);
              branch.push([px,py]);
            }
            vessel(width*.42*(1-h/last*.38),blue,branch);
          }
        }
        const N=Math.ceil(368*sqrt((b[0]-c[0])**2+(b[1]-c[1])**2));
        for(let i=0;i<N;i++){
          const u=i/N;
          const interp=k=>b[k]+.5*u*((c[k]-a[k])+u*((2*a[k]-5*b[k]+4*c[k]-d[k])+u*(3*(b[k]-c[k])-a[k]+d[k])));
          let tx=interp(0),ty=interp(1);
          const px=tx+.023*sin(13*ty+6*tx+side)+.008*cos(25*tx-23*ty)+.004*sin(53*ty+34*tx);
          const py=ty+.019*cos(15*tx-3*ty+side)+.008*sin(25*tx+24*ty)+.005*sin(57*tx-31*ty);
          const pt=cortex(sin(px),cos(px)*sin(py),cos(px)*cos(py));
          vessels.push(pt[0],pt[1],pt[2],width*pow(1-(h+u)/last,.62)*(blue?-1:1));
        }
      }
    }
    vessel(.018,0,[[-.69,-.55],[-.5,-.48],[-.38,-.39],[-.15,-.335],[.01,-.29],[.26,-.22],[.39,-.17],[.52,-.24],[.72,-.12],[1.15,-.18]]);
    vessel(.012,0,[[-.38,-.39],[-.36,-.13],[-.47,.09],[-.54,.27],[-.68,.43],[-.74,.85]]);
    vessel(.008,0,[[-.47,.09],[-.61,.065],[-.81,.2],[-.96,.36],[-1.27,.4]]);
    vessel(.013,0,[[-.15,-.335],[-.13,-.089],[-.195,.18],[-.13,.39],[-.22,.64],[-.2,1.18]]);
    vessel(.0075,0,[[-.195,.18],[-.32,.29],[-.35,.55],[-.55,.83]]);
    vessel(.012,0,[[.01,-.29],[.043,-.18],[.02,.068],[.135,.255],[.127,.38],[.26,.68],[.24,.98],[.32,1.4]]);
    vessel(.008,0,[[.135,.255],[.265,.279],[.44,.49],[.51,.83]]);
    vessel(.01,0,[[.26,-.22],[.256,-.063],[.46,.09],[.55,.195],[.82,.23],[1.15,.46]]);
    vessel(.009,0,[[.39,-.17],[.43,-.36],[.68,-.49],[.72,-.62],[.94,-.79]]);
    vessel(.008,0,[[.01,-.29],[.1,-.49],[.036,-.68],[.15,-.995]]);
    vessel(.008,0,[[-.5,-.48],[-.71,-.36],[-.84,-.08],[-1.16,.05]]);
    vessel(.015,1,[[-.107,1.52],[-.03,1.24],[-.081,1.04],[-.035,.8],[-.071,.615],[.018,.45],[-.075,.21],[-.039,-.13]]);
    vessel(.009,1,[[-.035,.8],[-.33,.913],[-.43,.75],[-.49,.41]]);
    vessel(.011,1,[[.569,1.46],[.579,1.08],[.443,.85],[.414,.63],[.308,.51],[.38,.29],[.329,.05]]);
    vessel(.008,1,[[.443,.85],[.643,.69],[.83,.662],[.89,.4],[1.23,.25]]);
    vessel(.012,1,[[-.693,1.5],[-.658,1.111],[-.922,.789],[-.957,.516],[-1.17,.34],[-1.25,-.2]]);
    vessel(.01,1,[[1.25,-.73],[1.12,-.62],[.87,-.55],[.765,-.302],[.51,-.417],[.22,-.33]]);
    // Thin longitudinal folds of the cerebellar hemispheres.
    mesh(108,142,(u,v)=>{
      let a=u*PI,b=v*2*PI,X=sin(a)*cos(b),Y=cos(a),Z=sin(a)*sin(b);
      const t=Y+.065*sin(3*X+Z*6)+.083*X+.114*cos(4*Z+X)+.046*sin(3*X-Z*2.22)+.018*sin(X*11+5*Z+Y*3);
      const sulcus=pow(.5+.5*cos(62*t),3),fold=.035*sulcus+.11*gauss((t+.088)/.081)+.046*gauss((t-.43)/.057)+.143*gauss((t+.61)/.156)+.046*sin(4.4*X+3.2*Z)*cos(5.2*Y-3.9*X);
      const l=(1-.48*sulcus)*(.706-.125*Y-.15*gauss((t+.076)/.078)-.156*gauss((t+.598)/.15));
      return [1.285+X*(1.115-fold)-.078*Y,-1.144+Y*(.726-fold)+.158*X,side*(.59+Z*(.893-fold)),224*l+14,156*l+5,131*l+14];
    },side);
  }
  // The fissure has a dark floor that joins the two independently folded banks.
  for(const j of [0,255]){
    const start=n;
    for(let i=0;i<=214;i++){
      for(const base of corticalStart){
        const k=(base+i*256+j)*3,m=n*3;n++;
        xyz[m]=xyz[k];xyz[m+1]=xyz[k+1];xyz[m+2]=xyz[k+2];
        norm[m]=norm[k];norm[m+1]=norm[k+1];norm[m+2]=norm[k+2];
        rgb[m]=42;rgb[m+1]=16;rgb[m+2]=11;
      }
      if(i<214){
        const k=start+2*i;
        for(const tri of [k,k+1,k+2,k+2,k+1,k+3,k+2,k+1,k,k+3,k+1,k+2])idx[q++]=tri;
      }
    }
  }
  mesh(72,60,(u,v)=>{
    const a=2*PI*v,Y=2.11*u-2.495;
    const width=.174+.109*u+.294*gauss((u-.558)/.145)+.124*gauss((u-.868)/.183);
    const ribs=.005*sin(13*a+.2*Y)+.01*sin(18*a-2*Y)+.014*cos(7*a+5*u);
    const lum=(.7+.14*sin(PI*u)-.32*u-.08*cos(12*a))*(1-.3*gauss((u-.32)/.02));
    return [.681-.797*u+(width+ribs)*cos(a),Y,1.13*(width+ribs)*sin(a),244*lum+18,187*lum+12,147*lum+13];
  },-1);
  mesh(8,60,(u,v)=>{
    const a=2*PI*v;
    return [.681+.18*u*cos(a),-2.491,.20*u*sin(a),126+44*u,83+54*u,66+44*u];
  },-1);
  return {n,q,xyz,norm,rgb,idx,vessels:new Float32Array(vessels)};
}
function renderer(canvas){
 const {n,q,xyz,norm,rgb,idx,vessels}=cached||(cached=createAnatomy());
 const ctx=canvas.getContext('2d',{alpha:true});
 let w=0,h=0,img,zbuf;
 const projected=new Float32Array(6*n);
 return (yaw,tilt)=>{
  if(canvas.width!==w||canvas.height!==h){
    w=canvas.width;h=canvas.height;img=ctx.createImageData(w,h);zbuf=new Float32Array(w*h);
  }
  const pix=img.data,scale=min(w/7.22,h/(6.04+abs(sin(tilt))*(.29+1.12*abs(sin(yaw)))));
  pix.fill(0);zbuf.fill(-1e4);
  const c=cos(yaw),s=sin(yaw),t=cos(tilt),v=sin(tilt);
  const p=projected;
  for(let i=0;i<n*3;i+=3){
    let X=xyz[i],Y=xyz[i+1],Z=xyz[i+2],D=Z*c-X*s;
    let j=i*2,depth=D*t+Y*v,r=scale*18/(18-depth);
    p[j]=w*.5+(X*c+Z*s)*r;p[j+1]=h*.504+(D*v-Y*t)*r;p[j+2]=depth;
    let nx=norm[i],ny=norm[i+1],nz=norm[i+2],nd=nz*c-nx*s;
    let x=nx*c+nz*s,y=ny*t-nd*v,z=nd*t+ny*v;
    let diff=clamp((.34-.44*x+.755*y+.48*z)*.78);
    let spec=max(0,-.26*x+.424*y+.865*z);spec*=spec;spec*=spec;spec*=spec;
    let shine=spec*9+spec*spec*spec*spec*54;
    let rim=clamp(.88*x+.28*y-.34*z);rim*=rim;
    const light=(.471+.635*diff+.067*y)*(.81+.19*clamp(depth*.36+.55));
    p[j+3]=rgb[i]*(light+.045)+shine+rim*25;
    p[j+4]=rgb[i+1]*light+shine+rim*89;
    p[j+5]=rgb[i+2]*(light+.025)+shine+rim*119;
  }
  for(let i=0;i<q;i+=3){
    let a=idx[i]*6,b=idx[i+1]*6,k=idx[i+2]*6;
    let x=p[a],y=p[a+1],bx=p[b]-x,by=p[b+1]-y,kx=p[k]-x,ky=p[k+1]-y;
    let det=bx*ky-by*kx;if(det>=-1e-6)continue;
    let x0=max(0,Math.ceil(x+min(0,bx,kx))),x1=min(w-1,floor(x+max(0,bx,kx)));
    let y0=max(0,Math.ceil(y+min(0,by,ky))),y1=min(h-1,floor(y+max(0,by,ky)));
    const du=ky/det,dv=-by/det;
    for(let yy=y0;yy<=y1;yy++){
      let index=yy*w+x0,u=(x0-x)*du-(yy-y)*kx/det,v=(x0-x)*dv+(yy-y)*bx/det;
      for(let xx=x0;xx<=x1;xx++,u+=du,v+=dv,index++){
        let m=1-u-v;if(u<0||v<0||m<0)continue;
        let d=m*p[a+2]+u*p[b+2]+v*p[k+2];
        if(d<=zbuf[index])continue;zbuf[index]=d;
        let o=index*4;
        pix[o]=m*p[a+3]+u*p[b+3]+v*p[k+3];
        pix[o+1]=m*p[a+4]+u*p[b+4]+v*p[k+4];
        pix[o+2]=m*p[a+5]+u*p[b+5]+v*p[k+5];pix[o+3]=255;
      }
    }
  }
  // Blend subpixel vessels after depth-testing them against the tissue.
  for(let i=0;i<vessels.length;i+=4){
    const X=vessels[i],Y=vessels[i+1],Z=vessels[i+2],D=Z*c-X*s;
    const z=D*t+Y*v,r=scale*18/(18-z),x=w*.5+(X*c+Z*s)*r,y=h*.504+(D*v-Y*t)*r;
    const radius=r*abs(vessels[i+3]),vein=vessels[i+3]<0;
    let l=max(0,Math.ceil(x-radius-.35)),rr=min(w-1,floor(x+radius+.35));
    let o=max(0,Math.ceil(y-radius-.35)),b=min(h-1,floor(y+radius+.35));
    for(let j=o;j<=b;j++)for(let k=l;k<=rr;k++){
      const n=j*w+k,d=z-zbuf[n];
      if(d<-.027||d>.054)continue;
      let a=clamp(.4+radius-sqrt((j-y)**2+(k-x)**2))*min(1,radius*2)*.207;
      const m=4*n;
      pix[m]*=1-a*(vein?.59:.155);pix[m+1]*=1-a*(vein?.44:.81);pix[m+2]*=1-a*(vein?.178:.694);
    }
  }
  // Short-range ambient contact shadows, based on visible relief.
  const kernel=new Int32Array(10);
  for(let a=0;a<10;a++){
    const radius=(.045+.009*a)*scale;
    kernel[a]=Math.round(cos(a*2.4)*radius)+Math.round(sin(a*2.4)*radius)*w;
  }
  for(let k=0;k<zbuf.length;k++){
    const z=zbuf[k];if(z<-100)continue;
    let occlusion=0;
    for(let j=0;j<10;j++){
      const delta=zbuf[k+kernel[j]]-z;
      if(delta>.042&&delta<1.25)occlusion+=min(1,(delta-.042)*12)*(1-delta*.69);
    }
    const j=k*4;const shade=1.036-.048*occlusion;
    pix[j]*=shade;pix[j+1]*=shade;pix[j+2]*=shade;
  }
  ctx.putImageData(img,0,0);
 }
}
window.mountBrain=function(canvas,motionBoolean){
 if(motionBoolean==null)motionBoolean=!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const home=-.295,level=.159,render=renderer(canvas);
 let playing=!!motionBoolean,alive=true,drag=null,current=true,dirty=true,handle=0,last=0,w=0,h=0,pausedUntil=0,yaw=home,tilt=level;
 const lowPower=(window.navigator?.hardwareConcurrency||8)<6||(window.navigator?.deviceMemory||8)<4;
 const previous=[canvas.style.touchAction,canvas.style.cursor];
 canvas.style.touchAction='none';canvas.style.cursor='grab';
 const draw=()=>{render(yaw,tilt);dirty=false};
 function schedule(){if(!handle&&alive&&current&&w&&h&&!document.hidden)handle=requestAnimationFrame(frame)}
 function frame(now){
  handle=0;
  if(!alive||!current||!w||!h||document.hidden)return;
  if(playing&&!drag&&now>=pausedUntil&&now-last>=(lowPower?100:64)){
    const dt=last?min(.12,(now-last)/1000):0;
    last=now;yaw+=dt*.062;dirty=true;
  }
  if(dirty)draw();
  if(playing&&!drag)schedule();
 }
 function invalidate(){dirty=true;schedule()}
 function resize(){
  if(!alive)return;
  const dpr=min(clamp(window.devicePixelRatio||1,1,2),(lowPower?660:920)/(canvas.clientWidth||1),(lowPower?505:680)/(canvas.clientHeight||1)),nw=Math.round(canvas.clientWidth*dpr),nh=Math.round(canvas.clientHeight*dpr);
  if(nw===w&&nh===h)return;
  w=nw;h=nh;
  if(w&&h){canvas.width=w;canvas.height=h;invalidate()}
 }
 function start(e){
  if(e.button!==0||drag)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.style.cursor='grabbing';canvas.setPointerCapture(e.pointerId);
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  yaw+=(e.clientX-drag.x)*4/max(200,canvas.clientWidth);
  tilt=clamp(tilt+(e.clientY-drag.y)*1.65/max(200,canvas.clientHeight),-.78,1.46);
  drag.x=e.clientX;drag.y=e.clientY;invalidate();
 }
 function end(e){
  if(!drag||drag.id!==e.pointerId)return;
  drag=null;canvas.style.cursor='grab';pausedUntil=performance.now()+1400;schedule();
 }
 const listeners={pointerdown:start,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
 for(const type in listeners)canvas.addEventListener(type,listeners[type]);
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(canvas);
 const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  current=entries[entries.length-1].isIntersecting;
  if(current){resize();invalidate()}
 }):null;
 io?.observe(canvas);
 document.addEventListener('visibilitychange',invalidate);window.addEventListener('resize',resize);
 resize();
 return {
  destroy(){
   if(!alive)return;
   alive=false;cancelAnimationFrame(handle);ro?.disconnect();io?.disconnect();
   for(const type in listeners)canvas.removeEventListener(type,listeners[type]);
   document.removeEventListener('visibilitychange',invalidate);window.removeEventListener('resize',resize);
   [canvas.style.touchAction,canvas.style.cursor]=previous;
   canvas.getContext('2d').clearRect(0,0,w,h);
  },
  setMotion(value){playing=!!value;last=0;invalidate()},
  rotate(radians){if(!Number.isFinite(radians))return;yaw+=radians;pausedUntil=performance.now()+1900;invalidate()},
  reset(){yaw=home;tilt=level;pausedUntil=performance.now()+1900;invalidate()}
 };
};
})();
