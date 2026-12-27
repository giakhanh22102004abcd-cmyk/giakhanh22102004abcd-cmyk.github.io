/* A face of its own for every person. The mesh is the one of the site's figure (MakeHuman hm08, CC0); here
   it is bent a little for each person, painted, and given eyes with an iris, brows of single hairs, lashes,
   lids that blink and a mouth that can smile, speak or stand open. Units: those of the head mesh. */
const SKIN_NOISE={};
/* The lips of the mesh stand a little apart. They are brought together along one line: meet(a) is its height, a the distance
   from the middle. side: 1 for the upper lip, 2 for the lower one; lift: how far a point moves; inside: what lies in the mouth. */
const meet=a=>.5880+.0044*S(.010,.085,a);
let LIPS;
function lipsOf(pos,ix){
 if(LIPS)return LIPS;
 const n=pos.count,side=new Int8Array(n),lift=new Float32Array(n),inside=new Float32Array(n),A=i=>abs(pos.getX(i)),Y=i=>pos.getY(i),Z=i=>pos.getZ(i),near=i=>A(i)<.130&&Y(i)>.540&&Y(i)<.640&&Z(i)>.385,links=new Map();
 for(let i=0;i<ix.length;i+=3){const f=[ix[i],ix[i+1],ix[i+2]];if(!f.every(near))continue;for(let k=0;k<3;k++){const p=f[k],q=f[(k+1)%3],l=Math.hypot(pos.getX(p)-pos.getX(q),Y(p)-Y(q),Z(p)-Z(q));for(const [a,b] of [[p,q],[q,p]]){if(!links.has(a))links.set(a,[]);links.get(a).push([b,l])}}}
 // Every point belongs to the lip whose middle is nearer along the skin.
 const grow=y=>{const d=new Map([...links.keys()].map(v=>[v,1e9]));let first=null;for(const v of links.keys())if(A(v)<.012&&abs(Y(v)-y)<.012&&(first===null||Z(v)>Z(first)))first=v;d.set(first,0);for(let change=true;change;){change=false;for(const [v,l] of links)for(const [w,k] of l)if(d.get(v)+k<d.get(w)-1e-9){d.set(w,d.get(v)+k);change=true}}return d},up=grow(.608),low=grow(.568);
 for(const v of links.keys())side[v]=up.get(v)<=low.get(v)?1:2;
 // The edges of the slit between the lips, from the middle outward: the upper lip in front and further in, and the lower lip.
 const along=(line,a)=>{let k=0;while(k<line.length-2&&a>line[k+1][0])k++;const [p,q]=[line[k],line[k+1]];return mix(p[1],q[1],clamp((a-p[0])/(q[0]-p[0])))};
 const front=[[0,.5872],[.0238,.5861],[.0364,.5909],[.0485,.5911],[.0616,.5918],[.0762,.5954],[.0911,.5959],[.1020,.5923],[.1154,.5911],[.1178,.5900]],behind=[[0,.5872],[.0238,.5861],[.0364,.5909],[.0616,.5918],[.0688,.5934],[.0826,.5926],[.1074,.5919],[.1178,.5900]],below=[[0,.5872],[.0264,.5861],[.0459,.5882],[.0771,.5888],[.1081,.5886],[.1178,.5880]],deep=[[0,.4760],[.0238,.4708],[.0485,.4738],[.0616,.4688],[.0762,.4586],[.0911,.4425],[.1020,.4219],[.1154,.4113],[.1300,.4040]];
 // The upper lip hangs over: its front comes down to the line as well, or its shaded underside would look like a gap.
 const brim=[[0,.5985],[.0239,.6011],[.0368,.6038],[.0504,.6070],[.0641,.6000],[.0762,.5954],[.0911,.5959],[.1300,.5959]];
 for(const v of links.keys()){
  const a=A(v),y=Y(v),z=along(deep,a)-Z(v),fade=1-S(.119,.130,a);  if(a<.0245&&abs(y-.587)<.004&&z<.006){lift[v]=meet(a)-y;continue} // in the middle the mesh has one edge for both
  const upper=side[v]===1;inside[v]=upper?S(.009,.016,z):S(.017,.027,z);const edge=along(upper?z<.006?front:behind:below,a),far=upper?y-edge:edge-y;lift[v]=(meet(a)+(upper?-.0009:.0009)-edge)*(1-S(0,.030,far))*fade;
  if(upper){const b=along(brim,a),w=S(-.001,-.007,z)*(1-S(.070,.080,a));lift[v]=mix(lift[v],(meet(a)+.0016-b)*(1-S(0,.040,y-b)),w)}
 }
 return LIPS={side,lift,inside,deep:a=>along(deep,a)};
}
/* The skin of the face, seen from the front: lips, the line between them, pores, the edge of the lids, stubble and the folds
   that come with age. It is drawn point by point, much finer than the mesh. kind: woman or man; beard and age 0..1. */
function skinMaps({age=0,lady=false,beard=0,hair=0x1b1512}){
 const key=[age.toFixed(1),lady,beard.toFixed(1),beard?hair:0].join();if(SKIN_NOISE[key])return SKIN_NOISE[key];
 const N=1024,c=new OffscreenCanvas(N,N),x=c.getContext('2d',{willReadFrequently:true}),b=new OffscreenCanvas(N,N),y=b.getContext('2d',{willReadFrequently:true});x.fillStyle='#f4f1ee';x.fillRect(0,0,N,N);y.fillStyle='#808080';y.fillRect(0,0,N,N);
 // A generator of its own, so that a new face leaves the others in the scene as they are.
 let seed=11+age*97|0;const any=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<800;i++){const r=12+52*any();x.fillStyle=any()<.5?'rgba(214,150,128,.035)':'rgba(255,255,255,.05)';x.beginPath();x.arc(N*any(),N*any(),r,0,2*PI);x.fill()}
 for(let i=0;i<15000;i++){const l=any()<.62;y.fillStyle=l?'rgba(0,0,0,.075)':'rgba(255,255,255,.06)';y.beginPath();y.arc(N*any(),N*any(),l?.7+.8*any():1+1.8*any(),0,2*PI);y.fill()}
 for(let i=0;i<260;i++){x.fillStyle=`rgba(150,84,58,${.05+.08*any()})`;x.beginPath();x.arc(N*any(),N*any(),.8+1.1*any(),0,2*PI);x.fill()}
 // brush: a rectangle of the head (x left and right, y from and to) and what every point of it gets: three factors for the colour, and how much it is raised.
 const brush=(x0,y0,x1,y1,paint)=>{
  const l=(x0/1.2+.5)*N|0,t=(1-y1/1.5)*N|0,w=(x1-x0)/1.2*N|0,h=(y1-y0)/1.5*N|0,p=x.getImageData(l,t,w,h),q=y.getImageData(l,t,w,h),k=[1,1,1,0];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){k[0]=k[1]=k[2]=1;k[3]=0;paint(((l+i+.5)/N-.5)*1.2,(1-(t+j+.5)/N)*1.5,k);const o=4*(j*w+i);for(let n=0;n<3;n++){p.data[o+n]*=k[n]<=0?0:min(1.04,k[n]**.4545);q.data[o+n]=clamp(q.data[o+n]+k[3],0,255)}}
  x.putImageData(p,l,t);y.putImageData(q,l,t)};
 const tint=(k,w,r,g,b2)=>{k[0]*=1-w*(1-r);k[1]*=1-w*(1-g);k[2]*=1-w*(1-b2)};
 // Lips: a soft border, fine upright lines, a fuller tone toward the middle, and the shadow where they meet.
 const lips=lady?[.89,.54,.51]:[.90,.72,.67],grain=Float32Array.from({length:400},()=>any()-.5),fine=u=>{const f=(u*620%400+400)%400,i=f|0;return mix(grain[i],grain[(i+1)%400],f-i)};
 brush(-.150,.525,.150,.670,(X,Y,k)=>{
  const a=abs(X),m=meet(a),e=a/.126,top=m+.0025+.0475*max(0,1-e**1.75)+.005*exp(-(((a-.030)/.020)**2))-.007*exp(-((X/.012)**2)),low=m-.0015-.0480*max(0,1-e**2.2);
  const lip=S(low-.0075,low+.0060,Y)*S(top+.0050,top-.0050,Y)*(1-S(.112,.128,a)),up=Y>m;
  if(lip>0){const d=up?(Y-m)/max(.004,top-m):(m-Y)/max(.004,m-low),line=fine(X+.05*(up?1:-1)*(Y-m)*X/.12)*(1-S(.75,1,d));tint(k,lip,lips[0]*(1+.05*line-(up?.07:0)),lips[1]*(1+.10*line-(up?.10:0)),lips[2]*(1+.10*line-(up?.10:0)));k[3]+=lip*(13*line+(up?5:9)*sin(PI*clamp(d,0,1)))}
  const wide=mix(.0030,.0016,S(.05,.12,a)),gap=exp(-(((Y-m)/wide)**2))*(1-S(.117,.127,a)),soft=exp(-(((Y-m)/.0085)**2))*(1-S(.105,.128,a));tint(k,soft*.42,.62,.44,.42);tint(k,gap*.88,.20,.10,.095);k[3]-=26*gap+9*soft;
  const corner=exp(-(((a-.1235)/.0085)**2+((Y-m)/.0095)**2));tint(k,corner*.55,.62,.46,.42);k[3]-=16*corner;
  tint(k,.5*exp(-((X/.055)**2+((Y-.531)/.014)**2)),.84,.76,.74); // the shade under the lower lip
 });
 brush(-.060,.640,.060,.712,(X,Y,k)=>{const g=S(.640,.655,Y)*S(.712,.690,Y);k[3]+=g*(11*exp(-(((abs(X)-.024)/.009)**2))-12*exp(-((X/.013)**2)))});
 // The edge of the upper lid, the fold above it, and the wet rim below.
 for(const s of [-1,1])brush(s*.147-.090,.850,s*.147+.090,.965,(X,Y,k)=>{
  const u=(abs(X)-.147)/.066,v=abs(u),lid=.9145-.012*max(0,v-.55)**1.2*2.2;tint(k,S(.0080,.0015,abs(Y-lid))*S(1.12,.95,v),.26,.19,.17);tint(k,exp(-(((Y-lid-.0195+.006*u*u)/.0042)**2))*S(1.25,.7,v)*.55,.66,.54,.50);k[3]-=20*exp(-(((Y-lid-.0195+.006*u*u)/.0036)**2))*S(1.25,.7,v);
  tint(k,S(.0055,.0008,abs(Y-.876))*S(1.05,.85,v)*.8,.84,.66,.62)});
 if(beard){ // a shaven beard: short dark points
  const tone=new T.Color(hair).convertLinearToSRGB(),w=(X,Y)=>S(.735,.66,Y)*S(.36,.42,Y)*(1-exp(-((X/.13)**2+((Y-.592)/.052)**2)*1.2))*S(.305,.235,abs(X))+.9*exp(-((X/.10)**2+((Y-.655)/.020)**2));
  x.lineWidth=.9;for(let i=0;i<15000;i++){const X=.42*(2*any()-1),Y=.36+.38*any();if(any()>w(X,Y))continue;const px=(X/1.2+.5)*N,py=(1-Y/1.5)*N;x.strokeStyle=`rgba(${tone.r*255|0},${tone.g*255|0},${tone.b*255|0},${(.10+.26*any())*beard})`;x.beginPath();x.moveTo(px,py);x.lineTo(px+.8*any()-.4+X*3,py+1.1+1.3*any());x.stroke()}
 }
 // Folds: a hollow with soft banks, weaker at both ends. points: [x, y], half: how wide, deep: how deep.
 const fold=(points,half,deep,shade)=>{const line=new T.CatmullRomCurve3(points.map(([p,q])=>v3(p,q,0))).getPoints(26),X=line.map(p=>p.x),Y=line.map(p=>p.y),m=half*3.2;for(const s of [-1,1])brush(min(...X.map(p=>s*p))-m,min(...Y)-m,max(...X.map(p=>s*p))+m,max(...Y)+m,(px,py,k)=>{
  let best=9,end=0;for(let i=0;i<26;i++){const ax=s*X[i],ay=Y[i],ex=s*X[i+1]-ax,ey=Y[i+1]-ay,t=clamp(((px-ax)*ex+(py-ay)*ey)/(ex*ex+ey*ey)),d=Math.hypot(px-ax-ex*t,py-ay-ey*t);if(d<best){best=d;end=(i+t)/26}}
  const d=best/half,w=S(0,.22,end)*S(1,.70,end);if(d<3.2){k[3]+=deep*w*(-exp(-d*d)+.42*exp(-((d-1.9)**2)));tint(k,shade*w*exp(-d*d*.8),.62,.46,.40)}})};
 if(age>.05){
  for(const [h,w,k] of [[1.050,.17,.8],[1.088,.215,1],[1.128,.19,.75]])fold([[-.012,h-.004],[.06,h],[.12,h+.007],[w,h-.002]],.0050,34*age*k,.30*age);
  for(let i=0;i<3;i++)fold([[.226,.905-.012*i],[.250,.913-.022*i],[.275,.922-.034*i]],.0030,26*age,.26*age);
  fold([[.098,.722],[.128,.690],[.150,.650],[.158,.606]],.0085,46*age,.34*age);fold([[.128,.572],[.134,.548],[.132,.522]],.0070,26*age,.22*age);
  fold([[.092,.853],[.130,.838],[.175,.840],[.205,.853]],.0060,30*age,.30*age);fold([[.112,.822],[.150,.812],[.190,.822]],.0060,18*age,.18*age);
 }else fold([[.100,.722],[.124,.696],[.140,.664]],.0090,lady?9:13,.10);
 const map=new T.CanvasTexture(c),bump=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace;map.anisotropy=bump.anisotropy=8;return SKIN_NOISE[key]={map,bump};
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
function browMap(color,lady){
 const W=512,H=128,c=new OffscreenCanvas(W,H),x=c.getContext('2d'),tone=new T.Color(color),soft=tone.clone().convertLinearToSRGB(),half=u=>H*.37*(.52+.48*S(0,.22,u))*(1-.80*S(.50,1,u));
 // Under the hairs the skin is a little darker.
 for(let i=0;i<60;i++){const u=.03+.90*i/60;x.fillStyle=`rgba(${soft.r*255|0},${soft.g*255|0},${soft.b*255|0},.035)`;for(let k=3;k>0;k--){x.beginPath();x.ellipse(u*W,H*.55,W*.05,half(u)*.34*k,0,0,2*PI);x.fill()}}
 for(let i=0;i<(lady?330:460);i++){
  const u=.02+.92*random()**.92,h=half(u),k=.55+.9*random(),q=tone.clone().multiplyScalar(k).convertLinearToSRGB(),lean=mix(1.30,.16,S(0,.42,u)),l=(24+17*random())*(1-.45*S(.72,1,u)),y=H*.56+h*(random()*1.45-.55);
  x.strokeStyle=`rgba(${q.r*255|0},${q.g*255|0},${q.b*255|0},${(.42+.45*random())*(1-.35*S(.8,1,u))})`;x.lineWidth=1.2+1.4*random();x.lineCap='round';x.beginPath();x.moveTo(u*W*.98,y);x.quadraticCurveTo(u*W*.98+.5*l*cos(lean),y-.62*l*sin(lean),u*W*.98+l*cos(lean*.72),y-l*sin(lean)*.80);x.stroke();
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
  w=exp(-((x/.095)**2+((y-.592)/.042)**2))*S(.42,.47,z);Z+=.011*F.lip*w;Y+=.007*F.lip*w*clamp((y-meet(a))/.016,-1,1);
  // A wider eye.
  w=exp(-(((a-.147)/.066)**4))*S(.30,.36,z);if(y>.899&&y<.965)Y+=.0085*F.eye*w*S(.965,.925,y)*S(.899,.908,y);
  X*=1+.05*F.wide;if(y<.9)Y=.9+(Y-.9)*(1+.05*F.long);
  return [X,Y,Z];
 };
 // The inside of the lower lid lies behind the skin. A few points belong to both: those stay with the skin.
 const inner=new Set(),outer=new Set(),near=new Map(),ix=geo.index.array,V=[v3(),v3(),v3()],mouth=lipsOf(pos,ix);
 for(let i=0;i<ix.length;i+=3){
  V.forEach((p,k)=>p.fromBufferAttribute(pos,ix[i+k]));const y=(V[0].y+V[1].y+V[2].y)/3,a=abs(V[0].x);if(y<.79||y>.880||a<.07||a>.245||V[0].z<.32)continue;
  V[1].sub(V[0]);V[2].sub(V[0]);const skinSide=V[1].x*V[2].y-V[1].y*V[2].x>0;
  for(let k=0;k<3;k++){const v=ix[i+k];if(!skinSide){if(y<.873)inner.add(v);continue}outer.add(v);const h=pos.getY(v),b=abs(pos.getX(v));if(b<.095||b>.235||h<.80||h>.8715)continue;if(!near.has(v))near.set(v,new Set());near.get(v).add(ix[i+(k+1)%3]).add(ix[i+(k+2)%3])}
 }
 for(const v of outer)inner.delete(v);
 // What faces backwards behind the lids is never seen, but it could shine through: leave it out. The skin that joins the
 // lips in the middle of the mesh goes as well, or an open mouth would have a bridge.
 const joined=i=>{let k=0;for(let j=0;j<3;j++){const v=ix[i+j];if(abs(pos.getX(v))>.040||!mouth.side[v])return false;k|=mouth.side[v]}return k===3};
 {const keep=[];for(let i=0;i<ix.length;i+=3){V.forEach((p,k)=>p.fromBufferAttribute(pos,ix[i+k]));const y=(V[0].y+V[1].y+V[2].y)/3,a=(abs(V[0].x)+abs(V[1].x)+abs(V[2].x))/3,z=(V[0].z+V[1].z+V[2].z)/3;V[1].sub(V[0]);V[2].sub(V[0]);V[1].cross(V[2]).normalize();if(!joined(i)&&!(y>.79&&y<1.0&&a>.07&&a<.25&&z>.28&&V[1].z<-.12))keep.push(ix[i],ix[i+1],ix[i+2])}geo.setIndex(keep)}
 const stubble=lady?0:beard;
 for(let i=0;i<n;i++){
  const x=pos.getX(i),y=pos.getY(i)+mouth.lift[i],z=pos.getZ(i),a=abs(x),q=bend(x,y,z);if(inner.has(i)&&y<.8745)q[2]-=.024;rest.set(q,3*i);uv[2*i]=x/1.2+.5;uv[2*i+1]=y/1.5*mix(1,mix(.22,1,S(-.06,.12,z)),S(.40,.50,y)); // the lines of the forehead belong to the front alone

  let r=1,g=1,b=1;const by=(k,p,q2,s2)=>{r*=1-k*(1-p);g*=1-k*(1-q2);b*=1-k*(1-s2)},front=S(.02,.20,z);
  by(front*exp(-(((a-.205)/.085)**2+((y-.755)/.085)**2)),1.03,lady?.86:.92,lady?.84:.90);            // cheeks
  by(exp(-((x/.075)**2+((y-.725)/.055)**2))*S(.44,.52,z),1.02,.90,.87);                               // tip of the nose
  by(exp(-(((a-.150)/.095)**2+((y-.925)/.042)**2))*front,.86,.78,.76);                                // hollow above the eye
  by(exp(-(((a-.140)/.072)**2+((y-.852)/.020)**2))*front,mix(.93,.80,age),mix(.89,.72,age),mix(.90,.72,age)); // under it
  if(a>.345)by(S(.345,.40,a)*S(.66,.70,y)*S(1.0,.95,y),1.0,.86,.82);                                  // ears
  if(stubble){const w=S(.735,.66,y)*S(.36,.42,y)*S(-.08,.10,z)*(1-exp(-((x/.12)**2+((y-.592)/.050)**2)*1.2))+.8*exp(-((x/.10)**2+((y-.655)/.022)**2))*S(.4,.46,z);by(stubble*min(1,w)*.75,.84,.84,.88)}
  by(mouth.inside[i],.34,.17,.16);                                                                    // in the mouth
  by(S(.46,.30,y)*.85,.87,.80,.77);                                                                    // the neck lies in the shade of the chin
  paint[3*i]=r;paint[3*i+1]=g;paint[3*i+2]=b;
 }
 // A crease of the mesh under the outer corner of the eye would look like a tear: smooth it away.
 for(let n2=0;n2<14;n2++){const next=[];for(const [v,set2] of near){const p=[0,0,0];for(const w of set2)for(let c=0;c<3;c++)p[c]+=rest[3*w+c]/set2.size;next.push([v,p])}for(const [v,p] of next)for(let c=0;c<3;c++)rest[3*v+c]=p[c]}
 geo.setAttribute('color',new T.BufferAttribute(paint,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 const {map,bump}=skinMaps({age,lady,beard:stubble,hair}),tone=new T.Color(skin),flesh=mesh.material=new T.MeshStandardMaterial({color:tone,vertexColors:true,map,bumpMap:bump,bumpScale:1.1,roughness:.62,side:T.DoubleSide});
 flesh.emissive.copy(tone).multiply(new T.Color(.055,.018,.012));                                       // light that passes through skin
 // Eyes.
 const ball=new T.SphereGeometry(1,28,20),bp=ball.attributes.position,bu=ball.attributes.uv;for(let i=0;i<bp.count;i++)bp.getZ(i)>-.2?bu.setXY(i,.5+bp.getX(i)/2,.5+bp.getY(i)/2):bu.setXY(i,.02,.5);
 const wet=new T.MeshStandardMaterial({map:eyeMap(),roughness:.16,metalness:0}),eyes=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.147*(1+.05*F.wide),.9065,.3185);o.scale.set(.069,.064,.0805);anchor.add(o);const e=new T.Mesh(ball,wet);o.add(e);return e});
 // Lashes and brows lie on the mesh.
 const down=v3(0,0,-1),from=v3();let cast;
 const skinZ=(x,y)=>{cast??=raysOf(new T.Mesh(geo));const hits=cast(from.set(x,y,1),down);return 1-(hits.length?min(...hits):.6)};
 pos.array.set(rest);pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
 const thick=brow??(lady?.74:1),strands=new T.MeshStandardMaterial({map:browMap(hair,lady),transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide}),line=[[.046,lady?.962:.960],[.095,lady?.980:.974],[.150,lady?.992:.983],[.205,lady?.984:.976],[.252,lady?.958:.954]];
 const curve=new T.CatmullRomCurve3(line.map(([x,y])=>v3(x,y,0))),brows=[-1,1].map(s=>{const g=garment(4,22,strands,anchor);g.mesh.castShadow=false;g.mesh.renderOrder=-1;const u2=g.mesh.geometry.attributes.uv;for(let i=0;i<u2.count;i++)u2.setXY(i,u2.getX(i),1-u2.getY(i));return {s,g,rest:Array.from({length:5*23},(_,k)=>{const i=floor(k/23),j=k%23,p=curve.getPoint(j/22),x=s*p.x*(1+.05*F.wide),y=p.y+(.5-i/4)*.050*thick;return [x,y,skinZ(x,y)+.0045]})}});
 const lashOf=new T.MeshStandardMaterial({color:0x120b09,roughness:.9,side:T.DoubleSide}),rim=[[.089,.9095,.397],[.108,.9140,.400],[.130,.9155,.4015],[.149,.9170,.4020],[.168,.9168,.4015],[.185,.9145,.4000],[.198,.9100,.3940],[.210,.9030,.3860]],lashes=[-1,1].map(s=>{const g=garment(1,rim.length-1,lashOf,anchor);g.mesh.castShadow=false;return {s,g,rest:rim.map(([x,y,z])=>bend(s*x,y,z))}});
 if(glasses){
  const g=new T.Group(),rimOf=new T.MeshStandardMaterial({color:glasses===true?0x17191b:glasses,roughness:.35,metalness:.35}),pane=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.10,roughness:.05,metalness:0,depthWrite:false});anchor.add(g);
  const w=.092,h=.068,shape=Array.from({length:28},(_,i)=>{const a=2*PI*i/28,c=cos(a),s=sin(a);return [w*Math.sign(c)*abs(c)**.72,h*Math.sign(s)*abs(s)**.72]}),bow=x=>.492-.55*max(0,abs(x)-.06)**1.55;
  for(const s of [-1,1]){tubeOf(shape.map(([x,y])=>{const X=s*.150+x;return v3(X,.892+y,bow(X))}),.0085,rimOf,g,true,90);const f=new T.ShapeGeometry(new T.Shape(shape.map(([x,y])=>new T.Vector2(x,y))));const p=f.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+s*.150,p.getY(i)+.892,bow(p.getX(i)+s*.150));f.computeVertexNormals();const q=new T.Mesh(f,pane);q.renderOrder=3;g.add(q);tubeOf([v3(s*.240,.915,bow(.240)),v3(s*.318,.922,.30),v3(s*.372,.925,.10),v3(s*.388,.915,-.06),v3(s*.380,.870,-.115)],.0080,rimOf,g)}
  tubeOf([v3(-.060,.905,bow(.06)),v3(-.022,.921,.512),v3(.022,.921,.512),v3(.060,.905,bow(.06))],.0080,rimOf,g);g.traverse(o=>{o.castShadow=false});
 }
 /* The neck. Its foot stays with the body when the head turns or nods, and in front it runs out into the chest, so that
    there is one skin from the chin down to the first button. kept: where a point stands on the body. */
 m.group.updateMatrixWorld(true);const fixed=new T.Matrix4().copy(m.skull.matrixWorld).invert().multiply(mesh.matrixWorld),still=new T.Matrix4().makeTranslation(0,.945,.010).multiply(fixed),held=new Uint8Array(n),kept2=[],P=v3();
 for(let i=0;i<n;i++){
  const w=S(.37,.15,rest[3*i+1]);if(w<=0)continue;P.fromArray(rest,3*i).applyMatrix4(still);let f=0;
  if(m.chest){f=S(-.02,.03,P.z)*S(.922,.884,P.y);P.x*=1+.9*f;P.z=mix(P.z,max(P.z,m.chest(P.x,P.y)+.003),f)}held[i]=1;kept2.push([i,w,P.x,P.y,P.z,m.chest?0:.9*S(.40,.28,rest[3*i+1])]);
 }
 const ix2=geo.index.array,touched=new Set(),about=[];for(let i=0;i<ix2.length;i+=3)if(held[ix2[i]]||held[ix2[i+1]]||held[ix2[i+2]])for(let k=0;k<3;k++)touched.add(ix2[i+k]);for(let i=0;i<ix2.length;i+=3)if(touched.has(ix2[i])||touched.has(ix2[i+1])||touched.has(ix2[i+2]))about.push(i);
 let bent=new T.Quaternion(9,9,9,9);const back=new T.Matrix4(),e1=v3(),e2=v3();
 function neck(force){
  if(!force&&bent.angleTo(m.skull.quaternion)<.006)return;bent.copy(m.skull.quaternion);m.skull.updateMatrix();back.copy(m.skull.matrix).multiply(fixed).invert();const N=geo.attributes.normal;
  for(const [i,w,a,b,c] of kept2){P.set(a,b,c).applyMatrix4(back);pos.setXYZ(i,mix(rest[3*i],P.x,w),mix(rest[3*i+1],P.y,w),mix(rest[3*i+2],P.z,w))}
  for(const v of touched)N.setXYZ(v,0,0,0);
  for(const i of about){const [a,b,c]=[ix2[i],ix2[i+1],ix2[i+2]];P.fromBufferAttribute(pos,a);e1.fromBufferAttribute(pos,b).sub(P);e2.fromBufferAttribute(pos,c).sub(P);e1.cross(e2);for(const v of [a,b,c])if(touched.has(v))N.setXYZ(v,N.getX(v)+e1.x,N.getY(v)+e1.y,N.getZ(v)+e1.z)}
  for(const v of touched){e1.fromBufferAttribute(N,v).normalize();N.setXYZ(v,e1.x,e1.y,e1.z)}
  // So few points make hard edges of the tendons: the light falls on the neck as on a round one.
  for(const [i,,,,,g] of kept2)if(g>0){e1.fromBufferAttribute(N,i);e2.set(rest[3*i]/.040,-.9,(rest[3*i+2]+.045)/.070).normalize();e1.lerp(e2,g).normalize();N.setXYZ(i,e1.x,e1.y,e1.z)}
  pos.needsUpdate=N.needsUpdate=true;
 }
 // The dark of the mouth, a little way behind the lips: nothing shines through between them, and there is depth when they part.
 const dark=new T.MeshStandardMaterial({color:0x2b0f0c,roughness:1,side:T.DoubleSide,envMapIntensity:.2}),throat2=garment(1,22,dark,anchor);throat2.mesh.castShadow=false;dark.userData.env=true;
 const pit=Array.from({length:23},(_,j)=>{const a=(j/22-.5)*2*.1165;return [a,meet(abs(a)),mouth.deep(abs(a))-.020]});
 // The mouth, the lids and the brows move together.
 let was='';const at=v3();
 function set({blink=0,smile:happy=smile,worry=0,open=0,gaze=[0,0]}={}){
  eyes.forEach((e,i)=>{e.rotation.set(.105+gaze[1],gaze[0]+(i?-.02:.02),0,'YXZ')});
  const key=[blink,happy,worry,open].map(v=>v.toFixed(2)).join();if(key===was)return;was=key;
  const move=(x,y,z,o,lip=0)=>{
   const s=x<0?-1:1,a=abs(x);let w=exp(-(((a-.118)/.045)**2+((y-.596)/.038)**2))*S(.30,.38,z);x+=s*.014*happy*w;y+=.030*happy*w;z-=.005*happy*w;
   w=exp(-(((a-.195)/.065)**2+((y-.715)/.060)**2))*S(.1,.3,z);y+=.010*happy*w;z+=.009*happy*w;
   if(open){w=(lip===1?0:lip===2?mix(1,1-S(.060,.126,a),1-S(.004,.040,meet(a)-y)):S(.592,.575,y))*S(.08,.30,z);const k=exp(-((a/.17)**4));y-=.055*open*w*mix(.75,1,k)*S(.36,.50,y+.10*k);if(a>.09&&y<.62&&y>.56){const c=exp(-(((a-.120)/.030)**2+((y-.592)/.03)**2));x-=s*.012*open*c}}
   if(blink){const lid=exp(-(((a-.147)/.072)**4))*S(.33,.37,z);if(y>.8985&&y<.972){const k=S(.972,.920,y)*lid*blink;y-=.0375*k;z+=.0065*k}else if(y>.862&&y<=.8985){const k=S(.862,.876,y)*lid*blink;y+=.003*k}}
   if(worry){w=exp(-(((a-.060)/.06)**2+((y-.975)/.05)**2));y+=.016*worry*w;x-=s*.006*worry*w}
   return o.set(x,y,z)};
  for(let i=0;i<n;i++){if(held[i])continue;move(rest[3*i],rest[3*i+1],rest[3*i+2],at,mouth.side[i]);pos.array[3*i]=at.x;pos.array[3*i+1]=at.y;pos.array[3*i+2]=at.z}pos.needsUpdate=true;geo.computeVertexNormals();
  throat2.set((u,a,o,i,j)=>{const [px,py,pz]=pit[j],q=bend(px,py+(i?-.009:.009),pz);move(q[0],q[1],q[2],o,i?2:1)},false);
  for(const b of brows)b.g.set((u,a,o,i,j)=>{const [x,y,z]=b.rest[i*23+j];move(x,y,z,o)},false);
  for(const l of lashes)l.g.set((u,a,o,i,j)=>{const [x,y,z]=l.rest[j];move(x,y,z,o);if(i){const f=(j/(rim.length-1)-.35);o.x+=l.s*.010*f;o.y+=(lady?.0085:.0045)*(1-1.7*blink);o.z+=lady?.016:.010}},false);
 }
 set();neck(true);
 return {set,neck,smile,eyes,mesh};
}
