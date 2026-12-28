/* Hands the rooms that kit.js, clinic.js and evening.js build, and the town of town.js, to paint.mjs: triangles, colours, pictures and lamps in one file for
   every room. Nothing is drawn here. */
importScripts('/scripts/films/retail.js','/scripts/films/clinic.js','/scripts/films/evening.js','/scripts/films/crossing.js','/scripts/films/mopeds.js','/scripts/films/town.js');
const wanted={clinic:clinicPlate,hall:storePlate,office:officePlate,library:libraryPlate,studio:studioPlate,shop:shopPlate,evening:eveningPlate,home:homePlate,town:townAround};
self.takeRoom=(s,{at=[0,0,0],from=[0,0,0],fov=90,soft,around=null,light:{bright=.5,windows=[],panes=[],sun=null,walls=[6.2,8],shade=[.80,.80,.78]}={}})=>{
 s.updateMatrixWorld(true);const mats=[],pictures=[],known=new Map(),seen=new Map(),parts=[];let many=0;
 const pictureOf=map=>{if(!map?.image)return -1;if(seen.has(map))return seen.get(map);const w=map.image.width,h=map.image.height,c=new OffscreenCanvas(w,h),x=c.getContext('2d');x.drawImage(map.image,0,0);pictures.push({w,h,data:x.getImageData(0,0,w,h).data});seen.set(map,pictures.length-1);return pictures.length-1};
 const materialOf=(m,lamp)=>{const key=m.uuid+lamp;if(known.has(key))return known.get(key);const basic=m.isMeshBasicMaterial,c=m.color,e=m.emissive||new T.Color(0),k=m.emissiveIntensity??1,g=m.userData.glow??1;
  mats.push(basic?[0,0,0,c.r*g,c.g*g,c.b*g,1,0,pictureOf(m.map),lamp?1:0]:[c.r,c.g,c.b,e.r*k*(m.userData.paint?0:1),e.g*k*(m.userData.paint?0:1),e.b*k*(m.userData.paint?0:1),m.roughness??.7,m.metalness??0,pictureOf(m.map),lamp?1:0]);known.set(key,mats.length-1);return mats.length-1};
 const add=(o,M,tint)=>{const g=o.geometry,all=g.index?g.index.count:g.attributes.position.count;for(const [from2,count,mat2] of Array.isArray(o.material)?g.groups.map(q=>[q.start,q.count,o.material[q.materialIndex]]):[[0,all,o.material]])take(o,M,tint,from2,count,mat2)},take=(o,M,tint,first,count,mat2)=>{
  const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,ix=g.index,N=new T.Matrix3().getNormalMatrix(M),a=v3(),out=new Float32Array(count/3*28),map=mat2.map,r=map?.repeat,f=map?.offset,m=materialOf(mat2,!!o.userData.lamp);
  for(let t=0;t<count/3;t++){for(let k=0;k<3;k++){const i=ix?ix.getX(first+t*3+k):first+t*3+k,q=t*28;a.fromBufferAttribute(p,i).applyMatrix4(M).toArray(out,q+k*3);if(n)a.fromBufferAttribute(n,i).applyMatrix3(N).normalize().toArray(out,q+9+k*3);else out[q+10+k*3]=1;if(uv){out[q+18+k*2]=uv.getX(i)*(r?.x??1)+(f?.x??0);out[q+19+k*2]=1-(uv.getY(i)*(r?.y??1)+(f?.y??0))}}out.set([tint.r,tint.g,tint.b,m],t*28+24)}
  parts.push(out);many+=count/3;
 };
 const white=new T.Color(1,1,1),high=walls[2]??3.6,box=(w,h,x,y,z,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),clay(new T.Color(...shade)));m.position.set(x,y,z);m.rotation.y=ry;m.updateMatrixWorld(true);add(m,m.matrixWorld,white)};
 s.traverse(o=>{if(!o.isMesh||!o.visible)return;if(o.isInstancedMesh){const M=new T.Matrix4(),c=new T.Color(1,1,1);for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);if(o.instanceColor)o.getColorAt(i,c);add(o,M.premultiply(o.matrixWorld),c)}}else add(o,o.matrixWorld,white)});
 // The room is closed: light that would leave it at the sides or behind the viewer comes back from there as well.
 if(!around){box(walls[1]+1,high,-walls[0],high/2-.1,walls[1]/2,PI/2);box(walls[1]+1,high,walls[0],high/2-.1,walls[1]/2,-PI/2);box(2*walls[0]+1,high,0,high/2-.1,walls[1],PI)}
 const size=6*4+20*4+mats.length*40+pictures.reduce((n,p)=>n+8+p.data.length,0)+many*112+windows.length*48+panes.length*20,file=new ArrayBuffer(size),I=new Int32Array(1),F=new Float32Array(I.buffer),B=new Uint8Array(file),four=new Uint8Array(I.buffer);let at0=0;
 const int=v=>{I[0]=v;B.set(four,at0);at0+=4},num=v=>{F[0]=v;B.set(four,at0);at0+=4},block=b=>{B.set(new Uint8Array(b.buffer,b.byteOffset,b.byteLength),at0);at0+=b.byteLength};
 [mats.length,pictures.length,many,windows.length,panes.length,around?1:0].forEach(int);const head=[...(around?.eye||from),...(around?[around.up,around.down,0]:at),fov,...(sun?.from||[0,1,0]),...(sun?.power||[0,0,0]),sun?.soft??.006];while(head.length<20)head.push(0);head.forEach(num);mats.flat().forEach(num);
 for(const p of pictures){int(p.w);int(p.h);block(p.data)}parts.forEach(block);windows.flat().forEach(num);panes.flat().forEach(num);
 return {look:{soft,light:bright,fov,around},convertToBlob:async()=>new Blob([file])};
};
self.film={name:'rooms',cut:0,tone:'teal',steps:[1],camera:()=>({at:[0,1,0],far:4,turn:0,tilt:.1}),async build(){self.surroundings={};for(const [name,draw] of Object.entries(wanted)){const picture=await draw();self.surroundings[name]={picture,room:true,seed,look:picture.look}};return()=>{}}};
