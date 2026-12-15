/* Hanging durian blossoms. Dimensions refer to the 820 × 547 texture.
   The stalks pivot at the branch. Flexible stamens are generated in depth
   around each cup, with independent elastic responses to the mouth and feet. */
((root)=>{
'use strict';
const {sin,cos,min,max,sqrt,PI}=Math;
const sites=[0,1,2,0,1,2,0];
const cut=[
 // pivot x,y, receptacle x,y, axis from vertical, radius, spread, count
 [450,72,566,204,.76,222,1.025,70,
 'M423 89L468 60L510 135L612 54L841 80V465H497L480 384L449 358L371 317L379 101Z',
 'M398 406L466 385Q510 323 523 275Q570 246 612 223L670 210L723 175L795 90L842 520H419Z'],
 [357,152,355,381,.027,150,1.06,56,
 'M335 150H379L380 252L409 312L472 369L501 414L487 547H190L205 379L265 341L303 280L329 285Z',
 'M176 430L251 431Q309 424 318 393L397 391Q428 428 488 443L513 540V555H179Z'],
 [275,144,205,241,-.433,141,.957,49,
 'M257 130L296 152L268 190L327 205L330 279L280 301L252 346L196 386L41 383L35 265L107 258L90 223L120 178L177 189L215 182Z',
 'M42 257L100 267L155 248L207 249L233 259L265 312L291 338L274 403H38Z']
];
function canvas(w,h){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function texture(img,clip,exclude){
 const c=canvas(820,547),g=c.getContext('2d');
 if(clip){g.clip(new Path2D(clip))}
 g.drawImage(img,0,0,820,547);
 g.globalCompositeOperation='destination-out';
 for(const path of exclude)g.fill(new Path2D(path));
 return c.transferToImageBitmap?c.transferToImageBitmap():c;
}
// Small granular pollen heads with a dark cleft between the two lobes.
function anther(){
 const im=canvas(32,32),c=im.getContext('2d');
 const g=c.createRadialGradient(10,7,1,13,14,16);
 g.addColorStop(0,'#fff1bf');g.addColorStop(.37,'#edc67f');g.addColorStop(.78,'#bf8c47');g.addColorStop(1,'#94602c');
 c.fillStyle=g;
 for(const x of [12,21]){c.beginPath();c.ellipse(x,15,8,12,x===12?-.34:.35,0,PI*2);c.fill()}
 c.fillStyle='#99632bbb';c.beginPath();c.ellipse(16,18,1.6,6,-.08,0,PI*2);c.fill();
 for(let i=0;i<26;i++){
  c.fillStyle=i%3===0?'#92632d9c':'#fff2c48a';
  c.fillRect(6+(i*31%20),6+(i*7%17),1.6,1.7);
 }
 return im;
}
function grow(spec,id,img){
 const [px,py,x,y,axis,R,spread,N,shape,mask]=spec;
 const bud=texture(img,shape,[mask]),stems=[];
 let seed=173+id*3;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<N;i++){
  const a=i*2.399963,z=sin(a),rad=.34+.66*sqrt(rand());
  const dev=cos(a)*rad*spread,theta=axis+dev;
  const len=R*(.94+.17*rand()-.23*z*z-.068*z);
  const dx=sin(theta)*len,dy=cos(theta)*len;
  const offset=R*.142*dev+R*.08*(rand()-.5);
  const u=x+offset*cos(axis),v=y-offset*sin(axis)+(1+z)*3;
  const c=R*(dev*.115+.13*(rand()-.5));
  const w=(.0095+.012*rand())*R;
  stems.push({u,v,x:x+dx,y:y+dy,z,dx,dy,
    cx:x+.54*dx-c*cos(axis),cy:y+.54*dy+c*sin(axis)+len*.025,
    nx:cos(theta),ny:-sin(theta),w,r:w*(2.55+.72*rand()),
    bend:0,speed:0,k:23+rand()*9,phase:rand()*6.28,
    shade:['#936632','#a77c3d','#bd9358','#d6b174','#dbc08d','#e8cd9e','#f3d9ae'][max(0,min(6,Math.floor(2.46+1.48*z+3.25*rand()-1)))]});
 }
 stems.sort((a,b)=>a.z-b.z);
 const bounds=id===0?[365,50,455,425]:id===1?[185,144,336,403]:[27,122,313,275];
 return {id,px,py,x,y,R,bud,stems,bounds,activeUntil:0,rest:null,theta:0,rate:0,load:0,drop:0,v:0,pts:[],len:0,flank:id===2?1:-1};
}
root.createBlossoms=function(img){
 if(!img.naturalWidth||!img.complete||!root.Path2D)return;
 const stock=texture(img,null,cut.map(s=>s[8])),tip=anther(),buds=cut.map((s,i)=>grow(s,i,img));
 let scale=1,time=0,rect,slow=false,still=false;
 function begin(box,t,level){
  rect=box;scale=rect.w/820;time=t;slow=level===2||rect.w<250;still=level===1;
  for(const d of buds)d.len=d.load=0;
 }
 function press(d,x,y,weight,radius){
  let pt=d.pts[d.len];
  if(!pt)pt=d.pts[d.len]={};
  pt.x=x;pt.y=y;pt.force=weight;pt.r=radius;d.len++;
 }
 function land(b,idx,probe){
  const d=buds[sites[idx]],f=b.contact;
  if(f<.001||!b.feet)return;
  const sx=(b.x+b.tipX-rect.x)/scale,sy=(b.y+b.tipY-rect.y)/scale;
  const armX=sx-d.px,armY=sy-d.py,ca=cos(d.theta),sa=sin(d.theta);
  const w=min(b.size/scale,d.R*.65);
  // The body follows the stalk once loaded. The proboscis finds a pocket
  // between anthers while the feet have independent alternating footholds.
  b.x+=scale*f*((ca-1)*armX-sa*armY+.035*w*probe);
  b.y+=scale*f*(sa*armX+(ca-1)*armY+d.drop);
  d.load+=f*(.75+.18*probe+.09*sin(24*time+b.seed));
  const X=(b.x-rect.x)/scale,Y=(b.y-rect.y)/scale,dx=X-d.px,dy=Y-d.py-d.drop;
  const ox=d.px+ca*dx+sa*dy,oy=d.py-sa*dx+ca*dy;
  press(d,ox+b.tipX/scale,oy+b.tipY/scale,f*(.65+.5*b.probeWeight),w*.42);
  press(d,ox+b.headX/scale,oy+b.headY/scale,f*.9,w*.46);
  for(let i=0;i<6;i++){
   const weight=b.footWeight[i]*f;
   if(weight>.03)press(d,ox+b.feet[i*2]/scale,oy+b.feet[i*2+1]/scale,weight*.67,w*.24);
  }
 }
 function step(dt){
  dt=still?0:min(.045,dt);
  for(const d of buds){
   const wind=.005*sin(time*1.46+d.id*.37)+.0028*sin(time*3.21+d.id);
   const force=min(d.load,1.75),lean=d.flank*(.023+.009*d.id)*force+wind;
   const sub=dt/3;
   for(let j=0;j<3;j++){
    d.rate+=((lean-d.theta)*192-9*d.rate)*sub;d.theta+=d.rate*sub;
    d.v+=((force*3.12-d.drop)*286-10.5*d.v)*sub;d.drop+=d.v*sub;
   }
   if(d.len)d.activeUntil=time+.78;
   if(d.activeUntil<=time&&d.rest)continue;
   for(const s of d.stems){
    let target=0;
    for(let j=0;j<d.len;j++){
     const p=d.pts[j],vx=s.x-p.x,vy=s.y-p.y;
     // Distance to the distal section along its normal, including depth.
     const side=vx*s.nx+vy*s.ny,reach=vy*s.nx-vx*s.ny;
     if(reach < -p.r || reach>d.R*.54+p.r*.5)continue;
     const distance=sqrt(side*side+(.18*p.r*s.z)**2+min(0,reach)**2);
     const sep=p.r-distance;
     if(sep<=0)continue;
     const bend=(side<0?-1:1)*p.force*sep;
     if(Math.abs(bend)>Math.abs(target))target=bend;
    }
    const limit=.18*d.R;
    target=max(-limit,min(limit,target))+.86*sin(2.8*time+s.phase)-d.rate*.94;
    // Damped elastic return. Integrate in short steps, also at 30 fps.
    for(let j=0;j<3;j++){
     s.speed+=((target-s.bend)*s.k*s.k-s.speed*18)*sub;
     s.bend=max(-limit,min(limit,s.bend+s.speed*sub));
    }
   }
  }
 }
 function paint(g,near){
  g.save();g.translate(rect.x,rect.y);g.scale(scale,scale);
  if(!near)g.drawImage(stock,0,0,820,310,0,0,820,310);
  for(const d of buds){
   if(near&&!d.len)continue;
   g.save();g.translate(d.px,d.py);g.rotate(d.theta);g.scale(1,1+d.drop/(d.y-d.py));g.translate(-d.px,-d.py);
   const [left,top,w,h]=d.bounds;
   const cache=!near&&d.activeUntil<=time;
   if(cache&&d.rest){
    g.drawImage(d.rest,left,top);g.restore();continue;
   }
   const frame=g;
   if(cache){
    const tmp=canvas(w,h);
    g=tmp.getContext('2d');g.translate(-left,-top);
   }
   if(!near){
    const m=d.id===0?[369,53,443,359]:d.id===1?[190,150,314,300]:[32,130,300,238];
    g.drawImage(d.bud,...m,...m);
   }
   const foreground=.91;
   g.lineCap='round';
   for(let j=0;j<d.stems.length;j++){
    const s=d.stems[j];
    if((s.z>foreground&&d.len>0)!==near)continue;
    if(slow&&j%4===1&&s.z<.58)continue;
    const ax=s.bend*s.nx,ay=s.bend*s.ny+s.bend*s.bend*.002;
    const x=s.x+ax,y=s.y+ay;
    // The proximal end stays attached. Deflection increases toward the tip.
    g.strokeStyle=s.shade;g.lineWidth=s.w;
    g.beginPath();g.moveTo(s.u,s.v);
    g.quadraticCurveTo(s.cx+ax*.06,s.cy+ay*.06,x,y);g.stroke();
    if(!slow&&s.z>-.2){
     g.strokeStyle='#fff2cd88';g.lineWidth=s.w*.27;g.beginPath();
     g.moveTo(s.u+1,s.v-.5);g.quadraticCurveTo(s.cx+ax*.06+1,s.cy+ay*.06-.5,x+.45,y-.4);g.stroke();
    }
    g.drawImage(tip,x-s.r*.54,y-s.r*.61,s.r*1.08,s.r*1.22);
   }
   if(cache){
    const tmp=g.canvas;
    d.rest=tmp.transferToImageBitmap?tmp.transferToImageBitmap():tmp;
    g=frame;g.drawImage(d.rest,left,top);
   }
   g.restore();
  }
  g.restore();
 }
 return {begin,land,step,paint,dispose(){
  stock.close?.();for(const d of buds){d.bud.close?.();d.rest?.close?.()}
 }};
};
})(window);
