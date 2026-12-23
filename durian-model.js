// A curved, lanceolate durian leaf. The spot and the inspection marker are illustrations.
window.buildDurianModel=function(T){
 'use strict';
 const group=new T.Group(),leaf=new T.Group(),v=(...xyz)=>new T.Vector3(...xyz);
 const {PI,sin,cos,abs,pow}=Math;
 let seed=34859;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 group.add(leaf);
 leaf.rotation.z=-.75;
 const width=t=>.76*pow(Math.max(.00003,sin(PI*t)),.71)*(1.26-.58*t)*(1-.37*t**9);
 function surface(x,t){
  const s=width(t);
  return v(.09*sin(PI*t*1.8)+x*s*(1+.019*sin(t*36+x*2)+.011*sin(t*64)),
   -1.58+3.53*t,
   .13+.13*sin(PI*t)-.14*t-.34*abs(x)*s+.17*x*sin(t*5)+.038*x*x*sin(31*t+2*x)-.31*t**14);
 }
 // Pigment, secondary veins and mottling use the same UVs on both sides.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;
 const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,1024);
 for(let j=0,i=0;j<1024;j++){
  const t=1-j/1024;
  for(let k=0;k<512;k++){
   const x=k/256-1,ax=abs(x),y=14*t-1.5*ax*width(t)+.24*x*x+(x<0?.32:0);
   const grain=rand()*14+3.5*sin(x*64+sin(t*73)*2)+4*cos(y*12+sin(x*11))+5*cos(6.28*y);
   const light=23*(1-t)+36*ax**8+11*cos(x*8+t*13)+grain+8*sin(x*25+y*5);
   pixels.data[i++]=32+light*.70; pixels.data[i++]=110+light+13*t;
   pixels.data[i++]=30+light*.36; pixels.data[i++]=255;
  }
 }
 ctx.putImageData(pixels,0,0);
 function stroke(w,c){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
 for(const side of [-1,1]){
  for(let i=0;i<15;i++){
   const t=(i+(side>0?.85:1.19))/16,y=(1-t)*1024,h=width(t)*116;
   const u=256+side*252;
   ctx.beginPath();ctx.moveTo(256,y);
   ctx.bezierCurveTo(256+side*80,y-h*.18,u,y-h*.68,u,y-h*1.38);
   stroke(5,'#20381238');stroke(2.5,'#bbdb6b8c');
   for(let k=0;k<12;k++){
    const start=rand(),x=256+side*249*start,yy=y-h*(.5*start+.61*start*start);
    ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+side*(25+rand()*32),yy-21-rand()*21);stroke(1,'#b3c87f4d');
   }
  }
 }
 function spot(x,y,w,h){
  const shape=new Path2D(),phase=rand()*PI;
  for(let i=0;i<160;i++){
   const a=2*PI*i/160,r=.94+.103*sin(5*a+phase)+.075*sin(9*a-phase)+.08*rand();
   shape.lineTo(x+w*r*cos(a),y+h*r*sin(a));
  }
  shape.closePath();
  const gradient=ctx.createRadialGradient(x,y,1,x,y,w*.98);
  gradient.addColorStop(0,'#e4b776');gradient.addColorStop(.37,'#a56430');gradient.addColorStop(.79,'#743018');gradient.addColorStop(1,'#471d0e');
  ctx.save();ctx.shadowColor='#ffd448';ctx.shadowBlur=w*.36;ctx.strokeStyle='#e4b834';ctx.lineWidth=w*.16;ctx.stroke(shape);
  ctx.fillStyle=gradient;ctx.fill(shape);ctx.clip(shape);
  for(let i=0;i<w*22;i++){
   ctx.fillStyle=rand()<.45?'#e9a4586a':'#300d0664';ctx.fillRect(x+(rand()-.5)*w*2.3,y+(rand()-.5)*h*2.2,1+rand()*6,1+rand()*5);
  }
  ctx.restore();
 }
 spot(375,425,89,73);spot(323,480,38,40);spot(395,324,29,26);
 spot(94,625,47,49);spot(141,665,23,17);spot(130,300,20,33);spot(349,760,18,20);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(1,1,44,95),attr=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<attr.count;i++){
  const p=surface(uv.getX(i)*2-1,uv.getY(i));attr.setXYZ(i,p.x,p.y,p.z);
 }
 geo.computeVertexNormals();
 leaf.add(new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.63})));
 function tube(points,r,mat){
  const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,r,7,false),mat);
  leaf.add(o);return o;
 }
 const rib=new T.MeshStandardMaterial({color:0xb4c65e,roughness:.77});
 tube([v(-.153,-1.98,.016),v(-.055,-1.79,.06),surface(0,0),surface(0,.12)],.043,new T.MeshStandardMaterial({color:0xa78139}));
 for(let n=0;n<7;n++){
  tube(Array.from({length:11},(_,i)=>surface(0,(n+i/10)/7)),.006+.023*(7-n)/7,rib);
 }
 const mark=new T.Group(),focus=surface(.47,.59),signal=new T.MeshBasicMaterial({color:0x90ffe6});
 mark.position.copy(focus);mark.position.z+=.12;mark.rotation.z=.75;leaf.add(mark);
 for(const x of [-1,1])for(const y of [-1,1]){
  for(const h of [true,false]){
   const m=new T.Mesh(new T.BoxGeometry(h?.165:.025,h?.025:.165,.024),signal);
   mark.add(m);m.position.set(x*(h?.331:.40),y*(h?.40:.331),0);
  }
 }
 function tick(t){
  mark.scale.setScalar(1+.045*sin(t*2.8));leaf.rotation.x=-.05+.064*sin(t*1.35);
 }
 tick(0);
 return {group,tick};
};
