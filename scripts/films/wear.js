/* Clothes and hair for the person of man.js. The old figure had a separate shell for every bone, which
   left torn edges at the knee, the elbow and the belt. Here each sleeve, each trouser leg and the shirt
   is one surface that is drawn again for every pose, with folds where cloth folds: behind the knee,
   inside the elbow, above the shoe and round the hem. Lengths are in the units of the figure (.655 m). */
const {exp}=Math;
const curveOf=list=>{ // smooth values through [place, a, b, ...]
 const n=list.length,m=list[0].length-1;
 return x=>{let k=0;while(k<n-2&&x>list[k+1][0])k++;const a=list[k],b=list[k+1],p=list[k-1]||a,q=list[k+2]||b,h=b[0]-a[0],u=clamp((x-a[0])/h),r=[];
  for(let i=1;i<=m;i++){const s0=k?(b[i]-p[i])/(b[0]-p[0])*h:(b[i]-a[i]),s1=k<n-2?(q[i]-a[i])/(q[0]-a[0])*h:(b[i]-a[i]);const u2=u*u,u3=u2*u;r.push(a[i]*(2*u3-3*u2+1)+s0*(u3-2*u2+u)+b[i]*(3*u2-2*u3)+s1*(u3-u2))}
  return r};
};
function garment(rings,sectors,material,parent){
 const row=sectors+1,n=(rings+1)*row,g=new T.BufferGeometry(),pos=new Float32Array(n*3),uv=new Float32Array(n*2),index=[];
 for(let i=0;i<=rings;i++)for(let j=0;j<=sectors;j++){const k=i*row+j;uv[2*k]=j/sectors;uv[2*k+1]=i/rings;if(i<rings&&j<sectors)index.push(k,k+row,k+1,k+1,k+row,k+row+1)}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(index);
 const mesh=put(g,material,0,0,0,parent),p=v3();mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
 const at=(i,j,o=v3(),lift=0)=>{const k=3*(i*row+(j%sectors+sectors)%sectors),q=g.attributes.normal.array,l=lift?lift/(Math.hypot(q[k],q[k+1],q[k+2])||1):0;return o.set(pos[k]+q[k]*l,pos[k+1]+q[k+1]*l,pos[k+2]+q[k+2]*l)};
 return {mesh,rings,sectors,at,set(form,closed=true){
  for(let i=0;i<=rings;i++)for(let j=0;j<=sectors;j++){form(i/rings,2*PI*(closed&&j===sectors?0:j)/sectors,p,i,j);const k=3*(i*row+j);pos[k]=p.x;pos[k+1]=p.y;pos[k+2]=p.z}
  g.attributes.position.needsUpdate=true;g.computeVertexNormals();
  {const q=g.attributes.normal.array;for(let i=0;i<=rings;i++){const a=3*i*row,b=a+3*sectors;if(abs(pos[a]-pos[b])+abs(pos[a+1]-pos[b+1])+abs(pos[a+2]-pos[b+2])<1e-5)for(let c=0;c<3;c++)q[a+c]=q[b+c]=q[a+c]+q[b+c]}}
  g.computeBoundingSphere();g.computeBoundingBox();
 }};
}
/* The middle line of a limb: straight, round at the joint, straight. */
function bent(a,b,c,rho){
 const u=b.clone().sub(a),w=c.clone().sub(b),l1=u.length()||1e-4,l2=w.length()||1e-4;u.divideScalar(l1);w.divideScalar(l2);
 return {l1,l2,u,w,angle:Math.acos(clamp(u.dot(w),-1,1)),at(d,p,t){
  if(d<l1-rho){p.copy(a).addScaledVector(u,d);t.copy(u)}
  else if(d>l1+rho){p.copy(b).addScaledVector(w,d-l1);t.copy(w)}
  else{const q=(d-l1+rho)/(2*rho);p.copy(b).addScaledVector(u,-rho*(1-q)*(1-q)).addScaledVector(w,rho*q*q);t.copy(u).multiplyScalar(1-q).addScaledVector(w,q).normalize()}
 }};
}
/* Cloth is not smooth plastic: a fine weave, and a print where a print is worn. */
const weaves={};
function weave(){return weaves.bump||=(()=>{const n=256,c=new OffscreenCanvas(n,n),x=c.getContext('2d'),d=x.createImageData(n,n);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=128+42*sin(j*PI/2)*cos(i*PI/2)+26*(random()-.5),k=4*(i*n+j);d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255}x.putImageData(d,0,0);const m=new T.CanvasTexture(c);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(9,9);m.anisotropy=4;return m})()}
function printed(kind,color){
 const base='#'+new T.Color(color).getHexString(),c=new OffscreenCanvas(256,256),x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
 if(kind==='check'){ // the plain check of a work shirt
  for(const [w,o,tone] of [[52,0,'rgba(8,20,30,.34)'],[10,92,'rgba(255,255,255,.34)'],[10,164,'rgba(8,20,30,.20)']]){x.fillStyle=tone;x.fillRect(o,0,w,256);x.fillRect(0,o,256,w)}
 }else if(kind==='stripe'){x.fillStyle='rgba(30,52,84,.42)';for(let i=0;i<256;i+=32)x.fillRect(i,0,5,256)}
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=8;return m;
}
/* The large folds of a piece of clothing. They are drawn once as heights over the whole piece, u round the body or
   the limb with 0 in front (on a sleeve: outside) and .5 behind, v along it, and handed to the material as slopes and
   as shade. Cloth folds where it is pushed together, inside the elbow, behind the knee, at the waist and above the shoe,
   and where it is pulled, from the armpit and the crotch. Lengths are in units of the figure. */
const creased={};
function creases(kind){return creased[kind]||=(()=>{
 const [C,L,W,H]={body:[1.95,1.05,640,384],coat:[2.05,1.55,640,512],long:[.60,1.0,256,512],rolled:[.62,.76,256,384],tee:[.70,.42,256,192],leg:[.92,1.36,320,512]}[kind];
 const h=new Float32Array(W*H);let seed=kind.length*7919+kind.charCodeAt(0);const rnd=(a=0,b=1)=>{seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647};
 const dab=(u,v,w,a)=>{const cx=u*W,cy=v*H,rx=w/C*W,ry=w/L*H,X=2.4*rx,Y=2.4*ry;for(let j=max(0,floor(cy-Y));j<=min(H-1,cy+Y);j++){const dy=(j-cy)/ry;for(let i=floor(cx-X);i<=cx+X;i++){const dx=(i-cx)/rx,q=dx*dx+dy*dy;if(q<5.8)h[j*W+(i%W+W)%W]+=a*exp(-.9*q)}}};
 // One crease from a to b: thin at its ends, bent by bulge along v.
 const crease=(u0,v0,u1,v1,w,a,bulge=0)=>{const n=max(6,Math.ceil(Math.hypot((u1-u0)*C,(v1-v0)*L)/(w*.55)));for(let k=0;k<=n;k++){const t=k/n,e=sin(PI*t)**.6;dab(mix(u0,u1,t),mix(v0,v1,t)+bulge*4*t*(1-t),w*(.5+.5*e),a*e*.295)}};
 // A fan of creases that are pushed together round one point.
 const crush=(u,v,n,step,half,w,a,bulge)=>{for(let k=0;k<n;k++){const q=k-(n-1)/2,f=1-abs(q)/(n*.62),l=half*rnd(.7,1.1),x=u+rnd(-.05,.05)*half*4;crease(x-l,v+q*step+rnd(-.2,.2)*step,x+l*rnd(.7,1),v+q*step*1.25+rnd(-.2,.2)*step,w*rnd(.8,1.15),a*f,bulge*(q||.4)+rnd(-.3,.3)*step)}};
 if(kind==='body'||kind==='coat'){
  const c=kind==='coat',Y=y=>c?y*.80:y,waist=Y(.70);
  for(const s of [.25,.75])for(const d of [-1,1]){ // from the armpit over the chest and the shoulder blade
   for(let k=0;k<5;k++)crease(s+d*.018,Y(.375+.012*k),s+d*rnd(.085,.15),Y(.345+.052*k+rnd(-.01,.01)),.020,.0105-.0012*k,Y(rnd(-.004,.012)));
   crease(s+d*.03,Y(.33),s+d*.10,Y(.20),.022,.008,.004);
   crease(s+d*.035,Y(.46),s+d*rnd(.05,.09),Y(.66),.026,.009,0)}
  for(const [u,n,a] of [[.25,5,.0100],[.75,5,.0100],[.42,4,.0085],[.58,4,.0085],[.10,3,.0060],[.90,3,.0060]])crush(u,waist,n,.030,.058,.0175,a,.010);
  for(let k=0;k<9;k++){const u=(k+rnd(.2,.8))/9;crease(u,waist+rnd(.03,.07),u+rnd(-.03,.03),c?1:.99,.030,rnd(.006,.010),0)}
  for(let k=0;k<7;k++){const u=rnd(),v=Y(rnd(.44,.62));crease(u,v,u+rnd(-.10,.10),v+rnd(.05,.13),.022,rnd(.004,.007),0)}
  if(c)for(let k=0;k<11;k++){const u=(k+rnd(.2,.8))/11;crease(u,.70,u+rnd(-.02,.02),1.02,.034,rnd(.008,.013),0)}
 }else if(kind==='leg'){
  for(const s of [-1,1])for(let k=0;k<4;k++)crease(s*.03,.030+.018*k,s*rnd(.13,.20),.030+.040*k+rnd(-.01,.01),.0165,.0095-.0012*k,.006); // from the crotch and the hip
  crush(.5,.535,6,.024,.15,.0170,.0125,.006);for(const s of [.27,.73])crush(s,.530,4,.026,.07,.0165,.0085,.006);
  for(const s of [-1,1]){crease(s*.09,.50,s*.26,.43,.018,.0075,0);crease(s*.10,.56,s*.27,.62,.018,.0065,0)}
  for(let k=0;k<7;k++){const u=rnd(),v=rnd(.10,.36);crease(u,v,u+rnd(-.10,.10),v+rnd(.10,.20),.025,rnd(.0045,.0075),0)}
  for(let k=0;k<5;k++){const u=rnd(),v=rnd(.60,.72);crease(u,v,u+rnd(-.08,.08),v+rnd(.09,.16),.022,rnd(.004,.007),0)}
  for(const [u,n,a] of [[0,5,.0125],[.30,4,.0100],[.70,4,.0100],[.5,4,.0090]])crush(u,.925,n,.019,.13,.0150,a,.007);
 }else{
  const e={long:.515,rolled:.665,tee:2}[kind],k0=kind==='tee'?1.7:kind==='rolled'?1.28:1;
  for(const s of [.25,.75])for(let k=0;k<4;k++)crease(s-.03,(.115+.022*k)*k0,s+rnd(-.20,-.10),(.16+.05*k)*k0,.0155,.0085-.001*k,0),crease(s+.03,(.115+.022*k)*k0,s+rnd(.10,.20),(.16+.05*k)*k0,.0155,.0080-.001*k,0);
  if(e<1){crush(.5,e,7,.024*k0,.24,.0145,.0135,.005);for(const d of [-1,1])for(let k=0;k<4;k++)crease(.5+d*.17,e+(k-1.5)*.020*k0,.5+d*rnd(.36,.46),e+(k-1.5)*.052*k0+rnd(-.01,.01),.0165,.0088,0);for(const s of [.24,.76])crush(s,e,5,.026*k0,.09,.0150,.0090,.008);
   for(let k=0;k<7;k++){const u=k/7+rnd(.02,.12),v=rnd(.18,.27)*k0;crease(u,v,u+rnd(.08,.20),mix(v,e-.05,rnd(.75,1)),.0175,rnd(.0065,.0100),0)}
   if(kind==='long'){for(let k=0;k<4;k++){const u=k/4+rnd(.05,.2);crease(u,.58,u+rnd(-.18,-.08),.80,.0165,rnd(.005,.0075),0)}for(const u of [0,.25,.5,.75])crush(u,.800,4,.021,.12,.0130,.0095,.006)}}
  else for(let k=0;k<6;k++){const u=(k+rnd(.2,.8))/6;crease(u,.40,u+rnd(-.06,.06),.88,.020,rnd(.004,.007),0)}
 }
 // Slopes in red and green, shade in blue: the bottom of a fold is darker than its crest.
 const c=new OffscreenCanvas(W,H),x=c.getContext('2d',{willReadFrequently:true}),d=x.createImageData(W,H),dx=C/W,dy=L/H;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,l=h[j*W+(i+W-1)%W],r=h[j*W+(i+1)%W],t=h[max(0,j-1)*W+i],b=h[min(H-1,j+1)*W+i],sx=(l-r)/(2*dx),sy=(t-b)/(2*dy),q=1/sqrt(1+sx*sx+sy*sy),lap=(l+r-2*h[k])/(dx*dx)+(t+b-2*h[k])/(dy*dy);
  d.data[4*k]=127.5+127.5*sx*q;d.data[4*k+1]=127.5+127.5*sy*q;d.data[4*k+2]=255*clamp(.72-.0085*lap);d.data[4*k+3]=255}
 x.putImageData(d,0,0);const m=new T.CanvasTexture(c);m.flipY=false;m.wrapS=T.RepeatWrapping;m.anisotropy=8;return m;
})()}
/* The threads, as slopes. Far away they melt into a smooth surface. */
function threads(){return weaves.slope||=(()=>{const n=128,c=new OffscreenCanvas(n,n),x=c.getContext('2d',{willReadFrequently:true}),d=x.createImageData(n,n);let seed=77;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const k=4*(i*n+j),a=PI/4*j,b=PI/4*i,over=sin(a/2)*sin(b/2)>0;d.data[k]=127.5+(over?70:26)*cos(a)+24*(rnd()-.5);d.data[k+1]=127.5+(over?26:70)*cos(b)+24*(rnd()-.5);d.data[k+2]=255;d.data[k+3]=255}
 x.putImageData(d,0,0);const m=new T.CanvasTexture(c);m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m})()}
function clothOf(color,{print='',across=7,down=6,rough=.90,folds='',deep=1.8}={}){
 const m=new T.MeshStandardMaterial({color:print?0xffffff:color,roughness:rough,side:T.DoubleSide});if(print){m.map=printed(print,color);m.map.repeat.set(across,down)}
 if(!folds){m.bumpMap=weave();m.bumpScale=.6;return m}
 m.normalMap=creases(folds);m.normalScale.set(deep,deep);
 m.onBeforeCompile=q=>{q.uniforms.threadMap={value:threads()};q.fragmentShader='uniform sampler2D threadMap;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>',
  'vec3 fold=texture2D(normalMap,vNormalMapUv).xyz;vec3 mapN;mapN.xy=(fold.xy*2.-1.)*normalScale+(texture2D(threadMap,vNormalMapUv*vec2(30.,30.)).xy*2.-1.)*.11;mapN.z=sqrt(max(.08,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);diffuseColor.rgb*=mix(.30,1.26,fold.z);')};
 return m;
}
const shadeOf=(color,k)=>new T.Color(color).multiplyScalar(k);

/* Hair as strands on the head itself: how far the scalp lies from the middle is measured on the model,
   the hair adds its own depth, and round the ears and the nape it is cut shorter and shorter. */
const HAIRLINE=[[0,1.04],[24,1.06],[41,1.01],[55,1.13],[65,1.60],[73,1.98],[81,1.88],[90,1.58],[108,1.60],[122,1.98],[140,2.32],[160,2.50],[180,2.56]].map(([d,e])=>[d*PI/180,e]);
let scalpOf;
function barber(m,color,{grey=0,style='crop'}={}){
 const anchor=m.skull.children.find(o=>o.children.some(q=>q.geometry?.type==='PlaneGeometry'&&q.material===m.tones.hair));
 const old=anchor.children.findIndex(o=>o.geometry?.type==='PlaneGeometry'&&o.material===m.tones.hair);anchor.children.slice(old).forEach(o=>anchor.remove(o));
 const rings=44,sectors=120,line=curveOf(HAIRLINE),edgeAt=a=>{const x=abs(a>PI?a-2*PI:a);return line(x)[0]+.010*sin(29*a)+.012*sin(47*a+1.3)},C=v3(0,1,-.03);
 if(!scalpOf){
  const cast=raysOf(new T.Mesh(anchor.children[0].geometry)),d=v3();scalpOf=new Float32Array((rings+1)*(sectors+1));
  for(let i=0;i<=rings;i++)for(let j=0;j<=sectors;j++){const a=2*PI*(j%sectors)/sectors,e=edgeAt(a)*i/rings;if(j===sectors){scalpOf[i*(sectors+1)+j]=scalpOf[i*(sectors+1)];continue}d.set(sin(a)*sin(e),cos(e),cos(a)*sin(e));let far=.45;for(const h of cast(C,d))if(h<.62)far=max(far===.45?0:far,h);scalpOf[i*(sectors+1)+j]=far}
  // The ear must not push the hair out: a little smoothing round the head.
  for(let n=0;n<3;n++){const was=scalpOf.slice();for(let i=1;i<=rings;i++)for(let j=0;j<=sectors;j++){const k=i*(sectors+1),q=j%sectors;scalpOf[k+j]=min(was[k+j],.25*was[k+(q+sectors-1)%sectors]+.5*was[k+q]+.25*was[k+(q+1)%sectors])}}
 }
 const longer=style==='bob'||style==='tail'||style==='long',W=2048,H=512,c=new OffscreenCanvas(W,H),x=c.getContext('2d'),b=new OffscreenCanvas(W,H),y=b.getContext('2d'),tone=new T.Color(color),byte=v=>Math.round(255*clamp(v));
 const ink=(k,a)=>{const q=tone.clone().multiplyScalar(k).convertLinearToSRGB();return `rgba(${byte(q.r)},${byte(q.g)},${byte(q.b)},${a})`};
 x.fillStyle=ink(.70,1);x.fillRect(0,0,W,H);y.fillStyle='#777';y.fillRect(0,0,W,H);
 for(let i=0;i<6400;i++){
  const a=W*random(),from=H*(random()*1.1-.12),to=from+H*(.10+.30*random()),sway=14*(random()-.5),k=random(),white=random()<grey,w=.8+1.5*random();
  const paint=(z,ink2)=>{z.strokeStyle=ink2;z.lineWidth=w;for(const o of [0,a<40?W:a>W-40?-W:null])if(o!==null){z.beginPath();z.moveTo(a+o,from);z.quadraticCurveTo(a+o+sway,(from+to)/2,a+o+sway*.6,to);z.stroke()}};
  paint(x,white?`rgba(${206+24*k|0},${204+24*k|0},${198+22*k|0},${.30+.36*random()})`:ink(.40+1.30*k*k,.28+.40*random()));paint(y,k>.5?'rgba(255,255,255,.22)':'rgba(0,0,0,.28)');
 }
 const loose=longer?new OffscreenCanvas(W,H):null;if(longer)loose.getContext('2d').drawImage(c,0,0);
 // The edge: sharp enough over the forehead, a soft fade at the temples, round the ears and down the nape.
 const mask=new OffscreenCanvas(W,H),z=mask.getContext('2d');
 for(let u=0;u<W;u+=4){const g0=abs(u/W>.5?u/W-1:u/W)*2,soft=longer?0:S(.24,.44,g0),jag=.030*(random()-.5),g=z.createLinearGradient(0,0,0,H);g.addColorStop(0,'#000');g.addColorStop(clamp(mix(.90,.52,soft)+jag),'#000');g.addColorStop(clamp(mix(.965,.80,soft)+jag),`rgba(0,0,0,${mix(.62,.46,soft)})`);g.addColorStop(1,'rgba(0,0,0,0)');z.fillStyle=g;z.fillRect(u,0,4,H)}
 z.globalCompositeOperation='destination-out';for(let i=0;i<(longer?1200:9000);i++){z.fillStyle=`rgba(0,0,0,${.10+.30*random()})`;const v=1-(longer?.10:.42)*random()**1.6;z.fillRect(W*random(),H*v,1.4,5+7*random())}
 x.globalCompositeOperation='destination-in';x.drawImage(mask,0,0);
 const map=new T.CanvasTexture(c),bump=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace;for(const q of [map,bump]){q.flipY=false;q.wrapS=T.RepeatWrapping;q.anisotropy=8}
 const material=new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:2.2,roughness:.60,side:T.DoubleSide,transparent:true,alphaTest:.03});
 const cap=garment(rings,sectors,material,anchor),part=style==='side'||style==='bob'?.40:style==='long'?-.36:-.25,full=style==='side'?1.25:style==='bob'?1.35:style==='long'?1.22:style==='tail'?.62:1;cap.mesh.renderOrder=-1;
 cap.set((t,a,o,i,j)=>{
  const front=cos(a),s=sin(a),e=edgeAt(a)*t,base=scalpOf[i*(sectors+1)+j],near=1-S(.30,.98,t),flank=abs(s)*S(.35,.75,t);
  const quiff=exp(-(((front*sin(e)-.70)/.34)**2+((s*sin(e)+part*.5)/.62)**2)),groove=style==='side'||style==='bob'||style==='long'?exp(-(((s*sin(e)-part)/.05)**2))*max(0,front+.25)*near:0;
  const wave=(.0045*sin(31*a+e*6)+.0055*sin(17*a+3*e)+.007*sin(7*a+2.4*e))*near;
  const fringe=style==='bob'||style==='long',lift=fringe?S(1.02,.80,t):S(1.0,.60,t),h=.005+full*(.050*near*(1-.45*flank)+.058*quiff*lift*(style==='crop'?.55:style==='tail'?.35:1))+wave-.032*groove,r=base+h;
  o.set(C.x+s*sin(e)*r,C.y+cos(e)*r,C.z+front*sin(e)*r);
 });
 if(longer){
  const falls=new T.CanvasTexture(loose);falls.colorSpace=T.SRGBColorSpace;falls.flipY=false;falls.wrapS=T.RepeatWrapping;falls.anisotropy=8;const q=new T.MeshStandardMaterial({map:falls,bumpMap:bump,bumpScale:2.2,roughness:.55,side:T.DoubleSide});
  if(style==='tail'){
   const way=new T.CatmullRomCurve3([v3(0,1.10,-.50),v3(0,1.12,-.66),v3(0,.98,-.76),v3(0,.70,-.75),v3(0,.42,-.69),v3(0,.24,-.66)]),d=v3(),w=v3();
   garment(40,20,q,anchor).set((u,a,o)=>{way.getPoint(u,o);way.getTangent(u,d);w.set(0,-d.z,d.y);const r=(.050+.060*S(.04,.35,u))*(1-.80*S(.55,1,u))*(1+.05*sin(5*a+6*u));o.x+=r*1.25*sin(a);o.addScaledVector(w,r*cos(a))});
   const tie=put(new T.TorusGeometry(.066,.020,12,28),clay(0x2b2f36,{roughness:.7}),0,1.118,-.62,anchor);tie.rotation.x=.12;
  }else{
   // Down past the ears to the chin: it hangs from the widest place above it.
   const A0=1.20,rows=40,cols=72,cast=raysOf(new T.Mesh(anchor.children[0].geometry)),d=v3(),from=v3(),R=[];
   for(let j=0;j<=cols;j++){const a=A0+(2*PI-2*A0)*j/cols;let wide=0;R[j]=[];for(let i=0;i<=rows;i++){const h=mix(1.20,.27,i/rows);d.set(sin(a),0,cos(a));from.set(0,h,-.03);let far=0;for(const k of cast(from,d))if(k<.60)far=max(far,k);const edge=S(0,.12,min(j,cols-j)/cols);wide=max(wide*.996,far+mix(.010,.060,edge)*S(-.06,.30,i/rows));R[j][i]=wide}}
   // The ears must not show through.
   for(let n=0;n<14;n++)for(let i=0;i<=rows;i++){const was=R.map(q=>q[i]);for(let j=1;j<cols;j++)R[j][i]=.25*was[j-1]+.5*was[j]+.25*was[j+1]}
   garment(rows,cols,q,anchor).set((v,_,o,i,j)=>{const a=A0+(2*PI-2*A0)*j/cols,back=S(.2,1,-cos(a)),low=style==='long'?mix(.24,-.34,S(.30,.86,-cos(a))):.30-.05*back,h=mix(1.20,low+.012*sin(23*a),v),k=clamp((1.20-h)/.93)*rows,k0=min(rows-1,floor(k)),r=mix(R[j][k0],R[j][k0+1],k-k0)*(1-(style==='long'?.05:.11)*S(.72,1,v))*(1+.012*sin(27*a+3*v)+.010*sin(11*a-4*v))*(style==='long'?1-.16*abs(sin(a))*S(.45,.80,v):1);o.set(sin(a)*r,h,-.03+cos(a)*r-(style==='long'?.05*S(.55,1,v)*back:0))},false);
  }
 }
 return cap;
}

/* Arms and hands have the tone of the face, whose own paint is darker and redder than the bare colour. */
const fleshOf=skin=>new T.Color(skin).multiply(new T.Color(.86,.75,.68));
/* say: shirt, trousers, skin, hair; cut 'shirt' (rolled sleeves), 'long', 'tee', 'coat'; print; belly; wide. */
function dress(m,{shirt,trousers,skin,hair,cut='shirt',print='',belly=0,wide=1,collar=null,under=0xdfe9ee,figure='man'}={}){
 const lady=figure==='woman',slim=lady?.87:1;
 const long=cut==='long'||cut==='coat',tee=cut==='tee',coat=cut==='coat';
 // Off with the old shells. Kept: face, neck, collar, hands, shoes and the watch.
  const off=(g,keep=()=>false)=>g.children.filter(o=>o.isMesh&&!keep(o)).forEach(o=>g.remove(o));
 off(m.torso);off(m.pelvis);for(const l of m.limbs){off(l.arm);off(l.leg);off(l.shin);off(l.forearm)}
 const cloth=clothOf(shirt,{print,across:cut==='coat'?1:8,down:7,folds:coat?'coat':'body'}),sleeveCloth=clothOf(shirt,{print,across:4,down:5,folds:tee?'tee':long?'long':'rolled'}),trim=clothOf(shadeOf(collar??shirt,.94)),pants=clothOf(trousers,{rough:.86,folds:'leg'}),seatCloth=clothOf(trousers,{rough:.86}),bare=HAND.alive(new T.MeshStandardMaterial({color:fleshOf(skin),roughness:.60,side:T.DoubleSide}),tee?430:245);bare.emissive.copy(bare.color).multiply(new T.Color(.07,.03,.02));
 const parent=m.group,shirtOf=garment(66,60,cloth,parent),seat=garment(16,40,seatCloth,parent);
 const legs=m.limbs.map(()=>garment(60,28,pants,parent)),sleeves=m.limbs.map(()=>garment(tee?26:54,36,sleeveCloth,parent)),skins=m.limbs.map(()=>garment(34,32,bare,parent));
 if(long)skins.forEach(q=>{q.mesh.visible=false});
 // Shirt: height, half width, depth in front, depth behind.
 const hem=coat?-.60:-.135,B=belly;
 const skirt=coat?[[-.240,.354,.255,.240],[-.400,.368,.267,.252],[-.560,.381,.277,.262]]:[];
 const rows=lady?[[.914,.090,.088,.142],[.894,.122,.104,.150],[.868,.180,.126,.158],[.843,.236,.144,.164],[.815,.280,.165,.170],[.775,.306,.186,.178],[.715,.311,.214,.183],[.630,.305,.239,.183],[.545,.293,.232,.178],[.445,.274,.206,.172],[.345,.265,.196,.170],[.245,.271,.199,.177],[.145,.292,.209,.193],[.045,.315,.221,.213],[-.045,.331,.231,.227],[-.100,.337,.236,.232],...skirt,[hem,coat?.383:.339,coat?.279:.239,coat?.264:.235]]
  :[[.914,.100,.092,.150],[.894,.136,.109,.159],[.868,.203,.134,.168],[.843,.264,.156,.174],[.815,.314,.183,.182],[.775,.344,.201,.192],[.715,.350,.216,.199],[.630,.345,.228,.202],[.545,.336,.232,.200],[.445,.322+.10*B,.228+.30*B,.194],[.345,.312+.22*B,.222+.62*B,.189],[.245,.310+.26*B,.221+.72*B,.191],[.145,.317+.22*B,.226+.62*B,.201],[.045,.328+.14*B,.233+.42*B,.213],[-.045,.337+.08*B,.240+.26*B,.223],[-.100,.341,.244+.16*B,.228],...skirt,[hem,coat?.383:.343,coat?.279:.247+.12*B,coat?.264:.231]];
 const rowAt=y=>{for(let i=0;i<=66;i++)if(shape(i/66)[0]<=y)return i;return 66};
 const shape=curveOf(rows.map(([y,w,f,b],i)=>[i/(rows.length-1),y,w*(y>.8?1:wide),f,b]));
 const seatShape=curveOf([[0,.10,.300,.196,.196],[.3,.02,.318,.206,.214],[.6,-.07,.312,.200,.214],[.80,-.165,.272,.176,.188],[.93,-.238,.190,.118,.132],[1,-.262,.010,.008,.008]]);
 const legShape=curveOf([[-.06,.146,.166,.170],[0,.160,.176,.184],[.10,.163,.178,.186],[.26,.152,.162,.168],[.42,.133,.140,.146],[.50,.124,.134,.134],[.57,.118,.128,.132],[.68,.115,.122,.140],[.82,.102,.109,.118],[.94,.094,.105,.107],[1.004,.095,.118,.109]]);
 const sleeveShape=tee?curveOf([[-.086,.004],[-.074,.048],[-.050,.079],[-.012,.101],[.050,.111],[.150,.115],[.270,.117],[.290,.119],[.294,.110],[.286,.094]])
  :long?curveOf([[-.086,.004],[-.074,.048],[-.050,.079],[-.012,.101],[.050,.110],[.160,.108],[.300,.100],[.440,.092],[.520,.089],[.620,.081],[.740,.070],[.815,.061],[.818,.066],[.868,.063],[.871,.056],[.858,.046]])
  :curveOf([[-.086,.004],[-.074,.048],[-.050,.079],[-.012,.101],[.050,.110],[.160,.108],[.300,.101],[.440,.092],[.520,.089],[.578,.086],[.582,.092],[.618,.095],[.650,.092],[.654,.085],[.640,.072]]);
 const from=-.086,to=tee?.286:long?.858:.640,peak=tee?.294:long?.871:.654;
 // The bare arm: round at the elbow, wide and flat at the wrist, where it turns with the hand.
 const skinShape=curveOf([[.20,.080,.080],[.34,.076,.076],[.47,.066,.066],[.55,.073,.071],[.62,.070,.064],[.70,.0595,.0500],[.78,.0480,.0350],[.812,.0438,.0296],[.836,.0412,.0257],[.860,.0385,.0225],[.885,.0330,.0170]]);
 // Buttons, a placket and a pocket lie on the shirt and move with it.
 const printedTrim=(a,b)=>print&&!coat?clothOf(shadeOf(shirt,.97),{print,across:a,down:b}):trim,strip=garment(50,4,printedTrim(8*2.4/60,6.2),parent),buttonOf=clay(coat?0xf2f3f0:new T.Color(shirt).getHSL({}).l>.6?0xb9b4a6:0xe9e5d8,{roughness:.35}),buttons=Array.from({length:coat?6:7},()=>put(new T.CylinderGeometry(.0088,.0088,.005,16),buttonOf,0,0,0,parent)),pocketCloth=tee?null:clothOf(shirt),pocket=tee?null:garment(12,8,pocketCloth,parent),flap=tee?null:garment(2,8,printedTrim(8*4.2/60,.14),parent),rib=tee?garment(6,48,trim,parent):null,neck=garment(18,12,new T.MeshStandardMaterial({color:skin,vertexColors:true,roughness:.66,side:T.DoubleSide}),parent),fold=tee?null:garment(18,56,coat?clothOf(under):printedTrim(3,1),parent),watch=long?null:(()=>{const g=new T.Group(),k=clay(0x1c1a1a,{roughness:.55}),W=.0492,H=.0352; // an oval strap, and the watch on the back of the wrist
  put(new T.LatheGeometry([[.93,-.0145],[1.06,-.0135],[1.06,.0135],[.93,.0145]].map(q=>new T.Vector2(...q)),40),k,0,0,0,g).scale.set(W,1,H);const steel=new T.MeshStandardMaterial({color:0xb9bec2,roughness:.25,metalness:.8}),d=put(new T.CylinderGeometry(.0290,.0300,.0135,36),steel,0,0,H+.0040,g);d.rotation.x=PI/2;put(new T.CircleGeometry(.0245,36),clay(0xf2efe6,{roughness:.3}),0,0,H+.0110,g);for(const [x,y,l,r] of [[0,.0065,.0145,0],[.0052,-.0022,.0110,1.95]]){const h=put(rbox(.0016,l,.0006,.0002),clay(0x1c1a1a),x,y,H+.0114,g);h.rotation.z=r}put(rbox(.0045,.0060,.0055,.0012),steel,.0310,0,H+.0040,g);
  g.scale.setScalar(slim);parent.add(g);return g})(),big=coat?[-1,1].map(()=>garment(12,10,new T.MeshStandardMaterial({color:shirt,roughness:.88,side:T.DoubleSide}),parent)):[],inner=coat?garment(18,14,clothOf(under),parent):null,lapels=coat?[-1,1].map(()=>garment(20,8,trim,parent)):[];
 if(tee){strip.mesh.removeFromParent();buttons.forEach(b=>b.removeFromParent())}
 const p=v3(),q=v3(),t=v3(),f=v3(),s=v3(),n=v3(),up=v3(0,1,0),seed=.7,body=o=>o.applyQuaternion(m.torso.quaternion).add(m.torso.position);
 const limb=(tube,c,front,D0,D1,shapeAt,folds,rowsOf)=>tube.set((u,a,o,i)=>{
  const d=rowsOf?rowsOf(u):mix(D0,D1,u);c.at(d,p,t);if(front.isVector3)f.copy(front);else front(d,t,f);f.addScaledVector(t,-f.dot(t));if(f.lengthSq()<1e-6)f.set(0,0,1);f.normalize();s.crossVectors(f,t);
  const r=shapeAt(d,a),k=folds(d,a);o.copy(p).addScaledVector(s,sin(a)*(r[0]+k)).addScaledVector(f,cos(a)*((cos(a)>0?r[1]:r[2])+k));
 });
 {const g=neck.mesh.geometry,q=new Float32Array(g.attributes.position.count*3);for(let i=0;i<q.length/3;i++){const u=floor(i/13)/18,k=.86;q[3*i]=k;q[3*i+1]=k*.92;q[3*i+2]=k*.88}g.setAttribute('color',new T.BufferAttribute(q,3));neck.mesh.material.emissive.set(skin).multiply(new T.Color(.055,.018,.012))}
 const throat=curveOf([[0,.914,.058,.046],[.12,.901,.074,.054],[.28,.880,.097,.066],[.44,.860,.121,.074],[.60,.840,.144,.084],[.78,.818,.164,.090],[1,.785,.180,.094]]);
 if(tee)neck.mesh.removeFromParent();
 // The surface of the chest under the open collar. The skin of the neck runs out into it, see visage() in face.js.
 const bare2=[[.785,.180],[.818,.164],[.840,.144],[.860,.121],[.880,.097],[.901,.074],[.914,.058]];m.chest=tee?null:(x,y)=>{let i=0;while(i<bare2.length-2&&y>bare2[i+1][0])i++;const [a,b]=[bare2[i],bare2[i+1]];return min(mix(a[1],b[1],clamp((y-a[0])/(b[0]-a[0]))),y<.86?shape(rowAt(y)/66)[2]-.011:1)-1.25*x*x};
 /* joints: torso and pelvis are groups; limbs: {hip,knee,ankle,kneePole,shoulder,elbow,wrist,elbowPole} */
 return function fit(joints,{seated=0,bow=0}={}){
  const thighs=joints.map(j=>({a:j.hip,d:j.knee.clone().sub(j.hip).normalize(),l:j.hip.distanceTo(j.knee),f:v3()}));thighs.forEach((h,i)=>{h.f.copy(joints[i].kneePole).addScaledVector(h.d,-joints[i].kneePole.dot(h.d)).normalize()});
  // The seat of the trousers.
  seat.set((u,a,o)=>{const [y,w,df,db]=seatShape(u),z=cos(a);o.set(w*sin(a),y,(z>0?df:db)*z).applyQuaternion(m.pelvis.quaternion).add(m.pelvis.position)});
  joints.forEach((j,i)=>{
   // The forearm turns with the hand: at the wrist its broad side runs from the thumb to the little finger.
   const thumb=v3(0,0,1).applyQuaternion(j.hand),pole=v3(),across=v3(),e=bent(j.shoulder,j.elbow,j.wrist,.135),plane=e.u.clone().cross(e.w),bend=plane.length()>.05&&plane.normalize(),
    // The outer side of the arm, all the way round the elbow, also when the hand comes close to the shoulder.
    outer=(d,t,o)=>{if(bend)o.crossVectors(t,bend);else o.copy(j.elbowPole).addScaledVector(t,-j.elbowPole.dot(t)).normalize()},along=t=>{outer(0,t,pole);across.crossVectors(t,pole)};along(e.w);let twist=Math.atan2(thumb.dot(across),thumb.dot(pole));twist-=PI*Math.round(twist/PI);
   const turned=(d,t,o)=>{along(t);const k=twist*S(.50,.80,d);o.copy(pole).multiplyScalar(cos(k)).addScaledVector(across,sin(k))};
   const side=m.limbs[i].s,c=bent(j.hip,j.knee,j.ankle,.20),L=c.l1+c.l2,b=clamp(c.angle/1.5),z=.4+i*1.9+seed;
   limb(legs[i],c,j.kneePole,-.06*L,1.004*L,d=>{const r=legShape(d/L).map(q=>q*(lady?.93:1)),k=exp(-(((d-c.l1)/.13)**2));return [r[0]+.004*b*k,r[1]+.050*b*k,r[2]-.012*b*k]},(d,a)=>{
    const k=d-c.l1,behind=max(0,-cos(a)),u=d/L,ahead=max(0,cos(a));
    return .0034*sin(3*a+9*u+z)+.0030*sin(5*a-15*u+2*z)
     +(.006+.013*b)*exp(-((k/.105)**2))*sin(k*(58-14*b)+1.2*sin(2*a)+z)*behind
     +.0050*b*exp(-(((k+.05)/.20)**2))*sin(k*34+2*a+z)*(1-ahead)
     +.0080*exp(-(((u-.940)/.050)**2))*sin(d*66+1.7*sin(a+z)+z)
     +.0045*exp(-((min(abs(a),2*PI-abs(a))/.10)**2))*S(.10,.24,u)*(1-.8*b*exp(-((k/.16)**2)))
     +.0040*exp(-(((u-.06)/.07)**2))*sin(d*48+3*a+z);
   });
   const g=clamp(e.angle/1.6),zz=z*1.7;
   const spread=u=>{const k=.86;return u<k?mix(from,peak-.012,u/k):u<.95?mix(peak-.012,peak,(u-k)/(.95-k)):mix(peak,to,(u-.95)/.05)};
   limb(sleeves[i],e,outer,0,0,(d,a)=>{const oval=long?S(.64,.80,d):0,r=sleeveShape(d)[0]*slim*(d>.05?mix(1,wide,.5):1)*mix(1,.93,S(.02,.16,d)*(1-S(long?.70:.56,long?.80:.60,d)))*(oval?mix(1,1/Math.hypot(cos(a+twist)/.94,sin(a+twist)/.68),oval):1),k=exp(-(((d-e.l1)/.10)**2));return [r,r+.022*g*k,r-.006*g*k]},(d,a)=>{
    const k=d-e.l1,inside=max(0,-cos(a)),fade=S(-.02,.06,d);
    return fade*(.0024*sin(3*a+21*d+zz)+.0022*sin(4*a-31*d+zz)+(.0036+.0105*g)*exp(-((k/.10)**2))*sin(k*64+1.3*sin(2*a)+zz)*(tee?0:.25+.75*inside)
     +.0044*exp(-(((d-.13)/.10)**2))*sin(d*50+2.4*a+zz)*(.4+.6*max(0,-side*sin(a)))+(long?.0052*exp(-(((d-.77)/.07)**2))*sin(d*74+1.6*sin(a)+zz):0));
   },spread);
   if(!long)limb(skins[i],e,turned,tee?.20:.50,.872,d=>{const q=lady?mix(slim,.93,S(.60,.80,d)):1,[w,h]=skinShape(d),k=exp(-(((d-e.l1)/.06)**2));return [h*q,w*q+.010*g*k,w*q]},()=>0);
  });
  if(watch){const j=joints[1],e=bent(j.shoulder,j.elbow,j.wrist,.135);e.at(e.l1+.775*e.l2,watch.position,t);s.set(0,0,1).applyQuaternion(j.hand);s.addScaledVector(t,-s.dot(t)).normalize();f.crossVectors(s,t);if(v3(1,0,0).applyQuaternion(j.hand).multiplyScalar(m.limbs[1].s).dot(f)<0){f.negate();s.negate()}watch.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(s,t,f))}
  // The shirt. Below the ribs it goes with the hips; where a thigh comes forward, the cloth lies on it.
  const drop=coat?mix(1,.12,seated):1;
  shirtOf.set((u,a,o,i,j)=>{
   let [y,w,df,db]=shape(u);const edge=j===shirtOf.sectors;if(edge)a=0;if(coat&&y<-.10)y=mix(-.10,y,drop);
   let co=cos(a),si=sin(a);const square=.90,gap=tee?0:coat?.074*clamp((y-.690)/.225):.060*clamp((y-.812)/.100);if(gap>0&&co>0&&w*abs(si)**square<gap){const e=(edge||si<0||(j>shirtOf.sectors/2)?-1:1);si=e*min(1,gap/w)**(1/square);co=sqrt(1-si*si)}
   if(!tee&&y>.835&&co>0)y-=.018*sqrt(co)*S(.862,.914,y);
   const x=Math.sign(si)*abs(si)**square*w,z=Math.sign(co)*abs(co)**square*(co>0?df:db),low=1-S(-.10,.42,y),end=S(-.02,hem,y);
   const under=exp(-(((y-.64)/.075)**2+((abs(si)-.94)/.10)**2)),bending=clamp(bow*1.6+seated*.55);
   const fold=low*.0062*sin(6*a+1.6*sin(2*a+seed)+3*y+seed)+low*.0040*sin(11*a-5*y+1.1*sin(3*a))+S(.70,.30,y)*.0026*sin(4*a+16*y+seed)
    +.0060*under*sin(46*y+5*a)+.010*bending*exp(-(((y-.20)/.13)**2))*sin(52*y+1.8*cos(a)+seed)*max(0,co)+.0030*exp(-(((y-.20)/.16)**2))*sin(38*y+2.2*sin(2*a)+seed)
    +(coat?end*.012*sin(7*a+.8):0);
   const l=Math.hypot(x,z)||1;q.set(x+fold*x/l,y-(coat?0:(.030*co*co-.012)*S(-.03,hem,y)),z+fold*z/l);
   const k=1-S(.03,.44,q.y);p.copy(q).applyQuaternion(m.torso.quaternion);n.copy(q).applyQuaternion(m.pelvis.quaternion);p.lerp(n,k).add(m.torso.position);
   if(q.y<.20)for(const h of thighs){
    t.copy(p).sub(h.a);const d=t.dot(h.d);if(d<-.14||d>h.l+.1)continue;t.addScaledVector(h.d,-d);
    const len=t.length()||1e-4,r=mix(.186,.150,clamp(d/h.l))*(lady?.93:1)+.013+.016*S(.2,.8,clamp(1+h.d.y)),lift=clamp(1+h.d.y);if(len>=r||co<-.15&&lift>.25)continue;
    const w=S(.10,.42,lift);f.copy(t).multiplyScalar((1-w)/len).addScaledVector(h.f,w).normalize();const g=t.dot(f);
    p.addScaledVector(f,(sqrt(max(0,g*g-len*len+r*r))-g)*S(-.14,0,d)*S(.20,.10,q.y));
   }
   o.copy(p);
  },false);
  if(!tee){
   const last=shirtOf.rings,on=(row,c,lift)=>{const cl=floor(c);return shirtOf.at(row,cl,v3(),lift).lerp(shirtOf.at(row,cl+1,v3(),lift),c-cl)};
   // A piece that lies on the shirt between two rows; its left and right edge may slant.
   const patch=(g,r0,r1,left,right,lift)=>g.set((u,a,o,i,j)=>{const r=mix(r0,r1,u),lo=floor(r),hi=min(last,lo+1),c=mix(left(u),right(u),j/g.sectors),edge=i===0||i===g.rings||j===0||j===g.sectors?.001:lift;o.copy(on(lo,c,edge)).lerp(on(hi,c,edge),r-lo)},false);
   const flat=v=>()=>v,first=rowAt(coat?.675:.822);
   patch(strip,first,last,flat(-1.2),flat(1.2),.0054);
   buttons.forEach((b,i)=>{const r=Math.round(mix(first+2,last-(coat?15:5),i/(buttons.length-1)));shirtOf.at(r,0,b.position,.0078);n.fromArray(shirtOf.mesh.geometry.attributes.normal.array,3*r*(shirtOf.sectors+1)).normalize();b.quaternion.setFromUnitVectors(up,n)});
   const y0=rowAt(.64),y1=rowAt(.50);if(print&&!pocketCloth.map){pocketCloth.color.set(0xffffff);const k=pocketCloth.map=cloth.map.clone();k.repeat.set(8*4/60,7*(y1-y0)/66);k.offset.set(8*2.7/60,7*y0/66);k.needsUpdate=pocketCloth.needsUpdate=true}patch(pocket,y0,y1,flat(2.7),flat(6.7),.0050);patch(flap,y0-.1,y0+1.3,flat(2.6),flat(6.8),.0074);
   if(coat){
    const a0=rowAt(.895),a1=rowAt(.69),b0=rowAt(-.20),b1=rowAt(-.40);
    lapels.forEach((g,i)=>{const k=i?1:-1,inn=u=>k*mix(3.0,-.4,u),out2=u=>k*(u<.46?mix(5.2,6.2,u/.46):mix(5.4,.6,(u-.46)/.54));patch(g,a0,a1+1,i?inn:out2,i?out2:inn,.0100)});
    big.forEach((g,i)=>patch(g,b0,b1,flat(i?3.6:-8.8),flat(i?8.8:-3.6),.0062));
   }
  }else rib.set((u,a,o)=>{const e=(u-.5)*2,k=sqrt(max(0,1-e*e)),c=cos(a);o.copy(body(q.set(sin(a)*(.103+.010*k),.908+.015*e-.022*max(0,c),(c>0?.112:.153)*c*(1+.08*k))))});
  if(tee)return;
  // The open neck, and a collar that stands up behind and falls to two points in front.
  neck.set((u,a,o)=>{const k=a/PI-1,[y,z,w]=throat(u);o.copy(body(q.set(k*w,y,min(z,y<.86?shape(rowAt(y)/66)[2]-.011:1)-mix(9,1.25,S(0,.45,u))*(k*w)**2)))},false);
  if(coat)inner.set((u,a,o)=>{const k=a/PI-1,x=k*mix(.095,.060,u),top=.846+.55*abs(x),y=mix(top,.655,u),r=shape(rowAt(y)/66);o.copy(body(q.set(x,y,(r[2]+mix(-.006,.0085,S(.690,.740,y)))*sqrt(max(0,1-(x/r[1])**2))-.004)))},false);
  fold.set((u,a,o)=>{
   const y=.30+a/(2*PI)*(2*PI-.60),c=cos(y),x=sin(y),g=S(-.1,.95,c),flat=1-abs(c),v=clamp((u-.3)/.7)*(coat?.46:1),R=lady?.92:1;
   q.set(.101*x*R,.902-.040*g,(c>0?.090:.149)*c);n.set(.105*x*R,.952-.046*g,(c>0?.102:.157)*c);
   q.lerpVectors(n,q,S(0,.14,min(a,2*PI-a)/(2*PI))); // at its two ends the collar closes
   if(u<.3)q.lerp(n,u/.3);else{q.set(x*mix(.158,.296,g*g)*R,mix(.890,.796,g)+.012*flat,(c>0?mix(.166,.205,g):.186)*c);q.lerpVectors(n,q,v);const b=.012*sin(PI*v)+.004*v;q.x+=b*x;q.y+=.6*b;q.z+=b*c}
   o.copy(body(q));
  },false);
 };
}
/* Shoes: an upper drawn over a last, a sole in two layers, laces and seams. The foot's own zero is the ankle, .129
   above the floor. Measures of a size 41 in metres: along the foot, half width, height above the floor. */
const LAST=[[-.0680,.0110,.0640],[-.0620,.0235,.0830],[-.0450,.0315,.0980],[-.0150,.0345,.0990],[.0200,.0355,.0985],[.0450,.0372,.0920],[.0750,.0408,.0765],[.1050,.0455,.0640],[.1350,.0478,.0560],[.1650,.0440,.0515],[.1870,.0345,.0445],[.2010,.0190,.0350],[.2070,.0050,.0270]];
function shoes(m,color,soles){
 const U=1/.655,at=curveOf(LAST),leather=new T.MeshStandardMaterial({color,roughness:.62,bumpMap:weave(),bumpScale:.35,side:T.DoubleSide}),seam=clay(new T.Color(color).multiplyScalar(new T.Color(color).getHSL({}).l>.5?.72:.55),{roughness:.7}),rubber=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78}),lace=clay(new T.Color(color).getHSL({}).l>.5?0xf6f5f1:new T.Color(color).lerp(new T.Color(0xffffff),.30),{roughness:.9});
 for(const l of m.limbs){
  const foot=l.foot,s=l.s;foot.children.slice().forEach(o=>foot.remove(o));
  const mid=z=>-s*.0070*S(.06,.20,z)+s*.0015*S(.02,.12,z),spring=z=>.0110*S(.125,.210,z)+.0030*S(-.045,-.068,z),base=z=>mix(.0230,.0185,S(-.02,.09,z));
  // a runs over the foot: 0 on its outer side, PI on its inner side.
  const on=(z,a,o,lift=0)=>{const [w,h]=at(z),y0=base(z),c=cos(a),q=sin(a),high=S(.075,.030,z);return o.set((mid(z)+s*Math.sign(c)*abs(c)**mix(.86,.62,high)*(w+lift))*U,(y0+spring(z)+(h-y0+lift)*max(0,q)**mix(.86,.62,high))*U-.129,(z+lift*(z>.19?1:z<-.06?-1:0))*U)};
  const upper=garment(44,30,leather,foot);upper.set((u,a,o)=>{const z=-.0680+.2750*mix(u,.5-.5*cos(PI*u),.7);on(clamp(z,-.0680,.2070),a/2,o)},false);
  const sole=garment(7,72,rubber,foot),paint=new Float32Array(8*73*3),dark=new T.Color(soles),pale=new T.Color(soles).lerp(new T.Color(0xffffff),new T.Color(soles).getHSL({}).l>.5?.25:.10);
  sole.set((u,a,o,i)=>{const k=[0,.90,1,1,.985,1,1,.80][i],y=[0,0,.0030,.0085,.0095,.0105,1,1.02][i],z0=.0695+.1390*-cos(a),[w]=at(clamp(z0,-.0680,.2070)),z=mix(.0695,z0*1+(z0>.0695?.0040:-.0040)*abs(cos(a)),k),t=sin(a),side=t<0?-1:1,x=mid(z0)+side*(w+.0042)*min(1,abs(t)*3.2)**.5*k;o.set(x*U,((y>=1?base(z0)*y:y)+spring(z0))*U-.129,z*U)});
  for(let i=0;i<=7;i++)for(let j=0;j<=72;j++)(i<4?dark:pale).toArray(paint,3*(i*73+j));sole.mesh.geometry.setAttribute('color',new T.BufferAttribute(paint,3));
  const line=(list,r,q)=>tubeOf(list.map(([z,a,h=0])=>on(z,a,v3(),h).clone()),r*U,q,foot),arc=(z,a,b,n,h,dz=0)=>Array.from({length:n+1},(_,i)=>[z+dz*sin(PI*i/n),mix(a,b,i/n),h]);
  line(arc(.150,.14,PI-.14,14,.0004,.010),.0009,seam);line(arc(-.030,.10,.95,8,.0004,-.006),.0009,seam);line(arc(-.030,PI-.10,PI-.95,8,.0004,-.006),.0009,seam);
  for(const q of [1,-1]){const f=a=>PI/2+q*a;line([[.040,f(.50),.0008],[.060,f(.52),.0008],[.080,f(.50),.0008],[.100,f(.44),.0008],[.114,f(.26),.0008],[.118,f(0),.0008]],.0012,seam)}
  for(let i=0;i<5;i++){const z=.050+.0128*i,w=.50-.03*i;line(arc(z,PI/2-w,PI/2+w,6,.0022,.0010),.0019,lace)}
  for(const q of [-1,1])line([[.046,PI/2,.0030],[.040,PI/2+q*.25,.0062],[.046,PI/2+q*.42,.0052],[.053,PI/2+q*.25,.0034],[.047,PI/2,.0034]],.0014,lace);
 }
}
