/* What fills a Vietnamese street: mopeds of two kinds, a scooter and a step-through with gears, and the people on them,
   with helmets and some with a mask against the dust. For town.js. A moped heads along x and stands on y 0; its right
   side, with the exhaust, is +z. Units: metres. No make and no real number plate is shown. */

/* Everything of one material becomes one mesh, so that a moped of ninety parts costs the card eight. */
function fuse(g){
 g.updateMatrixWorld(true);const home=g.matrixWorld.clone().invert(),kinds=new Map(),M=new T.Matrix4(),N=new T.Matrix3(),a=v3(),made=[];
 g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;const k=o.material.uuid+o.castShadow;if(!kinds.has(k))kinds.set(k,[]);kinds.get(k).push(o)});
 for(const list of kinds.values()){
  let n=0,m=0;for(const {geometry:q} of list){n+=q.attributes.position.count;m+=q.index?q.index.count:q.attributes.position.count}
  const P=new Float32Array(3*n),R=new Float32Array(3*n),U=new Float32Array(2*n),I=n>65535?new Uint32Array(m):new Uint16Array(m);let i=0,j=0;
  for(const o of list){
   const {index,attributes:{position:p,normal:r,uv:u}}=o.geometry,c=p.count,l=index?index.count:c,at=k=>i+(index?index.getX(k):k);M.multiplyMatrices(home,o.matrixWorld);N.getNormalMatrix(M);const mirrored=M.determinant()<0;
   for(let k=0;k<c;k++){a.fromBufferAttribute(p,k).applyMatrix4(M).toArray(P,3*(i+k));a.fromBufferAttribute(r,k).applyMatrix3(N).normalize().toArray(R,3*(i+k));if(u){U[2*(i+k)]=u.getX(k);U[2*(i+k)+1]=u.getY(k)}}
   for(let k=0;k<l;k+=3){I[j++]=at(k);I[j++]=at(k+(mirrored?2:1));I[j++]=at(k+(mirrored?1:2))}i+=c;
  }
  const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(R,3));q.setAttribute('uv',new T.BufferAttribute(U,2));q.setIndex(new T.BufferAttribute(I,1));
  const mesh=new T.Mesh(q,list[0].material);mesh.castShadow=list[0].castShadow;mesh.receiveShadow=list[0].receiveShadow;made.push(mesh);for(const o of list)o.removeFromParent();
 }
 g.add(...made);return g;
}
/* A rounded body along a line: at every station where it is, how high its middle lies, half its height, half its width and how
   square it is. In between the measures go over smoothly. axis x: a body that lies; axis y: a panel that stands, then the
   second number is how far forward its middle is and the third half its depth. */
let coarse=false; // for the painted town, where mopeds and cars are small
function loft(stations,{axis='x',n=26,rows=5}={}){
 if(coarse){n=12;rows=2}else if(orbit){n=max(14,round(n*.7));rows=3}
 const list=[],P=[],I=[],m=stations.length,ease=(p,q,r,s,u)=>q+.5*u*(r-p+u*(2*p-5*q+4*r-s+u*(3*(q-r)+s-p)));
 for(let i=0;i<m-1;i++)for(let k=0;k<rows;k++){const u=k/rows,at=j=>stations[clamp(j,0,m-1)];list.push([0,1,2,3,4].map(c=>ease(at(i-1)[c]??2.4,at(i)[c]??2.4,at(i+1)[c]??2.4,at(i+2)[c]??2.4,u)))}
 list.push([0,1,2,3,4].map(c=>stations[m-1][c]??2.4));
 for(const [s,c,h,w,e] of list)for(let k=0;k<n;k++){const a=2*PI*k/n,x=cos(a),y=sin(a),f=2/e,z=w*Math.sign(x)*abs(x)**f,t=c+h*Math.sign(y)*abs(y)**f;P.push(...axis==='x'?[s,t,z]:[t,s,z])}
 const L=list.length,flip=axis==='x'?stations[m-1][0]<stations[0][0]:stations[m-1][0]>stations[0][0],face=(a,b,c)=>flip?I.push(a,c,b):I.push(a,b,c);
 for(let i=0;i<L-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;face(a,a+n,b);face(b,a+n,b+n)}
 for(const [i,w] of [[0,1],[L-1,0]]){const [s,c]=list[i],o=P.length/3;P.push(...axis==='x'?[s,c,0]:[c,s,0]);for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;w?face(o,a,b):face(o,b,a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return g;
}
/* A bent pipe. A film shows it round, the painted town and the live scene, where many of them are drawn at every moment, with fewer sides. */
const pipe=(points,r,material,parent,closed=false,n=0)=>{const few=coarse||orbit;return put(new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),n||(points.length-1)*(few?3:7),r,few?6:10,closed),material,0,0,0,parent)};
let bikeStuff;const bikeParts=()=>bikeStuff||={dark:clay(0x17191b,{roughness:.62}),rubber:clay(0x131415,{roughness:.92}),seat:clay(0x1d1b1b,{roughness:.55}),steel:metal(0xb4b8ba,{roughness:.28,metalness:.85}),grey:metal(0x6f7476,{roughness:.45}),
 lamp:lit(0xfff2d4,1.05),red:clay(0xa3140f,{roughness:.25,emissive:0xb3160e,emissiveIntensity:.9}),amber:clay(0xe08417,{roughness:.25,emissive:0x7a3f04,emissiveIntensity:.5}),glass:metal(0x9fb2bd,{roughness:.08,metalness:.9}),
 // The plate has the shape of a Vietnamese one, but where the number would be there are only grey strokes.
 plate:new T.MeshStandardMaterial({roughness:.5,map:sheet(190,140,(x,w,h)=>{x.fillStyle='#eceae2';x.fillRect(0,0,w,h);x.strokeStyle='#33383b';x.lineWidth=4;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#8c9294';x.fillRect(52,24,86,30);x.fillRect(26,74,138,38)})})};
function bikeWheel(g,x,R,tyre,{spokes=0}={}){
 const {rubber,steel,dark,grey}=bikeParts(),w=group(g);w.position.set(x,R,0);const t=put(new T.TorusGeometry(R-tyre,tyre,coarse?6:orbit?8:12,coarse?18:orbit?30:40),rubber,0,0,0,w);t.scale.z=.92;put(new T.TorusGeometry(R-1.75*tyre,.010,coarse||orbit?4:8,coarse?18:orbit?30:40),steel,0,0,0,w);
 const hub=put(new T.CylinderGeometry(.036,.036,.11,16),grey,0,0,0,w);hub.rotation.x=PI/2;const r=R-1.8*tyre;
 if(spokes&&coarse);else if(spokes)for(let i=0;i<spokes;i++){const a=2*PI*i/spokes,s=i%2?1:-1,b=a+.32*(i%4<2?1:-1);pipe([v3(.034*cos(a),.034*sin(a),s*.03),v3(r*cos(b),r*sin(b),0)],.0020,steel,w,false,1)}
 else for(let i=0;i<5;i++){const a=2*PI*i/5,m=put(rbox(r-.02,.034,.030,.010,2),grey,(r/2+.01)*cos(a),(r/2+.01)*sin(a),0,w);m.rotation.z=a}
 if(x>0){const d=put(new T.CylinderGeometry(.095,.095,.004,28),steel,0,0,.055,w);d.rotation.x=PI/2}
}
/* kind 0: a scooter. kind 1: a step-through with gears, larger wheels and its engine in sight. */
function moped(colour,kind=0){
 const g=new T.Group(),P=bikeParts(),paint=clay(colour,{roughness:.24,metalness:.12}),{dark,seat,steel,grey,lamp,red,amber,glass,plate}=P,A=.64,R=kind?.285:.258,tyre=kind?.036:.050;
 const both=f=>{f(1);f(-1)},egg=(m,x,y,z,a,b,c,p=g,n=18)=>{const o=put(ball3(1,coarse?8:orbit?12:n),m,x,y,z,p);o.scale.set(a,b,c);return o},guard=(x,r,w,from,long,m)=>{const o=put(new T.TorusGeometry(r,w,8,22,long),m,x,R,0,g);o.rotation.z=from;o.scale.z=kind?1.1:1.0;return o};
 bikeWheel(g,A,R,tyre,{spokes:kind?20:0});bikeWheel(g,-A,R,tyre,{spokes:kind?20:0});
 guard(A,R+.004,tyre+.014,.10,2.25,paint);both(s=>pipe([v3(A,R,s*.074),v3(A-.09,R+.22,s*.070),v3(A-.17,.66,s*.050)],.017,kind?steel:dark,g));
 // The bar with its grips, levers, dials and two mirrors.
 pipe([v3(.255,1.045,-.335),v3(.320,1.052,-.200),v3(.350,1.030,-.070),v3(.350,1.030,.070),v3(.320,1.052,.200),v3(.255,1.045,.335)],.011,grey,g);
 both(s=>{const h=put(new T.CylinderGeometry(.0175,.0175,.115,14),P.rubber,.276,1.048,s*.292,g);h.rotation.set(PI/2,0,s*.42);pipe([v3(.325,1.045,s*.205),v3(.358,1.040,s*.250),v3(.330,1.034,s*.345)],.0048,steel,g);
  pipe([v3(.318,1.055,s*.195),v3(.322,1.165,s*.225),v3(.318,1.235,s*.290)],.0055,dark,g);egg(dark,.316,1.262,s*.322,.018,.042,.062);const m=put(new T.CircleGeometry(1,24),glass,.299,1.262,s*.322,g);m.rotation.y=-PI/2;m.scale.set(.054,.035,1)});
 put(loft([[.255,1.035,.030,.060],[.300,1.045,.058,.120],[.372,1.040,.070,.150],[.440,1.025,.062,.125],[.478,1.010,.036,.075]]),paint,0,0,0,g);egg(dark,.292,1.088,0,.052,.020,.085);
 egg(lamp,.468,1.016,0,.022,.036,.072);both(s=>egg(amber,.452,1.012,s*.108,.020,.020,.026));
 if(kind){
  // The frame, leg shields that stand off to both sides, the cylinder that lies in front of the feet.
  put(loft([[.440,.870,.090,.050,2],[.360,.700,.095,.055,2],[.200,.530,.080,.055,2],[.020,.490,.075,.060,2],[-.160,.540,.090,.085,2]]),paint,0,0,0,g);
  both(s=>{const o=put(loft([[.300,.300,.045,.007],[.400,.355,.085,.010],[.540,.395,.095,.012],[.680,.400,.080,.012],[.790,.385,.050,.010],[.840,.375,.022,.007]],{axis:'y',n:18}),paint,0,0,s*.112,g);o.rotation.y=-s*.17});put(loft([[.560,.400,.050,.060],[.700,.415,.060,.110],[.820,.400,.050,.115],[.920,.375,.040,.075],[.980,.360,.024,.045]],{axis:'y',n:20}),paint,0,0,0,g);
   const c=put(new T.CylinderGeometry(.056,.062,.200,20),grey,.150,.315,0,g);c.rotation.z=PI/2-.10;for(let i=0;i<6;i++){const f=put(new T.CylinderGeometry(.074,.074,.006,20),grey,.085+i*.028,.309+i*.0028,0,g);f.rotation.z=PI/2-.10}
  put(loft([[.060,.300,.070,.070],[-.040,.290,.105,.095],[-.160,.290,.110,.095],[-.260,.300,.060,.070]]),grey,0,0,0,g);
  put(loft([[.080,.660,.060,.080],[-.060,.660,.105,.115],[-.260,.655,.095,.130],[-.520,.670,.080,.125],[-.760,.700,.055,.095],[-.920,.725,.026,.050]]),paint,0,0,0,g);
  put(loft([[.140,.752,.018,.070],[.060,.768,.040,.105],[-.160,.772,.045,.125],[-.420,.785,.047,.130],[-.640,.800,.045,.120],[-.760,.800,.022,.090]]),seat,0,0,0,g);
  guard(-A,R+.006,tyre+.016,.35,2.2,paint);put(rbox(.50,.075,.030,.030),grey,-.385,.285,-.088,g);
  pipe([v3(.20,.27,.05),v3(.14,.17,.11),v3(-.12,.15,.125),v3(-.34,.165,.130)],.017,steel,g);const e=put(new T.CylinderGeometry(.040,.046,.52,20),steel,-.60,.205,.135,g);e.rotation.z=PI/2-.09;
  both(s=>{pipe([v3(-A,R,s*.095),v3(-.56,.62,s*.100)],.021,steel,g);pipe([v3(-.02,.225,s*.08),v3(-.02,.215,s*.235)],.012,P.rubber,g);pipe([v3(-.40,.30,s*.10),v3(-.40,.29,s*.205)],.010,P.rubber,g)});
 }else{
  // Apron, floor, the body under the seat.
  put(loft([[.300,.430,.055,.130],[.390,.490,.066,.168],[.540,.508,.066,.205],[.700,.482,.060,.214],[.840,.438,.052,.186],[.940,.396,.045,.130],[1.000,.370,.030,.080]],{axis:'y',n:30}),paint,0,0,0,g);
  put(loft([[.360,.350,.046,.120],[.500,.372,.044,.170],[.720,.360,.040,.175],[.880,.335,.036,.130]],{axis:'y',n:22}),dark,0,0,0,g);
  both(s=>egg(amber,.497,.790,s*.140,.018,.014,.034));put(loft([[.700,.512,.030,.020],[.722,.520,.026,.070],[.752,.514,.026,.105],[.774,.504,.022,.090]],{axis:'y',n:22}),glass,0,0,0,g);
  put(rbox(.500,.050,.310,.020),dark,.150,.292,0,g);both(s=>put(loft([[.400,.330,.040,.016],[.150,.300,.044,.018],[-.120,.320,.055,.018],[-.240,.360,.040,.012]],{n:14}),paint,0,0,s*.158,g));
  put(loft([[.010,.520,.150,.095],[-.050,.515,.200,.142],[-.240,.530,.205,.162],[-.480,.590,.165,.162],[-.700,.660,.120,.142],[-.880,.730,.075,.105],[-1.000,.775,.034,.058]]),paint,0,0,0,g);
  put(loft([[.070,.742,.016,.075],[.010,.752,.040,.115],[-.180,.760,.046,.136],[-.400,.772,.050,.142],[-.520,.798,.052,.138],[-.720,.815,.046,.122],[-.870,.812,.022,.080]]),seat,0,0,0,g);
  pipe([v3(-.70,.80,-.135),v3(-.92,.855,-.115),v3(-1.02,.865,0),v3(-.92,.855,.115),v3(-.70,.80,.135)],.011,grey,g);
  put(loft([[-.220,.290,.060,.050],[-.340,.275,.095,.070],[-.560,.270,.095,.072],[-.740,.265,.050,.045]]),grey,0,0,-.075,g);
  const e=put(loft([[-.300,.250,.036,.032],[-.420,.262,.056,.046],[-.760,.310,.060,.048],[-.900,.332,.045,.038]]),dark,0,0,.150,g);e.castShadow=true;put(rbox(.32,.060,.010,.004),steel,-.60,.300,.199,g).rotation.z=-.14;
  both(s=>pipe([v3(-A,R,s*.090),v3(-.58,.52,s*.105)],.020,grey,g));
 }
 const back=kind?-.93:-1.0,high=kind?.70:.765;egg(red,back-.004,high,0,.022,.030,.070);both(s=>egg(amber,back+.03,high-.012,s*.098,.020,.017,.024));
 const holder=group(g);holder.position.set(back-.005,high-.13,0);holder.rotation.z=-.30;put(rbox(.012,.20,.13,.005),dark,.010,.03,0,holder);const q=put(new T.PlaneGeometry(.19,.14),plate,-.003,-.03,0,holder);q.rotation.y=-PI/2;put(rbox(.004,.146,.196,.002),dark,.001,-.03,0,holder);
 pipe([v3(-.10,.24,-.10),v3(-.16,.10,-.16),v3(-.20,.02,-.20)],.009,dark,g); // the stand
 fuse(g);const under=put(new T.PlaneGeometry(2.3,.95),new T.MeshBasicMaterial({map:underCar(),transparent:true,depthWrite:false,opacity:.8}),-.02,.0088,0,g);under.rotation.x=-PI/2;g.userData.kind=kind;return g;
}
/* A helmet, seen from the head joint: a shell with a short peak, its straps, and a mask over nose and mouth. */
function helmet(colour,{mask=null,peak=true}={}){
 const g=new T.Group(),h=group(g),shell2=clay(colour,{roughness:.22,metalness:.05}),dark=clay(0x17191b,{roughness:.6});h.position.set(0,.132,.004);h.rotation.x=-.05;
 const s=put(new T.SphereGeometry(.123,36,22,0,2*PI,0,PI*.56),shell2,0,0,0,h);s.scale.set(.96,1.0,1.10);const rim=put(new T.TorusGeometry(.1212,.0050,8,48),dark,0,-.0235,0,h);rim.rotation.x=PI/2;rim.scale.set(.96,1.10,1);
 if(peak){const p=put(new T.SphereGeometry(1,26,10,0,PI,PI*.30,PI*.22),clay(colour,{roughness:.22,metalness:.05,side:T.DoubleSide}),0,-.036,.052,h);p.scale.set(.110,.052,.108)}
 for(const k of [-1,1])pipe([v3(k*.110,.108,.010),v3(k*.096,.050,.022),v3(k*.055,.004,.052),v3(0,-.010,.066)],.0042,dark,g);
 if(mask!==null){const m=put(new T.SphereGeometry(.100,28,16,PI*.10,PI*.80,PI*.42,PI*.30),clay(mask,{roughness:.9,side:T.DoubleSide}),0,.062,.012,g);m.scale.set(.78,1.02,1.16);for(const k of [-1,1])pipe([v3(k*.070,.074,.052),v3(k*.086,.085,.006)],.0022,clay(0xe9e9e6),g)}
 g.userData.sinks=0;return g;
}
/* Somebody on a moped that waits: hands on the grips, one foot on the road, or behind the driver with the hands on his
   sides. seat: where the hips are, along the moped and above the road. */
async function rider(bike,{who,tint=null,shade=1,cap=0xd9dcdd,mask=null,glove=null,foot='L',behind=false,look2=0}){
 const m=await man({who,tint,shade,glove,quiet:true,hat:helmet(cap,{mask})}),kind=bike.userData.kind,x=behind?(kind?-.60:-.64):(kind?-.17:-.22),high=(behind?.035:0)+(kind?.885:.880),up=high-.36,holder=group(bike);
 holder.position.set(x,up,0);holder.rotation.y=PI/2;holder.add(m.root);const peg=behind?[(kind?-.40:-.36),.315]:[(kind?-.02:.17),kind?.235:.335];
 const feet=Object.fromEntries([['L',1],['R',-1]].map(([k,s])=>{const down=!behind&&foot===k;return [k,down?[s*.262,.150,-up,0,.12]:[s*(kind||behind?.150:.105),peg[0]-x+.02,peg[1]-up,behind?.10:-.05,.10]]}));
 const hands=Object.fromEntries([['L',1],['R',-1]].map(([k,s])=>[k,behind?{at:[s*.200,.545,.300],along:[-s*.55,-.22,.80],up:[-s*.2,1,.1],pole:[s*1,-.5,-.6],grip:'wrap'}:{at:[s*.312,1.098-up,.205-x],along:[-s*.10,-.22,.97],up:[-s,-.10,-.05],pole:[s*.75,-1,-.25],grip:'hold'}]));
 m.pose({down:.60,bow:behind?.06:.10,nod:.02,turn:look2,feet,hands});return m;
}
