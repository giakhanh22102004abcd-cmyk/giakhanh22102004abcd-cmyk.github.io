/* Hands. One skin over the bones of a hand, measured on a grown man. The skin is found once, as the zero of a smooth
   distance field round the bones, and then follows the joints. Lengths are in metres. a runs from the wrist to the
   fingers, b towards the thumb, c out of the palm. The model is a left hand, the right one is its mirror image. */
const HAND=(()=>{
 const add=(p,q,k=1)=>[p[0]+q[0]*k,p[1]+q[1]*k,p[2]+q[2]*k],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],unit=p=>{const l=Math.hypot(...p)||1;return [p[0]/l,p[1]/l,p[2]/l]},mix3=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k),mix(p[2],q[2],k)],R=PI/180;
 // Index, middle, ring and little finger: the knuckle, three lengths, four radii, how far it stands off.
 const FINGERS=[
  {at:[.0915,.0290,-.0010],len:[.0415,.0250,.0205],r:[.0104,.0092,.0082,.0070],off:5},
  {at:[.0955,.0085,-.0030],len:[.0460,.0290,.0215],r:[.0106,.0094,.0084,.0072],off:1},
  {at:[.0900,-.0120,-.0018],len:[.0425,.0270,.0215],r:[.0101,.0088,.0079,.0068],off:-3.5},
  {at:[.0795,-.0305,.0018],len:[.0335,.0195,.0190],r:[.0091,.0078,.0070,.0061],off:-9}];
 const THUMB={at:[.0190,.0190,.0075],len:[.0440,.0335,.0265],r:[.0140,.0117,.0108,.0084]};
 /* The joints for a pose. f: for every finger the bend of its three joints, and how far it is spread. t: where the ball
    of the thumb points, sideways and out of the palm, and the bend of its two joints. All in degrees. */
 function bones({f,t}){
  const out=FINGERS.map((q,i)=>{const [m,p,d,o=0]=f[i],s=(q.off+o)*R,along=[cos(s),sin(s),0],side=[-sin(s),cos(s),0];let at=q.at,bend=0;
   return [m,p,d].map((x,k)=>{bend+=x*R;const dir=add([along[0]*cos(bend),along[1]*cos(bend),0],[0,0,1],sin(bend)),bone={from:at,dir,side,palm:cross(dir,side),len:q.len[k],r:[q.r[k],q.r[k+1]]};at=add(at,dir,q.len[k]);bone.to=at;return bone})});
  {const {az,el,m,i,turn=0,down=0}=t;let dir=unit([cos(el*R)*cos(az*R),cos(el*R)*sin(az*R),sin(el*R)]);
   // The thumb bends across the palm, and with down it comes to rest on what lies there.
   let palm=[mix(.18,.30,down),mix(-.80,-.35,down)+.5*sin(turn*R),mix(.58,-.88,down)];palm=unit(add(palm,dir,-dot(palm,dir)));const side=cross(palm,dir);let at=THUMB.at;
   out.push([0,m,i].map((x,k)=>{const c=cos(x*R),s=sin(x*R),d=unit(add([dir[0]*c,dir[1]*c,dir[2]*c],palm,s));palm=unit(add([palm[0]*c,palm[1]*c,palm[2]*c],dir,-s));dir=d;const bone={from:at,dir,side,palm,len:THUMB.len[k],r:[THUMB.r[k],THUMB.r[k+1]]};at=add(at,dir,THUMB.len[k]);bone.to=at;return bone}));}
  return out;
 }
 // The skin is found on a hand with its fingers well apart, so that each has a skin of its own.
 const REST={f:[[14,24,12,9],[14,25,13,2.5],[14,25,13,-4.5],[14,25,13,-12]],t:{az:44,el:22,m:8,i:10}};
 const rest=bones(REST);
 // A cone with round ends, and how far along it a point lies.
 const cone=(p,a,b,r0,r1)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=p[0]-a[0],v=p[1]-a[1],w=p[2]-a[2],h=clamp((u*x+v*y+w*z)/(x*x+y*y+z*z));return Math.hypot(u-x*h,v-y*h,w-z*h)-(r0+(r1-r0)*h)};
 const soft=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k*.25};
 const flesh=[];
 FINGERS.forEach((q,i)=>flesh.push([[.014,q.at[1]*.56,-.001],add(q.at,[0,0,.0012]),.0128,[.0120,.0122,.0116,.0104][i]]));
 flesh.push([[.016,.0130,.0085],add(rest[4][0].to,[-.004,-.004,-.001]),.0168,.0125]);   // the ball of the thumb
 flesh.push([[.016,-.0195,.0070],[.064,-.0285,.0062],.0150,.0112]);                       // the heel under the little finger
 flesh.push([[.0815,.0230,.0058],[.0735,-.0265,.0066],.0096,.0088]);                       // the pads under the fingers
 for(const s of [-1,1])flesh.push([[-.060,.0118*s,.0005],[.010,.0125*s,.0005],.0182,.0190]); // the wrist
 const palmAt=p=>{let d=1;for(const [a,b,r0,r1] of flesh)d=soft(d,cone(p,a,b,r0,r1),.013);return d};
 const fingerAt=(p,i)=>{let d=1;const joints=rest[i];
  joints.forEach((q,k)=>{const n=q.palm,thumb=i===4;
   d=soft(d,cone(p,q.from,q.to,q.r[0],q.r[1]),.0030);
   // The soft side is fuller than the back, the middle joint a little thicker than the bones beside it.
   d=soft(d,cone(p,add(add(q.from,q.dir,q.len*.14),n,.0013),add(add(q.from,q.dir,q.len*.84),n,k===2?.0020:.0013),q.r[0]*.96,q.r[1]*(k===2?1.02:.97)),.0070);
   if(k===1&&!thumb)d=soft(d,Math.hypot(p[0]-q.from[0]+n[0]*.0010,p[1]-q.from[1]+n[1]*.0010,p[2]-q.from[2]+n[2]*.0010)-q.r[0]*1.01,.0060);
  });return d};
 const field=p=>{const d=palmAt(p);let out=d;for(let i=0;i<5;i++)out=min(out,soft(d,fingerAt(p,i),i===4?.014:.0095));return out};
 /* The skin: a grid is laid through the field, the cells that the skin passes give a point each. */
 function skin(h){
  const lo=[-.050,-.074,-.028],n=[Math.ceil(.262/h),Math.ceil(.184/h),Math.ceil(.106/h)],B=6,[X,Y,Z]=n,V=new Float32Array(X*Y*Z).fill(1),id=(x,y,z)=>(z*Y+y)*X+x,at=(x,y,z)=>[lo[0]+x*h,lo[1]+y*h,lo[2]+z*h];
  for(let bz=0;bz<Z;bz+=B)for(let by=0;by<Y;by+=B)for(let bx=0;bx<X;bx+=B){const d=field(at(bx+B/2-.5,by+B/2-.5,bz+B/2-.5));const far=abs(d)>h*B*.95;for(let z=bz;z<min(Z,bz+B);z++)for(let y=by;y<min(Y,by+B);y++)for(let x=bx;x<min(X,bx+B);x++)V[id(x,y,z)]=far?d:field(at(x,y,z))}
  const pos=[],cell=new Int32Array(X*Y*Z).fill(-1),index=[],corner=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],edge=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){
   const v=corner.map(([i,j,k])=>V[id(x+i,y+j,z+k)]);if(v.every(q=>q>0)||v.every(q=>q<=0))continue;
   let c=0;const m=[0,0,0];for(const [a,b] of edge)if(v[a]>0!==v[b]>0){const t=v[a]/(v[a]-v[b]);for(let q=0;q<3;q++)m[q]+=mix(corner[a][q],corner[b][q],t);c++}
   cell[id(x,y,z)]=pos.length;pos.push(at(x+m[0]/c,y+m[1]/c,z+m[2]/c));
  }
  for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const a=V[id(x,y,z)]>0;
   for(const [dx,dy,dz] of [[1,0,0],[0,1,0],[0,0,1]]){if(V[id(x+dx,y+dy,z+dz)]>0===a)continue;
    const q=dx?[cell[id(x,y,z)],cell[id(x,y-1,z)],cell[id(x,y-1,z-1)],cell[id(x,y,z-1)]]:dy?[cell[id(x,y,z)],cell[id(x,y,z-1)],cell[id(x-1,y,z-1)],cell[id(x-1,y,z)]]:[cell[id(x,y,z)],cell[id(x-1,y,z)],cell[id(x-1,y-1,z)],cell[id(x,y-1,z)]];
    if(q.some(i=>i<0))continue;a?index.push(q[0],q[2],q[1],q[0],q[3],q[2]):index.push(q[0],q[1],q[2],q[0],q[2],q[3])}}
  const e=.0006,slope=p=>[field([p[0]+e,p[1],p[2]])-field([p[0]-e,p[1],p[2]]),field([p[0],p[1]+e,p[2]])-field([p[0],p[1]-e,p[2]]),field([p[0],p[1],p[2]+e])-field([p[0],p[1],p[2]-e])].map(x=>x/(2*e));
  const normal=[];for(let i=0;i<pos.length;i++){for(let k=0;k<2;k++){const g=slope(pos[i]),l=dot(g,g)||1;pos[i]=add(pos[i],g,-field(pos[i])/l)}normal[i]=unit(slope(pos[i]))}
  return {pos,normal,index};
 }
 /* Which bones a point of the skin goes with, and how much. 0 is the palm, 1 + 3 i + k the bone k of finger i. In the
    webs between the fingers and at the ball of the thumb the skin belongs to both sides, so that nothing tears. */
 function follow(p){
  const own=[0,1,2,3,4].map(i=>fingerAt(p,i)),flat=palmAt(p),least=min(own[0],own[1],own[2],own[3]),thumb=S(.0125,-.0095,own[4]-min(flat,least)),near=own.map((d,i)=>i===4?thumb:(1-thumb)*exp(-(((d-least)/.0015)**2))),sum=near[0]+near[1]+near[2]+near[3]||1;
  const w=new Float64Array(16);let main=4,at=0;
  rest.forEach((chain,i)=>{
   const part=i===4?near[4]:near[i]/sum*(1-thumb);if(part<.002)return;
   let best=1e9,s=0,run=0;chain.forEach((q,k)=>{const u=[p[0]-q.from[0],p[1]-q.from[1],p[2]-q.from[2]],raw=dot(u,q.dir),t=k===0?min(q.len,raw):k===2?max(0,raw):clamp(raw,0,q.len),d=Math.hypot(...add(u,q.dir,-max(t,-.03)));if(d<best){best=d;s=run+t}run+=q.len});
   const l0=chain[0].len,l1=l0+chain[1].len,ball=i===4,w1=ball?S(-.006,.030,s):S(-.015,.023,s),w2=S(l0-(ball?.012:.0080),l0+(ball?.012:.0080),s),w3=S(l1-.0068,l1+.0068,s);
   w[0]+=part*(1-w1);w[1+3*i]+=part*w1*(1-w2);w[2+3*i]+=part*w1*w2*(1-w3);w[3+3*i]+=part*w1*w2*w3;
   if(part>=.5||at===0){main=i;at=s}
  });
  const all=w.reduce((x,y)=>x+y,0)||1;return {i:main,s:at,list:[...w].map((x,k)=>[k,x/all]).filter(q=>q[1]>.004)};
 }
 let model;
 function make(){
  const {pos,normal,index}=skin(.0025),paint=[],bind=[],count=pos.length;
  for(let k=0;k<count;k++){
   const p=pos[k],q=follow(p),n=normal[k];bind.push(q.list);
   // Redder over the joints and at the tips, paler in the palm, a little darker in the folds.
   const inside=S(-.2,.7,n[2]),chain=rest[q.i],l0=chain[0].len,l1=l0+chain[1].len,l2=l1+chain[2].len,joint=exp(-(((q.s-l0)/.0050)**2))+.8*exp(-(((q.s-l1)/.0040)**2))+(q.i<4?.7*exp(-((q.s/.0070)**2)):0),tip=S(l2-.011,l2+.003,q.s),red=.35*joint*(1-inside)+.55*tip+.18*inside,fold=inside*(.55*exp(-(((q.s-l0)/.0016)**2))+.5*exp(-(((q.s-l1)/.0015)**2)));
   const light=mix(.90,1,S(-.034,.045,p[0]))+.10*inside*S(-.02,.05,p[0])-.05*joint*(1-inside)-.16*fold+.025*sin(p[0]*410)*sin(p[1]*530+1)+.02*sin(p[0]*1100+p[2]*900);
   paint.push([light*(1+.05*red),light*(1-.13*red),light*(1-.15*red)]);
  }
  // Nails: a curved plate on the back of every last bone.
  rest.forEach((chain,i)=>{const q=chain[2],w=i===4?.0072:[.0056,.0059,.0055,.0046][i],l=i===4?.0150:[.0116,.0122,.0116,.0096][i],back=[-q.palm[0],-q.palm[1],-q.palm[2]],N=8,first=pos.length;
   for(let v=0;v<=N;v++)for(let u=0;u<=N;u++){
    let x=u/N*2-1,y=v/N*2-1;const r=max(abs(x),abs(y)),e=r?r/((abs(x)**3.4+abs(y)**3.4)**(1/3.4)):1;x*=e;y*=e;
    const mid=add(q.from,q.dir,q.len*.56+y*l*.5+.0012),rim=q.r[0]*.60+q.r[1]*.42,p=add(add(mid,q.side,x*w),back,rim*sqrt(max(.05,1-(x*w/(rim*1.18))**2))-.0010*S(.72,1,r)+(y>0?-.0013*y*y:0)+(i===4?.0013:.0007));
    pos.push(p);normal.push(unit(add(add([0,0,0],back),add(add([0,0,0],q.side,x*.62),q.dir,.18*y))));bind.push([[3+3*i,1]]);paint.push(y>.80?[1.24,1.24,1.20]:[1.15,1.06,1.02]);
   }
   for(let v=0;v<N;v++)for(let u=0;u<N;u++){const a=first+v*(N+1)+u,b=a+1,c=a+N+1,d=c+1;index.push(a,b,c,b,d,c)}
  });
  const frames=rest.flat().map(q=>[q.from,q.dir,q.side,q.palm]);
  return {pos,normal,index,paint,bind,frames};
 }
 /* Poses. Fingers from the index to the little one: knuckle, middle joint, end joint, spread. */
 const poses={
  rest:{f:[[16,24,12],[20,30,15],[24,34,17],[28,36,18]],t:{az:30,el:27,m:16,i:18}},
  open:{f:[[4,10,5,2],[5,11,6],[7,13,7],[9,15,8,-3]],t:{az:46,el:14,m:6,i:6}},
  fist:{f:[[62,86,42],[66,88,44],[70,88,44],[72,86,44]],t:{az:26,el:42,m:38,i:42}},
  phone:{f:[[27,36,24,3],[31,41,27],[34,44,28],[37,50,30,-3]],t:{az:64,el:58,m:36,i:36,down:1}},
  tablet:{f:[[10,20,14,4],[11,21,14],[12,23,15],[14,26,16,-4]],t:{az:68,el:66,m:36,i:58,down:1}},
  type:{f:[[22,36,20,3],[24,40,22],[26,40,22],[26,38,20,-4]],t:{az:34,el:26,m:10,i:10}},
  touch:{f:[[14,14,8],[46,58,30],[56,64,34],[60,62,34]],t:{az:32,el:36,m:22,i:26}},
  wrap:{f:[[30,26,14,3],[32,28,15],[33,29,16],[34,30,16,-4]],t:{az:48,el:34,m:10,i:12}},
  hold:{f:[[44,34,18],[48,38,20],[50,40,20],[52,42,20]],t:{az:38,el:50,m:20,i:20}},
  pinch:{f:[[54,36,14],[58,42,18],[64,52,24],[68,56,26]],t:{az:20,el:35,m:16,i:16}},
  shake:{f:[[14,16,9,3],[16,19,10],[19,22,11],[22,25,12,-2]],t:{az:50,el:26,m:14,i:22}},
  flat:{f:[[8,12,6,4],[8,13,7],[9,14,8],[11,16,9,-4]],t:{az:42,el:12,m:8,i:10}}
 };
 const blend=(p,q,k)=>({f:p.f.map((x,i)=>[0,1,2,3].map(n=>mix(x[n]||0,q.f[i][n]||0,k))),t:Object.fromEntries(['az','el','m','i','turn','down'].map(n=>[n,mix(p.t[n]||0,q.t[n]||0,k)]))});
 // say: the name of a pose, or a number from open 0 to a fist 1, or [pose, pose, part].
 const poseOf=say=>typeof say==='number'?say<.36?blend(poses.open,poses.rest,clamp(say/.36)):blend(poses.rest,poses.fist,clamp((say-.36)/.84)):Array.isArray(say)?blend(poseOf(say[0]),poseOf(say[1]),clamp(say[2])):poses[say]||poses.rest;
 /* A hand for one arm: s is 1 for the left one. The group's own frame: fingers down -y, thumb to z, the palm to -s x. */
 function hand(s,material,K){
  model||=make();const {pos,normal,index,paint,bind,frames}=model,n=pos.length,g=new T.BufferGeometry(),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);
  paint.forEach((c,i)=>C.set(c,i*3));g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));
  const flip=[];for(let i=0;i<index.length;i+=3)s>0?flip.push(index[i],index[i+1],index[i+2]):flip.push(index[i],index[i+2],index[i+1]);g.setIndex(flip);
  const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;let last='';
  // arm: the way of the forearm, seen from the hand (a, b, c). The skin of the wrist goes with it, so that a bent wrist has no step.
  mesh.shape=(say,arm=[1,0,0])=>{
   const key=JSON.stringify([say,arm.map(x=>Math.round(x*500))]);if(key===last)return;last=key;
   const way=unit(arm),turnBy=Math.acos(clamp(way[0],-1,1)),axis=turnBy>.004?unit([0,-way[2],way[1]]):[0,1,0];
   const now=bones(poseOf(say)).flat(),turn=now.map((q,i)=>{const [from,d,b,c]=frames[i],M=[0,1,2].map(r=>[0,1,2].map(k=>q.dir[r]*d[k]+q.side[r]*b[k]+q.palm[r]*c[k]));return {M,o:[0,1,2].map(r=>q.from[r]-M[r][0]*from[0]-M[r][1]*from[1]-M[r][2]*from[2])}});
   for(let i=0;i<n;i++){
    const [x,y,z]=pos[i],[u,v,w]=normal[i];let a=0,b=0,c=0,e=0,f=0,h=0;
    for(const [k,m] of bind[i]){if(!k){a+=m*x;b+=m*y;c+=m*z;e+=m*u;f+=m*v;h+=m*w;continue}const {M,o}=turn[k-1];a+=m*(M[0][0]*x+M[0][1]*y+M[0][2]*z+o[0]);b+=m*(M[1][0]*x+M[1][1]*y+M[1][2]*z+o[1]);c+=m*(M[2][0]*x+M[2][1]*y+M[2][2]*z+o[2]);e+=m*(M[0][0]*u+M[0][1]*v+M[0][2]*w);f+=m*(M[1][0]*u+M[1][1]*v+M[1][2]*w);h+=m*(M[2][0]*u+M[2][1]*v+M[2][2]*w)}
    if(x<.016&&turnBy>.004){const q=turnBy*S(.014,-.026,x),C1=cos(q),S1=sin(q),V1=1-C1,[,j,k]=axis,spin=(u1,v1,w1)=>{const d=j*v1+k*w1;return [u1*C1+(j*w1-k*v1)*S1,v1*C1+k*u1*S1+j*d*V1,w1*C1-j*u1*S1+k*d*V1]};[a,b,c]=spin(a,b,c);[e,f,h]=spin(e,f,h)}
    P[3*i]=-s*c/K;P[3*i+1]=-a/K;P[3*i+2]=b/K;const l=Math.hypot(e,f,h)||1;N[3*i]=-s*h/l;N[3*i+1]=-e/l;N[3*i+2]=f/l;
   }
   g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();
  };
  mesh.shape('rest');return mesh;
 }
 return {hand,poses,bones,poseOf};
})();
