/* A face of its own for every person. The mesh is the one of the site's figure (MakeHuman hm08, CC0); here
   it is bent a little for each person, painted, and given eyes with an iris, brows of single hairs, lashes,
   lids that blink and a mouth that can smile, speak or stand open. Units: those of the head mesh. */
const SKIN_NOISE={};
/* Fine unevenness of skin, and the lines that come with age. Seen from the front. */
function skinMaps(age){
 const key=age.toFixed(1);if(SKIN_NOISE[key])return SKIN_NOISE[key];
 const N=512,c=new OffscreenCanvas(N,N),x=c.getContext('2d'),b=new OffscreenCanvas(N,N),y=b.getContext('2d');x.fillStyle='#f4f1ee';x.fillRect(0,0,N,N);y.fillStyle='#808080';y.fillRect(0,0,N,N);
 for(let i=0;i<900;i++){const r=6+26*random();x.fillStyle=random()<.5?'rgba(214,150,128,.035)':'rgba(255,255,255,.05)';x.beginPath();x.arc(N*random(),N*random(),r,0,2*PI);x.fill()}
 for(let i=0;i<9000;i++){y.fillStyle=random()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.07)';y.beginPath();y.arc(N*random(),N*random(),.7+1.1*random(),0,2*PI);y.fill()}
 // px from head units: x -.6..6, y 0..1.5
 const X=v=>(v/1.2+.5)*N,Y=v=>(1-v/1.5)*N;
 const line=(pts,k,w)=>{for(const [z,ink] of [[y,`rgba(0,0,0,${.55*k})`],[x,`rgba(120,62,44,${.16*k})`]]){z.strokeStyle=ink;z.lineWidth=w;z.lineCap='round';for(const s of [-1,1]){z.beginPath();pts.forEach(([a,h],i)=>i?z.lineTo(X(s*a),Y(h)):z.moveTo(X(s*a),Y(h)));z.stroke()}}};
 if(age>.05){
  for(const [h,w] of [[1.06,.20],[1.10,.23],[1.145,.21]])line(Array.from({length:12},(_,i)=>[w*i/11,h+.006*sin(i*1.7+h*30)]),age*.8,2);
  for(let i=0;i<4;i++)line([[.222,.905-.012*i+.006],[.262,.925-.030*i]],age*.7,1.6);
  line([[.105,.715],[.135,.680],[.155,.640],[.160,.600]],age,3.2);line([[.120,.560],[.125,.520]],age*.8,2.4);line([[.095,.855],[.140,.842],[.190,.852]],age,2.6);line([[.110,.835],[.155,.822],[.200,.838]],age*.7,2.2);
 }
 const map=new T.CanvasTexture(c),bump=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace;return SKIN_NOISE[key]={map,bump};
}
let irisMap;
const eyeMap=()=>irisMap||=(()=>{
 const N=256,c=new OffscreenCanvas(N,N),x=c.getContext('2d'),R=54;x.fillStyle='#e9e3da';x.fillRect(0,0,N,N);
 let g=x.createRadialGradient(128,128,50,128,128,128);g.addColorStop(0,'rgba(190,140,120,0)');g.addColorStop(1,'rgba(150,92,78,.55)');x.fillStyle=g;x.fillRect(0,0,N,N);
 g=x.createRadialGradient(128,128,8,128,128,R);g.addColorStop(0,'#1a0d08');g.addColorStop(.42,'#3b2113');g.addColorStop(.78,'#4a2a17');g.addColorStop(.94,'#1d100a');g.addColorStop(1,'rgba(29,16,10,0)');x.fillStyle=g;x.beginPath();x.arc(128,128,R,0,2*PI);x.fill();
 for(let i=0;i<150;i++){const a=2*PI*random(),r0=22+4*random(),r1=36+13*random();x.strokeStyle=random()<.6?'rgba(126,78,44,.35)':'rgba(16,8,5,.35)';x.lineWidth=1;x.beginPath();x.moveTo(128+r0*cos(a),128+r0*sin(a));x.lineTo(128+r1*cos(a+.05),128+r1*sin(a+.05));x.stroke()}
 x.fillStyle='#050303';x.beginPath();x.arc(128,128,21,0,2*PI);x.fill();
 g=x.createLinearGradient(0,70,0,140);g.addColorStop(0,'rgba(30,14,10,.62)');g.addColorStop(1,'rgba(30,14,10,0)');x.fillStyle=g;x.fillRect(0,0,N,N); // the shadow of the upper lid
 x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.arc(110,113,7.5,0,2*PI);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.arc(146,146,5,0,2*PI);x.fill();
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m;
})();
function browMap(color){
 const c=new OffscreenCanvas(256,64),x=c.getContext('2d'),tone=new T.Color(color);
 for(let i=0;i<260;i++){
  const u=random(),half=24*(.50+.50*S(0,.20,u))*(1-.72*S(.52,1,u)),k=.55+.9*random(),q=tone.clone().multiplyScalar(k).convertLinearToSRGB(),lean=mix(1.25,.22,S(0,.45,u)),l=12+9*random(),y=34+half*(random()*1.5-.55);
  x.strokeStyle=`rgba(${q.r*255|0},${q.g*255|0},${q.b*255|0},${.50+.45*random()})`;x.lineWidth=1.1+1.1*random();x.beginPath();x.moveTo(u*250,y);x.quadraticCurveTo(u*250+.5*l*cos(lean),y-.62*l*sin(lean),u*250+l*cos(lean*.72),y-l*sin(lean)*.80);x.stroke();
 }
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m;
}
/* face: how this person differs from the model, each about -1..1. mood: smile, worry, open. */
function visage(m,{skin,hair,figure='man',face={},age=0,beard=.5,smile=.5,brow,glasses=null}={}){
 const lady=figure==='woman',F={jaw:lady?-.75:.15,chin:lady?-.35:.1,cheek:lady?.35:0,nose:lady?-.45:0,flare:lady?-.35:.1,bridge:0,ridge:lady?-.9:.35,lip:lady?.7:0,wide:lady?-.35:0,long:0,eye:lady?.9:.35,...face};
 const anchor=m.skull.children.find(o=>o.children.some(q=>q.geometry?.index&&q.geometry.attributes.position.count>3000)),mesh=anchor.children.find(q=>q.geometry?.attributes.position.count>3000&&q.geometry.index&&q.material.vertexColors),geo=mesh.geometry=mesh.geometry.clone();
 // The simple eyes and the painted brows go.
 for(const e of m.eyes)e.removeFromParent();anchor.children.filter(o=>o.geometry?.type==='TubeGeometry'||o.geometry?.type==='TorusGeometry').forEach(o=>anchor.remove(o));m.mark.removeFromParent();
 const pos=geo.attributes.position,n=pos.count,rest=new Float32Array(n*3),paint=new Float32Array(n*3),uv=new Float32Array(n*2);
 const bend=(x,y,z)=>{
  const s=x<0?-1:1,a=abs(x);let X=x,Y=y,Z=z,w;
  w=S(.82,.46,y)*S(-.20,.10,z);X*=1+.10*F.jaw*w;
  w=S(.565,.43,y)*S(.18,.34,z);Y-=.032*F.chin*w;Z+=.012*F.chin*w;
  w=exp(-(((a-.25)/.12)**2+((y-.75)/.10)**2))*S(0,.2,z);X+=s*.016*F.cheek*w;Z+=.010*F.cheek*w;
  w=exp(-((x/.075)**2+((y-.735)/.075)**2))*S(.42,.50,z);Z+=.026*F.nose*w;
  w=exp(-(((y-.715)/.045)**2))*S(.41,.46,z)*S(.14,.10,a);X*=1+.20*F.flare*w;
  w=exp(-((x/.045)**2+((y-.875)/.075)**2))*S(.38,.44,z);Z+=.014*F.bridge*w;
  w=exp(-(((a-.135)/.11)**2+((y-.980)/.045)**2))*S(.25,.36,z);Z+=.013*F.ridge*w;
  w=exp(-((x/.095)**2+((y-.592)/.042)**2))*S(.42,.47,z);Z+=.011*F.lip*w;Y+=(y>.592?.006:-.006)*F.lip*w;
  // Lips that meet.
  w=exp(-((x/.115)**4))*S(.40,.44,z);if(y>.545&&y<.5925)Y+=.0075*w*S(.545,.584,y);else if(y>=.5925&&y<.625)Y-=.0035*w*S(.625,.600,y);
  // A wider eye.
  w=exp(-(((a-.147)/.066)**4))*S(.30,.36,z);if(y>.899&&y<.965)Y+=.0085*F.eye*w*S(.965,.925,y)*S(.899,.908,y);
  X*=1+.05*F.wide;if(y<.9)Y=.9+(Y-.9)*(1+.05*F.long);
  return [X,Y,Z];
 };
 // The inside of the lower lid lies behind the skin. A few points belong to both: those stay with the skin.
 const inner=new Set(),outer=new Set(),near=new Map(),ix=geo.index.array,V=[v3(),v3(),v3()];
 for(let i=0;i<ix.length;i+=3){
  V.forEach((p,k)=>p.fromBufferAttribute(pos,ix[i+k]));const y=(V[0].y+V[1].y+V[2].y)/3,a=abs(V[0].x);if(y<.79||y>.880||a<.07||a>.245||V[0].z<.32)continue;
  V[1].sub(V[0]);V[2].sub(V[0]);const skinSide=V[1].x*V[2].y-V[1].y*V[2].x>0;
  for(let k=0;k<3;k++){const v=ix[i+k];if(!skinSide){if(y<.873)inner.add(v);continue}outer.add(v);const h=pos.getY(v),b=abs(pos.getX(v));if(b<.095||b>.235||h<.80||h>.8715)continue;if(!near.has(v))near.set(v,new Set());near.get(v).add(ix[i+(k+1)%3]).add(ix[i+(k+2)%3])}
 }
 for(const v of outer)inner.delete(v);
 // What faces backwards behind the lids is never seen, but it could shine through: leave it out.
 {const keep=[];for(let i=0;i<ix.length;i+=3){V.forEach((p,k)=>p.fromBufferAttribute(pos,ix[i+k]));const y=(V[0].y+V[1].y+V[2].y)/3,a=(abs(V[0].x)+abs(V[1].x)+abs(V[2].x))/3,z=(V[0].z+V[1].z+V[2].z)/3;V[1].sub(V[0]);V[2].sub(V[0]);V[1].cross(V[2]).normalize();if(!(y>.79&&y<1.0&&a>.07&&a<.25&&z>.28&&V[1].z<-.12))keep.push(ix[i],ix[i+1],ix[i+2])}geo.setIndex(keep)}
 const lips=lady?[.88,.50,.50]:[.90,.68,.64],stubble=lady?0:beard;
 for(let i=0;i<n;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=abs(x),q=bend(x,y,z);if(inner.has(i)&&y<.8745)q[2]-=.024;rest.set(q,3*i);uv[2*i]=x/1.2+.5;uv[2*i+1]=y/1.5;
  let r=1,g=1,b=1;const by=(k,p,q2,s2)=>{r*=1-k*(1-p);g*=1-k*(1-q2);b*=1-k*(1-s2)},front=S(.02,.20,z);
  by(front*exp(-(((a-.205)/.085)**2+((y-.755)/.085)**2)),1.03,lady?.86:.92,lady?.84:.90);            // cheeks
  by(exp(-((x/.075)**2+((y-.725)/.055)**2))*S(.44,.52,z),1.02,.90,.87);                               // tip of the nose
  by(exp(-(((a-.150)/.095)**2+((y-.925)/.042)**2))*front,.86,.78,.76);                                // hollow above the eye
  by(exp(-(((a-.140)/.072)**2+((y-.852)/.020)**2))*front,mix(.93,.80,age),mix(.89,.72,age),mix(.90,.72,age)); // under it
  if(a>.345)by(S(.345,.40,a)*S(.66,.70,y)*S(1.0,.95,y),1.0,.86,.82);                                  // ears
  if(stubble){const w=S(.735,.66,y)*S(.36,.42,y)*S(-.08,.10,z)*(1-exp(-((x/.12)**2+((y-.592)/.050)**2)*1.2))+.8*exp(-((x/.10)**2+((y-.655)/.022)**2))*S(.4,.46,z);by(stubble*min(1,w),.80,.80,.84)}
  const top=.592+.047*max(0,1-(a/.125)**1.7)+.005*exp(-(((a-.030)/.020)**2))-.006*exp(-((x/.012)**2)),low=.592-.046*max(0,1-(a/.120)**2);
  if(a<.126&&z>.36)by(S(low-.007,low+.005,y)*S(top+.007,top-.004,y),...lips);
  if(a<.122&&z>.40)by(exp(-(((y-.5895)/.0050)**2)),.42,.30,.30);                                        // where the lips meet
  if(z>.34&&a>.080&&a<.216){const u=(a-.147)/.066,lid=.9145-.012*max(0,abs(u)-.55)**1.2*2.2;by(S(.0085,.002,abs(y-lid))*S(.37,.385,z)*S(1.12,.95,abs(u)),.30,.24,.22);by(S(.006,.001,abs(y-.876))*S(1.05,.85,abs(u)),.80,.66,.64)} // the edge of the lids
  by(S(.44,.36,y)*S(.2,.0,z)*.6,.93,.90,.88);
  paint[3*i]=r;paint[3*i+1]=g;paint[3*i+2]=b;
 }
 // A crease of the mesh under the outer corner of the eye would look like a tear: smooth it away.
 for(let n2=0;n2<14;n2++){const next=[];for(const [v,set2] of near){const p=[0,0,0];for(const w of set2)for(let c=0;c<3;c++)p[c]+=rest[3*w+c]/set2.size;next.push([v,p])}for(const [v,p] of next)for(let c=0;c<3;c++)rest[3*v+c]=p[c]}
 geo.setAttribute('color',new T.BufferAttribute(paint,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 const {map,bump}=skinMaps(age),tone=new T.Color(skin),flesh=mesh.material=new T.MeshStandardMaterial({color:tone,vertexColors:true,map,bumpMap:bump,bumpScale:mix(.5,1.6,age),roughness:.62,side:T.DoubleSide});
 flesh.emissive.copy(tone).multiply(new T.Color(.055,.018,.012));                                       // light that passes through skin
 // Eyes.
 const ball=new T.SphereGeometry(1,28,20),bp=ball.attributes.position,bu=ball.attributes.uv;for(let i=0;i<bp.count;i++)bp.getZ(i)>-.2?bu.setXY(i,.5+bp.getX(i)/2,.5+bp.getY(i)/2):bu.setXY(i,.02,.5);
 const wet=new T.MeshStandardMaterial({map:eyeMap(),roughness:.16,metalness:0}),eyes=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.147*(1+.05*F.wide),.9065,.3185);o.scale.set(.069,.064,.0805);anchor.add(o);const e=new T.Mesh(ball,wet);o.add(e);return e});
 // Lashes and brows lie on the mesh.
 const ray=new T.Raycaster(),bare=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide})),down=v3(0,0,-1),from=v3();
 const skinZ=(x,y)=>{from.set(x,y,1);ray.set(from,down);return 1-(ray.intersectObject(bare)[0]?.distance??.6)};
 pos.array.set(rest);pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();bare.updateMatrixWorld();
 const thick=brow??(lady?.62:1),strands=new T.MeshStandardMaterial({map:browMap(hair),transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide}),line=[[.046,lady?.962:.960],[.095,lady?.980:.974],[.150,lady?.992:.983],[.205,lady?.984:.976],[.252,lady?.958:.954]];
 const curve=new T.CatmullRomCurve3(line.map(([x,y])=>v3(x,y,0))),brows=[-1,1].map(s=>{const g=garment(4,22,strands,anchor);g.mesh.castShadow=false;g.mesh.renderOrder=-1;const u2=g.mesh.geometry.attributes.uv;for(let i=0;i<u2.count;i++)u2.setXY(i,u2.getX(i),1-u2.getY(i));return {s,g,rest:Array.from({length:5*23},(_,k)=>{const i=floor(k/23),j=k%23,p=curve.getPoint(j/22),x=s*p.x*(1+.05*F.wide),y=p.y+(.5-i/4)*.050*thick;return [x,y,skinZ(x,y)+.0045]})}});
 const lashOf=new T.MeshStandardMaterial({color:0x120b09,roughness:.9,side:T.DoubleSide}),rim=[[.089,.9095,.397],[.108,.9140,.400],[.130,.9155,.4015],[.149,.9170,.4020],[.168,.9168,.4015],[.185,.9145,.4000],[.198,.9100,.3940],[.210,.9030,.3860]],lashes=[-1,1].map(s=>{const g=garment(1,rim.length-1,lashOf,anchor);g.mesh.castShadow=false;return {s,g,rest:rim.map(([x,y,z])=>bend(s*x,y,z))}});
 if(glasses){
  const g=new T.Group(),rimOf=new T.MeshStandardMaterial({color:glasses===true?0x17191b:glasses,roughness:.35,metalness:.35}),pane=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.10,roughness:.05,metalness:0,depthWrite:false});anchor.add(g);
  const w=.092,h=.068,shape=Array.from({length:28},(_,i)=>{const a=2*PI*i/28,c=cos(a),s=sin(a);return [w*Math.sign(c)*abs(c)**.72,h*Math.sign(s)*abs(s)**.72]}),bow=x=>.492-.55*max(0,abs(x)-.06)**1.55;
  for(const s of [-1,1]){tubeOf(shape.map(([x,y])=>{const X=s*.150+x;return v3(X,.892+y,bow(X))}),.0085,rimOf,g,true,90);const f=new T.ShapeGeometry(new T.Shape(shape.map(([x,y])=>new T.Vector2(x,y))));const p=f.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+s*.150,p.getY(i)+.892,bow(p.getX(i)+s*.150));f.computeVertexNormals();const q=new T.Mesh(f,pane);q.renderOrder=3;g.add(q);tubeOf([v3(s*.240,.915,bow(.240)),v3(s*.318,.922,.30),v3(s*.372,.925,.10),v3(s*.388,.915,-.06),v3(s*.380,.870,-.115)],.0080,rimOf,g)}
  tubeOf([v3(-.060,.905,bow(.06)),v3(-.022,.921,.512),v3(.022,.921,.512),v3(.060,.905,bow(.06))],.0080,rimOf,g);g.traverse(o=>{o.castShadow=false});
 }
 // The mouth, the lids and the brows move together.
 let was='';const at=v3();
 function set({blink=0,smile:happy=smile,worry=0,open=0,gaze=[0,0]}={}){
  eyes.forEach((e,i)=>{e.rotation.set(.105+gaze[1],gaze[0]+(i?-.02:.02),0,'YXZ')});
  const key=[blink,happy,worry,open].map(v=>v.toFixed(2)).join();if(key===was)return;was=key;
  const move=(x,y,z,o)=>{
   const s=x<0?-1:1,a=abs(x);let w=exp(-(((a-.118)/.045)**2+((y-.596)/.038)**2))*S(.30,.38,z);x+=s*.014*happy*w;y+=.030*happy*w;z-=.005*happy*w;
   w=exp(-(((a-.195)/.065)**2+((y-.715)/.060)**2))*S(.1,.3,z);y+=.010*happy*w;z+=.009*happy*w;
   if(open){w=S(.592,.575,y)*S(.08,.30,z)*(1-.0*a);const k=exp(-((a/.17)**4));y-=.055*open*w*mix(.75,1,k)*S(.36,.50,y+.10*k);if(a>.09&&y<.62&&y>.56){const c=exp(-(((a-.120)/.030)**2+((y-.592)/.03)**2));x-=s*.012*open*c}}
   if(blink){const lid=exp(-(((a-.147)/.072)**4))*S(.33,.37,z);if(y>.8985&&y<.972){const k=S(.972,.920,y)*lid*blink;y-=.0375*k;z+=.0065*k}else if(y>.862&&y<=.8985){const k=S(.862,.876,y)*lid*blink;y+=.003*k}}
   if(worry){w=exp(-(((a-.060)/.06)**2+((y-.975)/.05)**2));y+=.016*worry*w;x-=s*.006*worry*w}
   return o.set(x,y,z)};
  for(let i=0;i<n;i++){move(rest[3*i],rest[3*i+1],rest[3*i+2],at);pos.array[3*i]=at.x;pos.array[3*i+1]=at.y;pos.array[3*i+2]=at.z}pos.needsUpdate=true;geo.computeVertexNormals();
  for(const b of brows)b.g.set((u,a,o,i,j)=>{const [x,y,z]=b.rest[i*23+j];move(x,y,z,o)},false);
  for(const l of lashes)l.g.set((u,a,o,i,j)=>{const [x,y,z]=l.rest[j];move(x,y,z,o);if(i){const f=(j/(rim.length-1)-.35);o.x+=l.s*.010*f;o.y+=(lady?.0085:.0045)*(1-1.7*blink);o.z+=lady?.016:.010}},false);
 }
 set();
 return {set,smile,eyes,mesh};
}
