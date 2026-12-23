// Procedural durian orchard and a simulated inspection, not a model inference.
window.buildDurianModel=function(T){
 'use strict';
 const group=new T.Group(),leaf=new T.Group(),v=(...xyz)=>new T.Vector3(...xyz);
 const {PI,sin,cos,abs,pow}=Math;
 let seed=34859;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const orchard=new T.Group(), canopy=new T.Group(),focus=v(0,0,0);
 group.add(orchard); orchard.add(leaf,canopy);
 const angle=-2.263,scale=.302;
 leaf.rotation.z=angle;leaf.scale.setScalar(scale);leaf.position.set(.538,.084,.598);
 const width=t=>.76*pow(Math.max(.00003,sin(PI*t)),.71)*(1.26-.58*t)*(1-.37*t**9);
 function surface(x,t){
  const s=width(t);
  return v(.09*sin(PI*t*1.8)+x*s*(1+.019*sin(t*36+x*2)+.011*sin(t*64)),
   -1.58+3.53*t,
   .13+.13*sin(PI*t)-.14*t-.34*abs(x)*s+.17*x*sin(t*5)+.038*x*x*sin(31*t+2*x)-.31*t**14);
 }
 // Pigment, secondary veins and mottling use the same UVs on both sides.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;
 // Bake the textures on the CPU once. Thousands of tiny strokes would
 // otherwise queue individual GPU commands before the first render.
 const bake=canvas=>canvas.getContext('2d',{willReadFrequently:true});
 const ctx=bake(canvas),pixels=ctx.createImageData(512,1024);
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
 const clean=document.createElement('canvas');clean.width=256;clean.height=512;
 bake(clean).drawImage(canvas,0,0,256,512);
 const healthy=new T.CanvasTexture(clean);healthy.colorSpace=T.SRGBColorSpace;
 const masks=document.createElement('canvas');masks.width=512;masks.height=1024;
 const mask=bake(masks);
 const lesions=new Path2D();
 function spot(x,y,w,h){
  const shape=new Path2D(),phase=rand()*PI;
  for(let i=0;i<160;i++){
   const a=2*PI*i/160,r=.94+.103*sin(5*a+phase)+.075*sin(9*a-phase)+.08*rand();
   shape.lineTo(x+w*r*cos(a),y+h*r*sin(a));
  }
  shape.closePath();lesions.addPath(shape);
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
 mask.shadowBlur=11;mask.shadowColor='#ffd247';mask.lineJoin='round';
 mask.lineWidth=5;mask.strokeStyle='#fff195';mask.stroke(lesions);
 mask.fillStyle='rgba(255,98,24,.43)';mask.fill(lesions);
 const overlay=new T.CanvasTexture(masks);overlay.colorSpace=T.SRGBColorSpace;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(1,1,44,95),attr=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<attr.count;i++){
  const p=surface(uv.getX(i)*2-1,uv.getY(i));attr.setXYZ(i,p.x,p.y,p.z);
 }
 geo.computeVertexNormals();
 const living=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.64});
 leaf.add(new T.Mesh(geo,living));
 const outline=new T.MeshBasicMaterial({map:overlay,side:T.DoubleSide,transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const segmented=new T.Mesh(geo,outline);leaf.add(segmented);
 const sweep={value:1.6},power={value:0};
 // The scan is bound to the curved leaf's UV coordinates, including during rotation.
 function scan(material,isMask){
   material.customProgramCacheKey=()=>isMask?'durian-outline':'durian-scan';
   material.onBeforeCompile=shader=>{
     shader.uniforms.sweep=sweep;shader.uniforms.power=power;
     shader.fragmentShader='uniform float sweep; uniform float power;\n'+shader.fragmentShader.replace('#include <map_fragment>',
       '#include <map_fragment>\n'+(isMask?
         'diffuseColor.a *= smoothstep(sweep-.016, sweep+.016, vMapUv.y);':
         'float dy=abs(vMapUv.y-sweep); diffuseColor.rgb+=power*vec3(.27,1.0,.8)*(.47*exp(-dy*39.)+1.05*(1.-smoothstep(.002,.006,dy)));'));
   };
 }
 scan(living,false);scan(outline,true);
 function tube(points,r,mat){
  const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,r,7,false),mat);
  leaf.add(o);return o;
 }
 const rib=new T.MeshStandardMaterial({color:0xb4c65e,roughness:.77});
 tube([v(-.153,-1.98,.016),v(-.055,-1.79,.06),surface(0,0),surface(0,.12)],.043,new T.MeshStandardMaterial({color:0xa78139}));
 for(let n=0;n<7;n++){
  tube(Array.from({length:11},(_,i)=>surface(0,(n+i/10)/7)),.006+.023*(7-n)/7,rib);
 }
 // Merge bark, fruit and leaf geometry by material, so the whole tree needs
 // only two extra draw calls. Each branch terminates at a petiole.
 function batch(){
  const xyz=[],rgb=[],ix=[],uvs=[];
  function vert(p,c,u=0,w=0){
   xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uvs.push(u,w);
   return xyz.length/3-1;
  }
  function grid(n,m,fn){
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const k=vert(...fn(i/n,j/m));
    if(i&&j)ix.push(k-m-2,k-m-1,k,k-m-2,k,k-1);
   }
  }
  function finish(options){
   const g=new T.PlaneGeometry(),Attr=g.attributes.position.constructor;
   g.deleteAttribute('normal');
   for(const [name,arr,size] of [['position',xyz,3],['color',rgb,3],['uv',uvs,2]])
    g.setAttribute(name,new Attr(new Float32Array(arr),size));
   g.setIndex(ix);g.computeVertexNormals();
   const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide,...options});
   canopy.add(new T.Mesh(g,material));return material;
  }
  return {vert,grid,ix,finish};
 }
 const wood=batch(),green=batch(),tau=PI*2;
 function branch(points,base,tip,n=8){
  const line=new T.CatmullRomCurve3(points),rings=points.length*3;
  const frames=line.computeFrenetFrames(rings,false);
  const ridges=Array.from({length:n},()=>.63+.55*rand());
  wood.grid(rings,n,(t,u)=>{
   const i=Math.round(t*rings),p=line.getPointAt(t),f=ridges[Math.round(n*u)%n];
   const radius=(base*(1-t)+tip*t)*(.865+.16*f);
   p.addScaledVector(frames.normals[i],radius*cos(tau*u));
   p.addScaledVector(frames.binormals[i],radius*sin(tau*u));
   const c=new T.Color(0x805222).lerp(new T.Color(0xa0ab45),.8*t/(1+base*48));
   return [p,c.multiplyScalar(f*(.82+.36*rand()))];
  });
  return line;
 }
 function spray(p,a,len,depth,roll){
  const dir=v(cos(a),sin(a),depth).normalize(),side=v(-sin(a),cos(a),0);
  const normal=dir.clone().cross(side);
  const tint=new T.Color(0x75b394).lerp(new T.Color(0xfffd92),rand());
  tint.multiplyScalar(.58+.49*rand());
  green.grid(12,4,(t,u)=>{
   const x=2*u-1,w=.18*pow(Math.max(0,sin(t*PI)),.74)*(1.26-.54*t);
   const pt=p.clone().addScaledVector(dir,len*t);
   pt.addScaledVector(side,x*w*len*cos(roll+t*.35));
   pt.addScaledVector(normal,len*(x*w*sin(roll+t*.35)+.072*sin(PI*t)-abs(x)*w*.34));
   pt.y-=len*t*t*.4;
   return [pt,tint.clone().multiplyScalar(x===0?1.22:.84+.25*t),u,t];
  });
 }
 function cluster(p,len,side){
  for(let i=0;i<8;i++){
   const a=-.84+2.10*rand(),dir=side*(i===1||i===5?-1:1);
   spray(p,dir>0?a:PI-a,len*(.58+.61*rand()),1.42*rand()-.83,1.76*rand()-.95);
  }
 }
 const stem=branch([v(-.22,-1.68,-.22),v(-.16,-1.08,-.28),v(-.207,-.48,-.24),v(-.097,.19,-.25),v(-.06,.63,-.22),v(-.003,1.33,-.21)],.119,.015,15);
 for(let i=0;i<15;i++){
  const u=.232+i*.049,phi=2.4*i+.58;
  const start=stem.getPointAt(u),d=v(cos(phi),.12+.22*rand(),sin(phi));
  const length=(1.05+.25*rand())*(1-.56*Math.max(0,(u-.52)/.48));
  const tip=start.clone().addScaledVector(d,length);
  tip.z=Math.min(.19,tip.z);
  const fork=branch([start,start.clone().lerp(tip,.41).add(v(.04,.195,.02)),tip.clone().lerp(start,.2).add(v(0,.105,0)),tip],.052*(1-u)+.018,.009);
  const side=d.x>0?1:-1;
  cluster(tip,.439-.08*u,side);
  cluster(fork.getPointAt(.69),.39,-side);
  const joint=fork.getPointAt(.47),top=joint.clone().add(v(.09*side,.19,-.19));
  branch([joint,top],.019,.006,5);cluster(top,.347,side);
 }
 cluster(stem.getPointAt(.99),.38,1);
 cluster(stem.getPointAt(.96),.38,-1);
 function fruit(root,r){
   const center=root.clone().add(v(.012,-r*1.55,0));
   branch([root,root.clone().add(v(-.04,-r*.27,.01)),center.clone().add(v(0,r,0))],r*.107,r*.073);
   function fruitPoint(t,u,l){
     const a=PI*t,b=tau*u,w=r*l*sin(a)*(1+.036*cos(5*b));
     return center.clone().add(v(w*cos(b),1.21*r*l*cos(a),w*sin(b)));
   }
   const rows=15;
   for(let i=0;i<rows;i++){
    const t=(i+.5)/rows,n=Math.max(6,Math.round(26*sin(PI*t)));
    for(let j=0;j<n;j++){
     const u=(j+.5*(i%2))/n;
     const skew=rand();
     const apex=fruitPoint(t+(.5-rand())*.016,u+(skew-.5)*.27/n,1.14+.096*rand());
     const pigment=new T.Color(0x62811c).lerp(new T.Color(0xe6c639),.16+.49*rand());
     for(let q=0;q<5;q++){
      const base=[0,1].map(d=>fruitPoint(t+.052*cos((q+d)*tau/5),u+.73*sin((q+d)*tau/5)/n,.992));
      const k=wood.vert(apex,pigment);
      wood.vert(base[0],pigment.clone().multiplyScalar(.32));
      wood.vert(base[1],pigment.clone().multiplyScalar(.44));wood.ix.push(k,k+1,k+2);
     }
    }
   }
   wood.grid(18,24,(t,u)=>[fruitPoint(t,u,.995),new T.Color(0x747f20)]);
 }
 const limb=branch([stem.getPointAt(.506),v(-.4,.163,.014),v(-.72,.205,.275),v(-1.08,.156,.317)],.068,.017);
 fruit(limb.getPointAt(.59),.264);fruit(limb.getPointAt(.88),.167);
 cluster(limb.getPointAt(1),.386,-1);
 const neck=v(-.153,-1.98,.016).multiplyScalar(scale).applyQuaternion(leaf.quaternion).add(leaf.position);
 const main=branch([stem.getPointAt(.506),v(.017,.422,.103),neck],.055,.015);
 cluster(main.getPointAt(.63),.386,1);
 const woodMaterial=wood.finish({}),greenMaterial=green.finish({map:healthy});
 // Mint viewfinder brackets start broad, then lock on the exact lesion.
 const frame=new T.Group(),marker=new T.MeshBasicMaterial({color:0x82ffdc,depthTest:false,transparent:true,depthWrite:false});
 group.add(frame);
 for(const x of [-1,1])for(const y of [-1,1])for(const h of [false,true]){
  const m=new T.Mesh(new T.BoxGeometry(h?.22:.025,h?.025:.22,.009),marker);
  m.position.set(x*(h?.893:1),y*(h?1:.893),0);m.renderOrder=4;frame.add(m);
 }
 const lesion=surface(375/256-1,1-425/1024),center=surface(0,.53);
 const smooth=(a,b,t)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)};
 const leafToLocal=p=>p.clone().multiplyScalar(scale).applyQuaternion(leaf.quaternion).add(leaf.position);
 function tick(seconds,phase=(seconds%9)/3){
   const loop=smooth(2.75,3,phase),zoom=smooth(.89,1.62,phase)*(1-loop);
   const acquire=smooth(.12,.72,phase)*(1-loop),lock=smooth(1.61,2.21,phase)*(1-loop);
   const sway=sin(phase*tau/3);
   leaf.rotation.x=-.036+.04*sway;
   const target=leafToLocal(lesion);
   const middle=leafToLocal(center);
   orchard.rotation.y=-.16*sway;
   const aim=middle.clone().lerp(target,.14+.18*lock);
   orchard.scale.setScalar(.964+2.28*zoom+.23*lock);
   orchard.position.copy(aim).multiplyScalar(-zoom*orchard.scale.x).applyQuaternion(orchard.quaternion);
   const local=p=>p.applyQuaternion(orchard.quaternion).multiplyScalar(orchard.scale.x).add(orchard.position);
   focus.copy(local(target));frame.position.copy(local(middle)).lerp(focus,lock);
   frame.position.z+=.07;
   frame.position.x*=acquire;
   const extent=(1.16-.67*acquire+.77*zoom*zoom)*(1-lock)+.407*lock;
   frame.scale.set(extent,extent,1);
   marker.opacity=.95;
   greenMaterial.color.setScalar(1-.84*zoom);woodMaterial.color.setScalar(1-.86*zoom);
   sweep.value=1.08-1.22*smooth(1.29,2.37,phase);
   power.value=smooth(1.27,1.48,phase)*(1-smooth(2.21,2.4,phase));
   segmented.visible=phase>1.75&&phase<3;
   outline.opacity=smooth(1.75,1.98,phase)*(1-loop);
 }
 tick(0);
 return {group,tick,focus};
};
