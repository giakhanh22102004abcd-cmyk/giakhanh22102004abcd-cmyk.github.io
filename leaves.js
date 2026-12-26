/* Falling durian leaves. The two controls are on the hero itself because
   its decorative .environment is hidden from the accessibility tree. */
(() => {
 'use strict';
 const hero=document.querySelector('.hero'), sky=hero?.querySelector('.sky');
 if(!sky||!window.portfolioFX)return;
 const {sin,cos,PI,abs,min,max,exp}=Math;
 const clamp=(n,l=0,h=1)=>max(l,min(h,n));
 const photo=new Image();
 const texture=document.createElement('canvas');
 texture.width=96;texture.height=256;
 let ready=false,active=false,level=1,width,height,clock=0;
 const panels=[...hero.querySelectorAll('.statement > *, .stage button')];
 const mobile=matchMedia('(max-width:540px)');
 // Trace the main midrib in the wet leaf material. Both sides of the
 // curved blade then share the real vein, water highlights and surface grain.
 photo.onload=()=>{
   const c=texture.getContext('2d');
   for(let y=0;y<256;y++){
     const t=y/255;
     c.drawImage(photo,61+94*t,214+241*t,97,1.4,0,y,96,1);
   }
   ready=true;layout();
 };
 // Horizontal extents of visible leaves in the original 1860 x 846 image.
 // Each row is [height, left, right]. Controls stay inside those silhouettes.
 const profiles=[
   [[82,0,204],[145,0,275],[222,0,349],[298,0,376],[386,0,380],
    [415,0,318],[471,0,312],[503,0,253],[604,0,218],[661,0,137],[749,0,111]],
   [[283,1791,1860],[306,1723,1860],[344,1680,1860],[373,1741,1860],
    [398,1743,1860],[439,1710,1860],[494,1665,1860],[551,1656,1860],[606,1768,1860]]
 ];
 const clusters=profiles.map((profile,i)=>{
   const button=document.createElement('button'),canvas=document.createElement('canvas');
   canvas.width=canvas.height=1;
   canvas.className='leaf-fall';
   canvas.setAttribute('aria-hidden','true');
   canvas.style.cssText='position:absolute;top:0;'+(i?'right':'left')+':0;z-index:0;pointer-events:none';
   button.className='leaf-trigger';
   button.type='button';
   button.setAttribute('aria-label',tr('Làm rơi lá sầu riêng bên '+(i?'phải':'trái'), 'Make the durian leaf on the '+(i?'right':'left')+' fall'));
   button.title=tr('Chạm để lá rơi', 'Tap to make the leaf fall');
   button.style.cssText='position:absolute;z-index:2;background:transparent;border-radius:50%;outline-offset:0;overflow:visible;touch-action:manipulation';
   button.hidden=canvas.hidden=true;
   hero.append(canvas,button);
   const cluster={button,canvas,ctx:canvas.getContext('2d'),profile,side:i?-1:1,leaves:[],last:-1};
   button.addEventListener('click',event=>{
     if(!active||!ready||clock-cluster.last<.13)return;
     const r=sky.getBoundingClientRect();
     const x=event.detail?event.clientX-r.left:cluster.x;
     const y=event.detail?event.clientY-r.top:cluster.y;
     release(cluster,x,y);
   });
   return cluster;
 });
 function clear(group){
   group.leaves.length=0;
   group.canvas.hidden=true;
   group.canvas.width=group.canvas.height=1;
 }
 function layout(){
   if(!active||!ready)return;
   const r=sky.getBoundingClientRect();
   width=r.width;height=r.height;
   if(!width||!height)return;
   const narrow=mobile.matches,sy=height/846;
   const zoom=matchMedia('(max-width:740px)').matches?1.21:matchMedia('(max-width:910px)').matches?1.14:1;
   const sx=narrow?sy:width*zoom/1860;
   const avoid=panels.flatMap(p=>{
     if(!p.matches?.('h1,p,.position')||!document.createRange)return [p.getBoundingClientRect()];
     const range=document.createRange();
     range.selectNodeContents(p);
     return [...range.getClientRects()];
   });
   for(const group of clusters){
     const {button,profile,side}=group;
     clear(group);
     button.replaceChildren();
     const offset=narrow?(side<0?width-1860*sx:(.45*width-1860*sx)*.01):(width-1860*sx)*.5;
     const bands=[];
     // Keep the click area outside every visible text/button rectangle.
     // Thin horizontal slices also follow the irregular edges on small phones.
     for(let j=1;j<profile.length;j++){
       const [y0,l0,r0]=profile[j-1],[y1,l1,r1]=profile[j];
       const n=Math.ceil((y1-y0)*sy/18);
       for(let k=0;k<n;k++){
         const t=(k+.5)/n,top=(y0+(y1-y0)*k/n)*sy,h=(y1-y0)*sy/n;
         let left=max(0,offset+(l0+(l1-l0)*t)*sx),right=min(width,offset+(r0+(r1-r0)*t)*sx);
         if(narrow){
           if(side>0)right=min(right,width*.21);else left=max(left,width*.81);
         }
         // At tablet widths the background crop can leave just a narrow
         // strip of green. Increase the tap area only towards empty sky.
         if(side<0&&left<width-3)left=min(left,width-44);
         if(side>0&&right>3)right=max(right,44);
         for(const p of avoid){
           if(top+h<p.top-r.top-6||top>p.bottom-r.top+6)continue;
           if(side>0)right=min(right,p.left-r.left-5);else left=max(left,p.right-r.left+5);
         }
         if(right-left>5)bands.push({left,right,top,h});
       }
     }
     const aim=(side>0?(narrow?178:276):(narrow?307:465))*sy;
     const score=b=>abs(b.top-aim)+max(0,44-b.right+b.left)*8;
     const anchor=bands.filter(b=>b.top>89).sort((a,b)=>score(a)-score(b))[0];
     button.hidden=!anchor;
     if(!anchor)continue;
     const x=(anchor.left+anchor.right)/2,y=anchor.top+anchor.h/2;
     let radius=min(22,(anchor.right-anchor.left)/2);
     for(const p of avoid){
       const dx=max(0,p.left-r.left-x,x-p.right+r.left);
       const dy=max(0,p.top-r.top-y,y-p.bottom+r.top);
       radius=min(radius,max(dx,dy));
     }
     group.x=x;group.y=y;
     Object.assign(button.style,{left:x-radius+'px',top:y-radius+'px',width:radius*2+'px',height:radius*2+'px'});
     for(const band of bands){
       const hit=document.createElement('span');
       hit.style.cssText='position:absolute;left:'+(band.left-x+radius)+'px;top:'+(band.top-y+radius)+'px;width:'+(band.right-band.left)+'px;height:'+(band.h+.15)+'px';
       button.append(hit);
     }
   }
 }
 function release(group,x,y){
   const {canvas,ctx,leaves,side}=group;
   const span=Math.ceil(width*.29);
   if(canvas.hidden){
     const dpr=min(devicePixelRatio||1,level===3?1.8:1.25);
     canvas.width=Math.ceil(span*dpr);canvas.height=Math.ceil(height*dpr);
     canvas.style.width=span+'px';canvas.style.height=height+'px';
     ctx.setTransform(dpr,0,0,dpr,side>0?0:(span-width)*dpr,0);
     canvas.hidden=false;
   }
   group.last=clock;
   const length=clamp(width*.065,37,99)*(.84+Math.random()*.26);
   const phase=Math.random()*PI*2;
   if(leaves.length>=(level===3?5:3))leaves.shift();
   leaves.push({x,y,length,phase,age:0,vy:8,speed:2.6+Math.random()*.85,sign:side});
 }
 // A bent, tapered 3D blade. Rotate each cross section about the midrib
 // before projecting it, so the tip can turn over before the stem.
 function blade(c,leaf,x,y){
   const {age:t,length:L,phase,sign,speed}=leaf;
   const a=speed*t,air=1-exp(-t*4);
   const yaw=sign*(.44+air*(1.11*sin(a+.47*phase)+.23*sin(2.13*a)));
   const pitch=.43*sin(a*1.54+phase)*air;
   const roll=a*1.66+.42*sin(a+phase);
   const tilt=sin(pitch),face=cos(pitch),sections=level===3?14:9;
   c.save();c.translate(x,y);c.rotate(-yaw);
   function point(u,v){
     const twist=roll+air*(u-.45)*1.2*sin(a*1.47+phase);
     const z=.115*sin(PI*u)+.068*abs(v);
     const dx=v*.18*cos(twist)-z*sin(twist),dz=v*.18*sin(twist)+z*cos(twist);
     const dy=(u-.5)*face-dz*tilt;
     const k=L/(1+.24*((u-.5)*tilt+dz*face));
     return [dx*k,dy*k];
   }
   const center=[],edges=[[],[]];
   for(let j=0;j<=sections;j++){
     const u=j/sections,w=sin(PI*u)**.77*(1.27-.48*u);
     center.push(point(u,0));edges[0].push(point(u,-w));edges[1].push(point(u,w));
   }
   c.lineCap='round';c.strokeStyle='#907741';c.lineWidth=max(1,L*.017);
   c.beginPath();c.moveTo(...point(-.081,0));c.lineTo(...center[0]);c.stroke();
   const back=cos(roll)<0;
   c.beginPath();for(const p of edges[0])c.lineTo(...p);
   for(let j=sections;j>=0;j--)c.lineTo(...edges[1][j]);
   c.closePath();c.fillStyle=back?'#656837':'#1c5132';c.fill();
   for(let j=0;j<sections;j++){
     const p=center[j],q=center[j+1],u=(j+.5)/sections;
     for(let side=0;side<2;side++){
       const e=edges[side],edge=point(u,side?1:-1);
       const dx=(edge[0]-(p[0]+q[0])*.5)*(side?1:-1),dy=(edge[1]-(p[1]+q[1])*.5)*(side?1:-1);
       c.save();c.beginPath();c.moveTo(...p);c.lineTo(...e[j]);c.lineTo(...e[j+1]);c.lineTo(...q);c.closePath();c.clip();
       c.transform(dx,dy,q[0]-p[0],q[1]-p[1],p[0],p[1]);
       c.drawImage(texture,0,j*256/sections,96,256/sections,-1.12,-.03,2.24,1.06);
       c.fillStyle=back?'rgba(175,143,51,.52)':side?'rgba(22,91,47,.13)':'rgba(0,31,23,.19)';
       c.fillRect(-1.12,-.03,2.24,1.06);c.restore();
     }
   }
   c.beginPath();for(const p of center)c.lineTo(...p);
   c.strokeStyle=back?'#f0cd7ebd':'#c0d1889e';c.lineWidth=max(.51,L*.012);c.stroke();
   c.restore();
 }
 function frame(dt){
   clock+=dt;
   for(const group of clusters){
     const {ctx:c,leaves,side}=group;
     if(!leaves.length)continue;
     const span=Math.ceil(width*.29);
     c.clearRect(side>0?0:width-span,0,span+1,height);
     for(let j=leaves.length-1;j>=0;j--){
       const leaf=leaves[j],{x,y,phase,length:L,speed}=leaf;
       const t=leaf.age+=dt,a=t*speed;
       // Gravity and quadratic drag. The blade slips faster when edge-on.
       const terminal=142+61*abs(sin(a*1.66));
       leaf.vy+=dt*467*(1-(leaf.vy/terminal)**2);
       leaf.drop=(leaf.drop||0)+leaf.vy*dt;
       const py=y+leaf.drop;
       if(py>height+L){leaves.splice(j,1);continue}
       const air=1-exp(-3*t);
       const wind=L*air*(.68*sin(a+phase)+.16*cos(a*2.31)+.18);
       const inset=side>0?x:width-x;
       const distance=clamp(inset+wind,L*.32,span-L*.54);
       const px=side>0?distance:width-distance;
       c.globalAlpha=clamp((height-py)/(.105*height));
       blade(c,leaf,px,py);
       // Beads released by the first movement fall ahead of the leaf.
       if(t<1.2)for(let n=0;n<3;n++){
         const age=t-.057*n;if(age<0)continue;
         const dx=x+(n-1)*(.063*L+age*13),dy=y+.32*L+27*age+583*age*age;
         const radius=(n===1?2.85:1.65)*clamp(L/75,.7,1.15);
         c.fillStyle='#78b8ceae';c.beginPath();c.ellipse(dx,dy,radius,radius*(1.1+age*.46),0,0,PI*2);c.fill();
         c.fillStyle='#ddfcff';c.beginPath();c.arc(dx-radius*.28,dy+radius*.46,radius*.42,0,PI*2);c.fill();
       }
       c.globalAlpha=1;
     }
     if(!leaves.length)clear(group);
   }
   return level===3?50:30;
 }
 window.portfolioFX.watch(sky,(visible,quality)=>{
   const wasActive=active;
   active=visible&&quality>1;level=quality;
   if(!active){
     for(const group of clusters){group.button.hidden=true;clear(group)}
     return;
   }
   if(wasActive)return;
   if(!photo.src)photo.src=CSS.supports?.('background-image','image-set(url("a.avif") type("image/avif"))')?'assets/orchard.avif':'assets/orchard.webp?v=5';
   layout();
 },frame);
 const resize=new ResizeObserver(layout);
 resize.observe(sky);
 for(const el of panels)resize.observe(el);
 document.fonts?.ready.then(layout);
})();
