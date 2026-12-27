// Procedural durian orchard and a simulated inspection, not a model inference.
window.buildDurianModel=function(T,leafImage,atlas){
 'use strict';
 const group=new T.Group(),leaf=new T.Group(),v=(...xyz)=>new T.Vector3(...xyz);
 const {PI,sin,cos,abs,pow}=Math;
 let seed=34859;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const orchard=new T.Group(), canopy=new T.Group(),focus=v(0,0,0);
 group.add(orchard); orchard.add(leaf,canopy);
 const angle=-2.263,scale=.314;
 leaf.rotation.z=angle;leaf.scale.setScalar(scale);leaf.position.set(.538,.084,.598);
 const width=t=>.76*pow(Math.max(.00003,sin(PI*t)),.71)*(1.26-.58*t)*(1-.37*t**9);
 function surface(x,t){
  const s=width(t);
  return v(.09*sin(PI*t*1.8)+x*s*(1+.019*sin(t*36+x*2)+.011*sin(t*64)),
   -1.58+3.53*t,
   .13+.13*sin(PI*t)-.14*t-.34*abs(x)*s+.17*x*sin(t*5)+.033*x*x*sin(31*t+2*x)+.006*sin(89*t-abs(x)*8)+.012*abs(x)*sin(57*t+x*4)-.31*t**14);
 }
 // Pigment, secondary veins and mottling use the same UVs on both sides.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;
 // Bake the textures on the CPU once. Thousands of tiny strokes would
 // otherwise queue individual GPU commands before the first render.
 const bake=canvas=>canvas.getContext('2d',{willReadFrequently:true});
 const ctx=bake(canvas);
 // Multiscale pigment and a tapered secondary / tertiary vein network.
 const table=Float32Array.from({length:65536},()=>rand()-.5);
 function noise(a,b){
  const i=Math.floor(a),j=Math.floor(b),p=(j<<8)+i;
  const x=a-i,y=b-j,u=x*x*(3-2*x),w=y*y*(3-2*y);
  return (1-w)*((1-u)*table[p&65535]+u*table[p+1&65535])+
    w*((1-u)*table[p+256&65535]+u*table[p+257&65535]);
 }
 function paintFallback(){
  const pixels=ctx.createImageData(512,1024);
  for(let j=0,i=0;j<1024;j++){
   const t=1-j/1024,w=width(t);
   for(let k=0;k<512;k++){
    const x=k/256-1,ax=abs(x),y=15.6*t-1.58*ax*w+.17*x*x+(x<0?.32:0);
    const grain=(rand()-.5)*25+18*noise(k*.28,j*.34)+15*noise(k*.079,j*.089);
    const tissue=noise(k*.033,j*.033)*27+noise(k*.012,j*.012)*35+noise(k*.005,j*.005)*21;
    const light=19*(1-t)+28*ax**12+5*cos(x*8+t*13)+grain+6*cos(6.28*y)+tissue;
    const bronze=82*ax**96+28*noise(k*.018,j*.009);
    pixels.data[i++]=42+light*.82+bronze; pixels.data[i++]=103+light+bronze*.45;
    pixels.data[i++]=40+light*.49; pixels.data[i++]=255;
   }
  }
  ctx.putImageData(pixels,0,0);
  function stroke(w,c){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
  for(const side of [-1,1]){
   for(let i=0;i<15;i++){
    const t=(i+(side>0?.85:1.19)+rand()*.26)/16,y=(1-t)*1024,h=width(t)*(107+rand()*21);
    const point=u=>[256+side*249*u,y-h*(.47*u+.58*u*u+.32*u**11)+sin(u*13+i)*2.5];
    for(let j=0;j<19;j++){
     const u=j/19,a=point(u),b=point(u+1/19);
     ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
     stroke(9-u*6,'#112f126a');stroke(4.1-2.45*u,'#a7bd64bc');stroke(2.1-u*1.3,'#dce799c3');
     const b0=point(u+rand()/19),len=19+rand()*38;
     ctx.beginPath();ctx.moveTo(...b0);
     for(let q=1;q<=5;q++){
      const x=b0[0]+side*(q*len*.093+rand()*5),z=b0[1]-q*len*.204;
      ctx.lineTo(x,z);
      if(q===3){ctx.lineTo(x+side*(9+rand()*18),z-rand()*18);ctx.moveTo(x,z)}
     }
     stroke(1.1,'#d5df9b55');
    }
   }
  }
 }
 // Expand each half of the leaf texture from the midrib out to
 // its margin. UVs on the tapered geometry restore the blade silhouette.
 function unwrap(image){
  const ref=document.createElement('canvas'),w=image.naturalWidth,h=image.naturalHeight;
  ref.width=w;ref.height=h;const rgb=bake(ref);rgb.drawImage(image,0,0);
  const arr=rgb.getImageData(0,0,w,h).data;
  // One row of one half, read between the pixels of two rows of the picture. Two thousand calls of drawImage would
  // do the same, but each of them fetches the whole picture back from the graphics card, ten seconds in all.
  // The low-frequency light comes from the scene, not the source capture.
  const baked=ctx.createImageData(512,1024),to=baked.data;
  const half=(from,span,y,k)=>{
   for(let i=0;i<256;i++,k++){
    const at=Math.max(0,from+(i+.5)*span/256-.5),a=Math.floor(at),f=at-a,p=(y*w+a)*4,q=Math.min(a+1,w-1)*4+y*w*4,n=(y+1<h?w:0)*4;
    const mix=c=>.5*((1-f)*(arr[p+c]+arr[p+n+c])+f*(arr[q+c]+arr[q+n+c]));
    to[k*4]=mix(0)*.86+14;to[k*4+1]=mix(1)*.87+25;to[k*4+2]=mix(2)*.77+18;to[k*4+3]=255;
   }
  };
  for(let j=0;j<1024;j++){
   const y=Math.round(h*(.012+.921*j/1023)),base=y*w*4;
   let l=0,r=w-1;
   while(l<w/2&&arr[base+l*4+1]<42)l++;
   while(r>w/2&&arr[base+r*4+1]<42)r--;
   const m=Math.max(l+1,Math.min(r-1,w*(.494+.005*Math.cos(j/285))));
   const inset=Math.min(6,(r-l)*.028);
   if(r-l<6)continue;
   half(l+inset,m-l-inset,y,j*512);
   half(m,r-m-inset,y,j*512+256);
  }
  ctx.putImageData(baked,0,0);
 }
 if(leafImage?.naturalWidth)unwrap(leafImage);
 else paintFallback();
 // A separate seed keeps the diagnostic overlay aligned with either surface.
 seed=0xf3ea31d9;
 const clean=document.createElement('canvas');clean.width=256;clean.height=512;
 bake(clean).drawImage(canvas,0,0,256,512);
 const healthy=new T.CanvasTexture(clean);healthy.colorSpace=T.SRGBColorSpace;
 const masks=document.createElement('canvas');masks.width=512;masks.height=1024;
 const mask=bake(masks);

 // Paint necrotic tissue and its UV mask from one irregular boundary field.
 const damaged=ctx.getImageData(0,0,512,1024),pigment=damaged.data;
 const stain=mask.createImageData(512,1024),alpha=stain.data,field=new Float32Array(512*1024).fill(3);
 function spot(x,y,w,h){
   const phase=rand()*PI;
   for(let j=Math.max(0,Math.floor(y-h*1.75));j<Math.min(1024,y+h*1.75);j++)
    for(let i=Math.max(0,Math.floor(x-w*1.75));i<Math.min(512,x+w*1.75);i++){
     const a=(i-x)/w,b=(j-y)/h,r=Math.sqrt(a*a+b*b),theta=Math.atan2(b,a);
     const d=r+.042*sin(5*theta+phase)+.29*noise(i*.041,j*.04)+.12*noise(i*.11,j*.123)+.085*noise(i*.27,j*.22);
     const k=j*512+i;
     field[k]=Math.min(field[k],d);
    }
 }
 spot(375,425,89,73);spot(332,472,42,43);spot(403,332,28,36);spot(456,391,19,20);
 spot(94,625,58,52);spot(147,665,24,19);spot(130,300,26,32);spot(349,760,18,20);
 for(const [x,y] of [[72,556],[292,398],[286,474],[369,318],[404,516],[176,679],[368,741],[87,317]])spot(x,y,6+rand()*5,5+rand()*8);
 for(let k=0;k<field.length;k++){
  const d=field[k];if(d>1.64)continue;
  const i=k%512,j=k>>9;
  const texture=67*noise(i*.083,j*.086)+32*noise(i*.27,j*.32)+28*(rand()-.5)+18*sin(32*d+4*noise(i*.03,j*.037))+(noise(i*.39,j*.44)>.295?-48:0);
  const out=d>1, dry=Math.max(0,Math.min(1,1.53-d*1.62+noise(i*.024,j*.024)*.41));
  let mix=out?Math.max(0,1-(d-1)*2.02+.54*noise(i*.044,j*.047)):1;
  const c=out?[205,166,46]:[72+124*dry,30+91*dry,13+58*dry];
  for(let q=0;q<3;q++)pigment[4*k+q]+=mix*(c[q]+texture-pigment[4*k+q]);
  if(!out)alpha[k*4+3]=255;
 }
 ctx.putImageData(damaged,0,0);
 // Trace the same pixels with a luminous border, retaining the real texture.
 const border=mask.createImageData(512,1024);
 for(let k=0;k<field.length;k++){
  if(field[k]>1.5)continue;
  const inside=!!alpha[k*4+3],i=k*4;
  let edge=false;
  for(let dy=-2;dy<=2&&!edge;dy++)for(let dx=-2;dx<=2;dx++){
    if(!!alpha[(k+dy*512+dx)*4+3]!==inside){edge=true;break}
  }
  border.data[i]=255;border.data[i+1]=edge?232:88;border.data[i+2]=edge?119:18;
  border.data[i+3]=edge?250:inside?118:0;
 }
 mask.putImageData(border,0,0);
 const overlay=new T.CanvasTexture(masks);overlay.colorSpace=T.SRGBColorSpace;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(1,1,44,95),attr=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<attr.count;i++){
  const p=surface(uv.getX(i)*2-1,uv.getY(i));attr.setXYZ(i,p.x,p.y,p.z);
 }
 geo.computeVertexNormals();
 const living=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.51,bumpMap:map,bumpScale:.00126});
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
 // A tapered midrib follows the embossed blade, including at the petiole.
 const rib=new T.MeshStandardMaterial({color:0xb4bf5b,roughness:.61});
 const petiole=v(-.153,-1.98,.016);
 tube([petiole,v(-.055,-1.79,.06),surface(0,0),surface(0,.088)],.035,new T.MeshStandardMaterial({color:0x856033}));
 const veinPoints=Array.from({length:62},(_,i)=>surface(0,i/61));
 const vein=tube(veinPoints,.023,rib),p=vein.geometry.attributes.position;
 const midline=new T.CatmullRomCurve3(veinPoints);
 for(let i=0;i<p.count;i++){
  const t=Math.floor(i/8)/(2*veinPoints.length),a=midline.getPointAt(t);
  const b=v().fromBufferAttribute(p,i).lerp(a,.05+.91*t);p.setXYZ(i,b.x,b.y,b.z);
 }
 vein.geometry.computeVertexNormals();
 // Shallow caps of dew. The viewing direction changes the reflected
 // sky rim and the smaller sun glint independently of the blade texture.
 const drops=new T.MeshBasicMaterial({color:0xe4f3cd,transparent:true,depthWrite:false});
 drops.customProgramCacheKey=()=> 'durian-dew';
 drops.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 dewN;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ndewN=normalMatrix * normal;');
   shader.fragmentShader='varying vec3 dewN;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 n=normalize(dewN);
     float h=max(0.,dot(n,normalize(vec3(-.36,.48,.81))));
     float shine=smoothstep(.945,.994,h);
     float rim=pow(1.-clamp(n.z,0.,1.),1.4);
     float lens=pow(max(0.,dot(n,normalize(vec3(.31,-.74,.43)))),6.);
     outgoingLight=vec3(.004,.022,.007)+shine+vec3(.66,.97,1.)*rim+vec3(.65,.78,.17)*lens;
     diffuseColor.a=min(1.,.38+.81*shine+.65*rim+.4*lens);
     #include <opaque_fragment>
   `);
 };
 const bead=new T.PlaneGeometry(1,1,15,7),bp=bead.attributes.position,bu=bead.attributes.uv;
 for(let i=0;i<bp.count;i++){
  const a=PI*2*bu.getX(i),b=(1-bu.getY(i))*PI*.56;
  bp.setXYZ(i,cos(a)*sin(b),sin(a)*sin(b),cos(b)*.84);
 }
 bead.computeVertexNormals();
 for(const [x,t,r] of [[-.32,.255,.042],[-.47,.236,.018],[.67,.411,.052],[.54,.393,.021],[-.33,.717,.034],[.24,.841,.025],[-.71,.512,.016]]){
  const d=new T.Mesh(bead,drops);d.position.copy(surface(x,t));d.position.z+=r*.10;
  d.scale.set(r,r*1.11,r);d.renderOrder=2;leaf.add(d);
 }
 // Merge bark, fruit and leaf geometry by material, so the whole tree needs
 // only three extra draw calls. Each branch terminates at a petiole.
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
 const wood=batch(),green=batch(),rind=batch(),tau=PI*2;
 // Longitudinal furrows, chips and lichen across each branch.
 const bark=document.createElement('canvas');bark.width=256;bark.height=512;
 const bc=bake(bark),barkPixels=bc.createImageData(256,512);
 for(let y=0,k=0;y<512;y++)for(let x=0;x<256;x++){
   const u=x+12*noise(x/71,y/66)+4*noise(x*.06,y*.033);
   const n=noise(u*.24,y*.018),g=noise(u*.051,y*.019),chip=rand()*33;
   const l=95+n*99+g*61+chip+noise(x*.3,y*.3)*51;
   barkPixels.data[k++]=l+13;barkPixels.data[k++]=l*.83;barkPixels.data[k++]=l*.66;barkPixels.data[k++]=255;
 }
 bc.putImageData(barkPixels,0,0);
 if(atlas?.naturalWidth){
  bc.globalAlpha=.72;bc.drawImage(atlas,0,0,atlas.naturalWidth,atlas.naturalHeight,0,0,256,512);
 }
 const grain=new T.CanvasTexture(bark);grain.colorSpace=T.SRGBColorSpace;
 function branch(points,base,tip,n=8){
  const line=new T.CatmullRomCurve3(points),rings=points.length*3;
  const frames=line.computeFrenetFrames(rings,false);
  const ridges=Array.from({length:n},()=>.65+.56*rand());
  wood.grid(rings,n,(t,u)=>{
   const i=Math.round(t*rings),p=line.getPointAt(t),f=ridges[Math.round(n*u)%n];
   const radius=(base*(1-t)+tip*t)*(.77+.26*f)*(1+.38*(1-t)**9);
   p.addScaledVector(frames.normals[i],radius*cos(tau*u));
   p.addScaledVector(frames.binormals[i],radius*sin(tau*u));
   const c=new T.Color(0xe2d6c3).lerp(new T.Color(0xdfe488),.8*t/(1+base*42));
   return [p,c.multiplyScalar(f*(.72+.54*rand())),u,t];
  });
  return line;
 }
 function spray(p,a,len,depth,roll){
  const dir=v(cos(a),sin(a),depth).normalize(),side=v(-sin(a),cos(a),0);
  const normal=dir.clone().cross(side);
  const light=.68+.5*rand()+.56*p.z+.22*p.y;
  const tint=new T.Color(0x71cdb4).lerp(new T.Color(0xfffc9f),rand());
  if(rand()<.12)tint.setRGB(1.62,1.06,.38);
  tint.multiplyScalar(Math.max(.31,light));
  const fall=.36+rand()*.41,torsion=rand()-.5;
  green.grid(9,4,(t,u)=>{
   const x=2*u-1,w=.186*pow(Math.max(0,sin(t*PI)),.72)*(1.31-.58*t);
   const pt=p.clone().addScaledVector(dir,len*t),twist=roll+t*torsion;
   pt.addScaledVector(side,x*w*len*cos(twist));
   pt.addScaledVector(normal,len*(x*w*sin(twist)+.094*sin(PI*t)-abs(x)*w*.43));
   pt.y-=len*t*t*fall;
   return [pt,tint.clone().multiplyScalar((.42+.69*t)*(x===0?1.41:.93)),u,t];
  });
 }
 function cluster(p,len,side){
  for(let i=0;i<10;i++){
   const a=-.6+1.84*rand(),dir=side*(i===1||i===5||i===8?-1:1);
   spray(p,dir>0?a:PI-a,len*(.67+.59*rand()),1.71*rand()-1,2.08*rand()-1.18);
  }
 }
 seed=33645;
 const stem=branch([v(-.18,-2.12,-.22),v(-.152,-1.08,-.28),v(-.207,-.48,-.24),v(-.097,.19,-.25),v(-.06,.63,-.22),v(-.003,1.245,-.21)],.153,.015,19);
 for(let i=0;i<18;i++){
  const u=.244+i*.039,phi=2.4*i+.58;
  const start=stem.getPointAt(u),d=v(cos(phi),.13+.24*rand(),sin(phi));
  const length=(1.04+.18*rand())*(1-.59*Math.max(0,(u-.51)/.49));
  const tip=start.clone().addScaledVector(d,length);
  tip.z=Math.min(.14,tip.z);
  const fork=branch([start,start.clone().lerp(tip,.41).add(v(.04,.195,.02)),tip.clone().lerp(start,.2).add(v(0,.105,0)),tip],.057*(1-u)+.018,.009);
  const side=d.x>0?1:-1;
  cluster(tip,.456-.058*u,side);
  cluster(fork.getPointAt(.73),.392,-side);
  const joint=fork.getPointAt(.42),top=joint.clone().add(v(.12*side,.245,-.19));
  branch([joint,top],.019,.006,5);cluster(top,.384,side);
 }
 cluster(stem.getPointAt(.99),.39,1);
 cluster(stem.getPointAt(.96),.37,-1);
 function fruit(root,r,tilt){
   const center=root.clone().add(v(.012,-r*1.55,.015));
   branch([root,root.clone().add(v(-.04,-r*.27,.01)),center.clone().add(v(tilt*r,r,0))],r*.111,r*.075);
   function fruitPoint(t,u,l){
     const a=PI*t,b=tau*u+.16*sin(a*1.42);
     const w=r*l*sin(a)*(1+.046*cos(5*b)-.188*cos(a)+.024*sin(7*b+a));
     return center.clone().add(v(w*cos(b)+tilt*r*cos(a),1.28*r*l*cos(a),w*sin(b)));
   }
   // A phyllotactic spiral avoids regular horizontal rings on the rind.
   const count=r>.2?275:194;
   for(let i=0;i<count;i++){
    const t=Math.acos(1-2*(i+.5)/count)/PI,u=i*.61803399;
    const s=Math.sin(t*PI),n=Math.max(6,Math.sqrt(count*PI)*s);
    const apex=fruitPoint(t+(.24-rand())*.021,u+(rand()-.5)*.46/n,1.096+.13*rand());
    const pigment=new T.Color(0x729120).lerp(new T.Color(0xefbd3d),.09+.67*rand());
    pigment.multiplyScalar(.44+.49*s+.21*cos(5*tau*u));
    for(let q=0;q<5;q++){
     const base=[0,1].map(d=>fruitPoint(t+.044*cos((q+d)*tau/5+u),u+.75*sin((q+d)*tau/5+u)/n,.995));
     const k=rind.vert(apex,pigment.clone().multiplyScalar(1.49));
     rind.vert(base[0],pigment.clone().multiplyScalar(.21));
     rind.vert(base[1],pigment.clone().multiplyScalar(.49));rind.ix.push(k,k+1,k+2);
    }
   }
   rind.grid(18,24,(t,u)=>[fruitPoint(t,u,.987),new T.Color(0x46531b)]);
 }
 const limb=branch([stem.getPointAt(.508),v(-.4,.144,.193),v(-.76,.21,.44),v(-1.108,.143,.507)],.069,.017);
 fruit(limb.getPointAt(.57),.282,-.124);fruit(limb.getPointAt(.88),.178,.135);
 cluster(limb.getPointAt(.96),.376,-1);
 const neck=petiole.clone().multiplyScalar(scale).applyQuaternion(leaf.quaternion).add(leaf.position);
 const main=branch([stem.getPointAt(.506),v(.017,.422,.103),neck],.055,.015);
 cluster(main.getPointAt(.63),.386,1);
 // Additional lateral sprays fill out the mature canopy behind the fruit.
 for(const [x,y,z,u] of [[-.78,.76,-.48,.61],[.85,.74,-.454,.56],
  [.54,.29,-.5,.48],[1.043,.03,-.26,.36],[-.603,-.692,-.44,.28],[.79,-.56,-.51,.32]]){
  const top=v(x,y,z),a=stem.getPointAt(u);
  const side=x<0?-1:1;
  const b=branch([a,a.clone().lerp(top,.6).add(v(0,.2,0)),top],.03,.007,6);
  cluster(top,.444,side);cluster(b.getPointAt(.56),.355,side);
 }
 // Keep the petiole joined to a lateral woody shoot in the macro view.
 tube([v(.58,-2.55,-.23),v(.241,-2.15,-.09),petiole,v(-.41,-1.972,-.041),v(-.87,-2.19,-.23)],.047,
   new T.MeshStandardMaterial({color:0x9c9081,map:grain,roughness:.84}));
 const woodMaterial=wood.finish({map:grain}),greenMaterial=green.finish({map:healthy,roughness:.52}),rindMaterial=rind.finish({roughness:.63});
 const wind={value:0};
 greenMaterial.customProgramCacheKey=()=> 'durian-breeze';
 greenMaterial.onBeforeCompile=shader=>{
   shader.uniforms.wind=wind;
   shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nfloat k = wind*3.0+position.x*2.7+position.y*1.6+position.z; transformed += uv.y*uv.y*vec3(.032*sin(k),.028*cos(k),.037*sin(.6666667*k));');
 };
 // Mint viewfinder brackets start broad, then lock on the exact lesion.
 const frame=new T.Group(),marker=new T.MeshBasicMaterial({color:0x82ffdc,depthTest:false,transparent:true,depthWrite:false});
 group.add(frame);
 for(const x of [-1,1])for(const y of [-1,1])for(const h of [false,true]){
  const m=new T.Mesh(new T.BoxGeometry(h?.216:.02,h?.02:.216,.009),marker);
  m.position.set(x*(h?.893:1),y*(h?1:.893),0);m.renderOrder=4;frame.add(m);
 }
 const lesion=surface(375/256-1,1-425/1024),center=surface(0,.53);
 const smooth=(a,b,t)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)};
 const leafToLocal=p=>p.clone().multiplyScalar(scale).applyQuaternion(leaf.quaternion).add(leaf.position);
 function tick(seconds,phase=(seconds%9)/3){
   const loop=smooth(2.62,3,phase),zoom=smooth(.89,1.62,phase)*(1-loop);
   const acquire=smooth(.12,.72,phase)*(1-loop),lock=smooth(1.61,2.21,phase)*(1-loop);
   const sway=sin(phase*tau/3);
   wind.value=phase*tau/3;
   leaf.rotation.x=-.025+.093*sway+.043*sin(wind.value*3);
   leaf.rotation.y=.106*sin(wind.value*2);
   leaf.rotation.z=angle+.015*sin(wind.value*4);
   // Keep the blade attached to the branch as it turns in the breeze.
   leaf.position.copy(neck).sub(petiole.clone().multiplyScalar(scale).applyQuaternion(leaf.quaternion));
   const target=leafToLocal(lesion);
   const middle=leafToLocal(center);
   orchard.rotation.y=-.218*sway;
   orchard.rotation.x=.036*cos(wind.value);
   orchard.rotation.z=.008*sin(wind.value*2);
   const aim=middle.clone().lerp(target,.14+.18*lock);
   orchard.scale.setScalar(.998+2.206*zoom+.246*lock);
   orchard.position.copy(aim).multiplyScalar(-zoom*orchard.scale.x).applyQuaternion(orchard.quaternion);
   const local=p=>p.applyQuaternion(orchard.quaternion).multiplyScalar(orchard.scale.x).add(orchard.position);
   focus.copy(local(target));frame.position.copy(local(middle)).lerp(focus,lock);
   frame.position.z+=.07;
   frame.position.x*=acquire;
   const extent=(1.16-.69*acquire+.852*zoom*zoom)*(1-lock)+.48*lock;
   frame.scale.set(extent,extent,1);
   marker.opacity=.88;
   greenMaterial.color.setScalar(1-.71*zoom);woodMaterial.color.setScalar(1-.73*zoom);rindMaterial.color.setScalar(1-.86*zoom);
   sweep.value=1.08-1.22*smooth(1.29,2.37,phase);
   power.value=smooth(1.27,1.48,phase)*(1-smooth(2.21,2.4,phase));
   segmented.visible=phase>1.75&&phase<3;
   outline.opacity=smooth(1.75,1.98,phase)*(1-loop);
 }
 tick(0);
 return {group,tick,focus};
};
