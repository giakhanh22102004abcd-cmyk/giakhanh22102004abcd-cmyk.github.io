/* Hands. The skin is the generic hand of the W3C Immersive Web group (assets/hand.json, MIT licence, see
   hand-LICENSE.txt beside it): the shape of a real hand, with the joints in it. Here it is made finer, gets nails and
   the colours of skin, and is bent into the poses of the films. Lengths are in metres. a runs from the wrist to the
   fingers, b towards the thumb, c out of the palm. The model is a left hand, the right one is its mirror image. */
const HAND=(()=>{
 const add=(p,q,k=1)=>[p[0]+q[0]*k,p[1]+q[1]*k,p[2]+q[2]*k],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],unit=p=>{const l=Math.hypot(...p)||1;return [p[0]/l,p[1]/l,p[2]/l]},less=(p,d)=>unit(add(p,d,-dot(p,d))),R=PI/180;
 // The joints of the model: knuckle, middle joint, end joint, tip; for the thumb its root, two joints and the tip.
 const JOINTS=[
  [[.09201,.02914,-.00071],[.13377,.02761,.00253],[.15793,.02628,.00474],[.18048,.02379,.00355]],
  [[.09166,.00731,-.00548],[.13813,.00295,-.001],[.16537,-.0001,.00177],[.18987,-.00339,-.00032]],
  [[.08471,-.01188,-.00149],[.12633,-.02118,.00286],[.1519,-.02761,.00614],[.17493,-.0322,.00767]],
  [[.07391,-.02954,.00579],[.10742,-.03678,.01009],[.12642,-.04337,.01295],[.14718,-.04874,.01437]],
  [[.03597,.03103,.01551],[.05923,.04979,.02755],[.08314,.0725,.03569],[.09738,.09079,.04435]]];
 // Where the soft side of every finger looks. The little finger closes towards the ball of the thumb.
 const SOFT=[[-.084,-.06,.995],[-.1,.021,.995],[-.085,.12,.989],[-.082,.254,.964]],THUMBSOFT=[[.441,-.851,.284],[.519,-.745,.419],[.677,-.668,.311]];
 const FINGERS=JOINTS.map((q,i)=>{const d=q.slice(1).map((p,k)=>add(p,q[k],-1)),len=d.map(p=>Math.hypot(...p)),dir=d.map(unit);if(i===4)return {at:q[0],len,dir};
  const along=unit([dir[0][0],dir[0][1],0]),side=less(unit(cross(SOFT[i],dir[0])),along);return {at:q[0],len,dir,along,side}});
 // The bones of the model as it lies: where each begins, where it points, its side towards the thumb and its soft side.
 const LYING=FINGERS.flatMap((q,i)=>q.dir.map((d,k)=>{const side=i<4?less(q.side,d):unit(cross(less(THUMBSOFT[k],d),d));return [JOINTS[i][k],d,side,cross(d,side)]}));
 /* The joints for a pose. f: for every finger the bend of its three joints, and how far it is spread. t: where the ball
    of the thumb points, sideways and out of the palm, and the bend of its two joints. All in degrees. */
 function bones({f,t}){
  const out=FINGERS.slice(0,4).map((q,i)=>{const [m,p,d,o=0]=f[i],c=cos(o*R),s=sin(o*R),spin=v=>[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]],along=spin(q.along),side=spin(q.side),soft=cross(along,side);let at=q.at,bend=0;
   return [m,p,d].map((x,k)=>{bend+=x*R;const dir=add([along[0]*cos(bend),along[1]*cos(bend),along[2]*cos(bend)],soft,sin(bend)),bone={from:at,dir,side,palm:cross(dir,side),len:q.len[k]};at=add(at,dir,q.len[k]);bone.to=at;return bone})});
  {const {az,el,m,i,turn=0,down=0}=t,q=FINGERS[4];let dir=unit([cos(el*R)*cos(az*R),cos(el*R)*sin(az*R),sin(el*R)]);
   // The thumb bends across the palm, and with down it comes to rest on what lies there.
   let palm=less([mix(.441,.30,down),mix(-.851,-.35,down)+.5*sin(turn*R),mix(.284,-.88,down)],dir);const side=cross(palm,dir);let at=q.at;
   out.push([0,m,i].map((x,k)=>{const c=cos(x*R),s=sin(x*R),d=unit(add([dir[0]*c,dir[1]*c,dir[2]*c],palm,s));palm=unit(add([palm[0]*c,palm[1]*c,palm[2]*c],dir,-s));dir=d;const bone={from:at,dir,side,palm,len:q.len[k]};at=add(at,dir,q.len[k]);bone.to=at;return bone}));}
  return out;
 }
 /* The model is made finer: every triangle becomes four, and the new points are rounded off as on a real surface (the
    rule of Loop). What belongs to a point, its place and its bones, is mixed in the same way. */
 function finer(P,wide,F){
  const n=P.length/wide,edges=new Map(),key=(a,b)=>a<b?a*65536+b:b*65536+a;let count=0;
  for(let t=0;t<F.length;t+=3)for(let k=0;k<3;k++){const a=F[t+k],b=F[t+(k+1)%3],c=F[t+(k+2)%3],e=edges.get(key(a,b));if(e)e.push(c);else edges.set(key(a,b),[n+count++,a,b,c])}
  const Q=new Float64Array((n+count)*wide),near=Array.from({length:n},()=>[]),rim=new Map();
  for(const [,a,b,,d] of edges.values()){near[a].push(b);near[b].push(a);if(d===undefined)for(const [x,y] of [[a,b],[b,a]])rim.set(x,[...rim.get(x)||[],y])}
  const mixInto=(o,list)=>{for(const [i,k] of list)for(let c=0;c<wide;c++)Q[o*wide+c]+=k*P[i*wide+c]};
  for(let i=0;i<n;i++){const r=rim.get(i);if(r)mixInto(i,[[i,.75],[r[0],.125],[r[1],.125]]);else{const m=near[i].length,b=m>3?3/(8*m):3/16;mixInto(i,[[i,1-m*b],...near[i].map(j=>[j,b])])}}
  for(const [o,a,b,c,d] of edges.values())mixInto(o,d===undefined?[[a,.5],[b,.5]]:[[a,.375],[b,.375],[c,.125],[d,.125]]);
  const G=[];for(let t=0;t<F.length;t+=3){const [a,b,c]=[F[t],F[t+1],F[t+2]],[x,y,z]=[[a,b],[b,c],[c,a]].map(e=>edges.get(key(...e))[0]);G.push(a,x,z,b,y,x,c,z,y,x,y,z)}
  return [Q,G];
 }
 const normalsOf=(P,F,N=new Float32Array(P.length))=>{N.fill(0);for(let t=0;t<F.length;t+=3){const a=F[t]*3,b=F[t+1]*3,c=F[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const i of [a,b,c]){N[i]+=x;N[i+1]+=y;N[i+2]+=z}}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N};
 /* Along which finger a point lies, and how far from its knuckle. On the palm: the finger whose bone runs under it. */
 function follow(p,w){
  let i=0,most=0;for(let k=0;k<5;k++){const sum=w[1+3*k]+w[2+3*k]+w[3+3*k];if(sum>most){most=sum;i=k}}
  if(most<.35){let best=9;for(let k=0;k<4;k++){const q=FINGERS[k],u=clamp(p[0]/q.at[0],.1,1),d=abs(p[1]-q.at[1]*mix(.55,1,u));if(d<best){best=d;i=k}}return {i,s:min(0,dot(add(p,FINGERS[i].at,-1),FINGERS[i].along))}}
  let best=1e9,s=0,run=0;FINGERS[i].dir.forEach((d,k)=>{const u=add(p,JOINTS[i][k],-1),raw=dot(u,d),l=FINGERS[i].len[k],t=k===0?min(l,raw):k===2?max(0,raw):clamp(raw,0,l),far=Math.hypot(...add(u,d,-t));if(far<best){best=far;s=run+t}run+=l});
  return {i,s};
 }
 let model=null,file=null;
 const load=async()=>{file||=await(await fetch('/assets/hand.json')).json()};
 function make(times=1){
  const W=19,n0=file.points.length/3;let P=new Float64Array(n0*W),F=file.faces;
  for(let i=0;i<n0;i++){for(let c=0;c<3;c++)P[i*W+c]=file.points[3*i+c]*file.unit;const b=file.bind[i];for(let k=0;k<b.length;k+=2)P[i*W+3+b[k]]=b[k+1]/100}
  // Rounding makes the hand a little smaller. The corners are moved out beforehand by as much.
  {const was=P.slice();for(let r=0;r<2;r++){const [Q]=finer(P,W,F);for(let i=0;i<n0;i++)for(let c=0;c<3;c++)P[i*W+c]+=.7*(was[i*W+c]-Q[i*W+c])}}
  for(let r=0;r<times;r++)[P,F]=finer(P,W,F);
  const n=P.length/W,place=new Float32Array(n*3),pos=[],paint=[],mark=[],inner=[],bind=[];for(let i=0;i<n;i++)for(let c=0;c<3;c++)place[3*i+c]=P[i*W+c];
  // The end of the wrist takes on the oval of the forearm and sinks into it, so that the two skins meet without a step.
  for(let i=0;i<n;i++){const x=place[3*i],w=S(-.008,-.036,x);if(w>0){const y=place[3*i+1],z=place[3*i+2],l=Math.hypot(y/.0284,z/.0189)||1,k=mix(1.012,.955,S(-.036,-.053,x))/l;place[3*i+1]=mix(y,y*k,w);place[3*i+2]=mix(z,z*k,w)}}
  const N=normalsOf(place,F);
  for(let i=0;i<n;i++){
   const p=[place[3*i],place[3*i+1],place[3*i+2]],nz=N[3*i+2],w=P.subarray(i*W+3,i*W+W),q=follow(p,w);pos.push(p);
   /* A point goes with its bones. Between two of them stands a third that is bent half as far: without it a bent
      finger would grow thin at its joint. 0 is the palm, 1+3i+k the bone k of finger i, 16+3i+k the half way to it. */
   const own=[...w],list=[],roots=own[1]+own[4]+own[7]+own[10]+own[13]||1,all=own.reduce((a,b)=>a+b,0)||1,wrist=own[0];
   for(let f=0;f<5;f++)for(let k=2;k>=0;k--){const c=1+3*f+k,part=k?own[c-1]:wrist*own[c]/roots,h=min(part,own[c]);if(h<.002)continue;own[c]-=h;if(k)own[c-1]-=h;else own[0]-=h;list.push([16+3*f+k,2*h/all])}
   own.forEach((x,k)=>{if(x/all>.002)list.push([k,x/all])});bind.push(list);
   // Redder over the joints and at the tips, paler in the palm, a little darker in the folds.
   const finger=FINGERS[q.i],l0=finger.len[0],l1=l0+finger.len[1],l2=l1+finger.len[2],inside=S(-.2,.7,nz),joint=exp(-(((q.s-l0)/.0055)**2))+.8*exp(-(((q.s-l1)/.0045)**2))+(q.i<4?.7*exp(-((q.s/.0075)**2)):0),tip=S(l2-.014,l2+.001,q.s),red=.35*joint*(1-inside)+.55*tip+.18*inside,fold=inside*(.55*exp(-(((q.s-l0)/.0016)**2))+.5*exp(-(((q.s-l1)/.0015)**2)));
   // How far each joint of the finger is along it, and whether this is the back or the inside: the creases are drawn from it.
   mark.push([q.i<4?q.s:.05,q.s-l0,q.s-l1,q.i===4&&q.s<.02?0:(q.i<4?1:.8)*S(.004,.016,q.s+(q.i<4?.012:0))*(q.i<4?1:S(.020,.034,q.s))]);inner.push(-nz);
   const light=mix(1,.97,S(-.030,.020,p[0]))+.10*inside*S(-.02,.05,p[0])-.05*joint*(1-inside)-.16*fold+.025*sin(p[0]*410)*sin(p[1]*530+1)+.02*sin(p[0]*1100+p[2]*900),own2=S(-.040,-.012,p[0]); // the wrist has the colour of the arm
   paint.push([1.05,.87,.85].map((c,i)=>mix(1,light*(1+(c-1)*red),own2)));
  }
  // Nails: a curved plate on the back of every last bone, laid on the skin that a ray from the bone meets there.
  const skin=n,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(place,3));g.setIndex(F);const hit=raysOf(new T.Mesh(g)),index=[...F],own=[];
  FINGERS.forEach((q,i)=>{const [from,dir,side,palm]=LYING[3*i+2],w=i===4?.0068:[.0053,.0057,.0053,.0044][i],l=i===4?.0142:[.0108,.0114,.0108,.0090][i],back=[-palm[0],-palm[1],-palm[2]],M=10,first=pos.length,mid=q.len[2]-.0016-l/2;
   for(let v=0;v<=M;v++)for(let u=0;u<=M;u++){
    let x=u/M*2-1,y=v/M*2-1;const r=max(abs(x),abs(y)),e=r?r/((abs(x)**3.4+abs(y)**3.4)**(1/3.4)):1;x*=e;y*=e;
    // From above, a ray finds the skin; the plate lies a little higher in the middle and sinks into it at its rim.
    const o=add(add(from,dir,mid+y*l*.5),side,x*w*.55),way=unit(add([back[0]*1,back[1],back[2]],side,x*.52)),far=min(...hit(v3(...o),v3(...way)),.02);
    let p=add(o,way,far<.02?far:.006);p=add(p,back,.00042-.00080*S(.72,1,r)+(y>0?-.0003*y*y:0)+(i===4?.0002:0));
    pos.push(p);own.push(unit(add(add([0,0,0],back),add(add([0,0,0],side,x*.62),dir,.18*y))));bind.push([[3+3*i,1]]);mark.push([.05,.05,.05,-1-r]);inner.push(0);paint.push(y>.84?[1.44,1.46,1.42]:y<-.52&&abs(x)<.72?[1.30,1.18,1.15]:[1.20,.94,.92]);
   }
   for(let v=0;v<M;v++)for(let u=0;u<M;u++){const a=first+v*(M+1)+u,b=a+1,c=a+M+1,d=c+1;index.push(a,b,c,b,d,c)}
  });
  return {pos,index,faces:F,skin,own,paint,bind,mark,inner};
 }
 /* Poses. Fingers from the index to the little one: knuckle, middle joint, end joint, spread. */
 const poses={
  rest:{f:[[16,24,12],[20,30,15],[24,34,17],[28,36,18]],t:{az:30,el:27,m:16,i:18}},
  open:{f:[[4,10,5,2],[5,11,6],[7,13,7],[9,15,8,-3]],t:{az:46,el:14,m:6,i:6}},
  fist:{f:[[62,86,42],[66,88,44],[70,88,44],[72,86,44]],t:{az:26,el:42,m:38,i:42}},
  // A phone lies between the ball of the thumb and the tips of the fingers, whose pads touch its edge. The angles are
  // worked out for a phone at INPALM and a tablet at ATEDGE in man.js, so that nothing hovers and nothing goes through.
  phone:{f:[[8,56,34,3],[9,76,46.5],[10,75,46],[9,56,34,-3]],t:{az:59.5,el:46.4,m:42.4,i:32.1,turn:-3.7,down:.91}},
  swipe:{f:[[8,56,34,3],[9,76,46.5],[10,75,46],[9,56,34,-3]],t:{az:71.8,el:29.1,m:45.8,i:52.6,turn:16.2,down:.36}},
  side:{f:[[8,56,34,3],[9,76,46.5],[10,75,46],[9,56,34,-3]],t:{az:77.2,el:20.6,m:25.7,i:25,turn:6.3,down:.48}},
  tablet:{f:[[8,13.6,8,4],[8,15,9],[8,12.6,8],[12,23,14,-4]],t:{az:65.1,el:43.6,m:32.1,i:46.4,turn:16.8,down:.92}},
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
 // The turn and the shift that bring a bone from where it lies in the model to where it is in a pose.
 const moved=([from,d,b,c],q)=>{const M=[0,1,2].map(r=>[0,1,2].map(k=>q.dir[r]*d[k]+q.side[r]*b[k]+q.palm[r]*c[k]));return {M,from,to:q.from}};
 const shiftOf=({M,from,to})=>[0,1,2].map(r=>to[r]-M[r][0]*from[0]-M[r][1]*from[1]-M[r][2]*from[2]),SAME=[[1,0,0],[0,1,0],[0,0,1]];
 // Half way between two turns: the mean of both, made square again.
 const half=(A,B)=>{const x=unit([0,1,2].map(r=>A[r][0]+B[r][0])),y=less([0,1,2].map(r=>A[r][1]+B[r][1]),x),z=cross(x,y);return [0,1,2].map(r=>[x[r],y[r],z[r]])};
 /* A hand for one arm: s is 1 for the left one. The group's own frame: fingers down -y, thumb to z, the palm to -s x. */
 function hand(s,material,K,sleeve=false){
  model||=make();const {pos,index,faces,skin,own,paint,bind,mark,inner}=model,n=pos.length,g=new T.BufferGeometry(),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),at=new Float64Array(n*3);
  paint.forEach((c,i)=>C.set(c,i*3));g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));
  g.setAttribute('rest',new T.BufferAttribute(new Float32Array(pos.flat()),3));g.setAttribute('mark',new T.BufferAttribute(new Float32Array(mark.flat()),4));g.setAttribute('inner',new T.BufferAttribute(new Float32Array(inner),1));
  const flip=[];for(let i=0;i<index.length;i+=3)s>0?flip.push(index[i],index[i+1],index[i+2]):flip.push(index[i],index[i+2],index[i+1]);g.setIndex(flip);
  const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.userData.s=s;let last='';const round=new Float32Array(skin*3);
  // arm: the way of the forearm, seen from the hand (a, b, c). The skin of the wrist goes with it, so that a bent wrist has no step.
  // spin: how far the hand is turned round the forearm. The end of the wrist stays behind with the arm.
  mesh.shape=(say,arm=[1,0,0],spin=0)=>{
   const key=JSON.stringify([say,arm.map(x=>Math.round(x*500)),Math.round(spin*200)]);if(key===last)return;last=key;
   const way=mesh.userData.way=unit(arm),turnBy=Math.acos(clamp(way[0],-1,1)),axis=turnBy>.004?unit([0,-way[2],way[1]]):[0,1,0];
   const now=bones(poseOf(say)).flat(),turn=[{M:SAME,o:[0,0,0]}],halves=[];
   now.forEach((q,i)=>{const own=moved(LYING[i],q),before=i%3?turn[i].M:SAME,k=half(before,own.M),bent=Math.acos(clamp((before[0][0]*own.M[0][0]+before[1][0]*own.M[1][0]+before[2][0]*own.M[2][0]+before[0][1]*own.M[0][1]+before[1][1]*own.M[1][1]+before[2][1]*own.M[2][1]+before[0][2]*own.M[0][2]+before[1][2]*own.M[1][2]+before[2][2]*own.M[2][2]-1)/2,-1,1));turn.push({M:own.M,o:shiftOf(own)});
    // A bent joint stands out a little on the back of the finger.
    const o=shiftOf({M:k,from:own.from,to:own.to}),b=LYING[i][3],out=-(i<12?.0016:.0008)*S(.3,1.5,bent);halves.push({M:k,o:o.map((x,r)=>x+out*(k[r][0]*b[0]+k[r][1]*b[1]+k[r][2]*b[2]))})});
   turn.push(...halves);
   for(let i=0;i<n;i++){
    const [x,y,z]=pos[i],nail=i>=skin,[u,v,w]=nail?own[i-skin]:[0,0,0];let a=0,b=0,c=0,e=0,f=0,h=0;
    for(const [k,m] of bind[i]){if(!k){a+=m*x;b+=m*y;c+=m*z;continue}const {M,o}=turn[k];a+=m*(M[0][0]*x+M[0][1]*y+M[0][2]*z+o[0]);b+=m*(M[1][0]*x+M[1][1]*y+M[1][2]*z+o[1]);c+=m*(M[2][0]*x+M[2][1]*y+M[2][2]*z+o[2]);if(nail){e+=m*(M[0][0]*u+M[0][1]*v+M[0][2]*w);f+=m*(M[1][0]*u+M[1][1]*v+M[1][2]*w);h+=m*(M[2][0]*u+M[2][1]*v+M[2][2]*w)}}
    // Under a sleeve the wrist is drawn in a little, so that it does not come through the cloth.
    if(sleeve&&x<.008){const q=1-.27*S(.008,-.020,x);b*=q;c*=q}
    if(spin&&x<-.002){const q=-s*spin*S(-.002,-.046,x),C0=cos(q),S0=sin(q);[b,c]=[b*C0-c*S0,b*S0+c*C0]}
    if(x<.016&&turnBy>.004){const q=turnBy*S(.014,-.026,x),C1=cos(q),S1=sin(q),V1=1-C1,[,j,k]=axis,d=j*b+k*c;[a,b,c]=[a*C1+(j*c-k*b)*S1,b*C1+k*a*S1+j*d*V1,c*C1-j*a*S1+k*d*V1]}
    at[3*i]=a;at[3*i+1]=b;at[3*i+2]=c;if(nail){N[3*i]=-s*h;N[3*i+1]=-e;N[3*i+2]=f}
    P[3*i]=-s*c/K;P[3*i+1]=-a/K;P[3*i+2]=b/K;
   }
   normalsOf(at.subarray(0,skin*3),faces,round);for(let i=0;i<skin;i++){N[3*i]=-s*round[3*i+2];N[3*i+1]=-round[3*i];N[3*i+2]=round[3*i+1]}
   g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();
  };
  mesh.shape('rest');return mesh;
 }
 /* Skin from close by: fine lines, creases over the joints and inside them, blotches of blood under it, nails that
    shine. It is drawn from the place on the resting hand, so that it moves along with the fingers.
    What is finer than a point of the picture is left out. On an arm there
    are no joints, and the place comes from the way along and round it. The skin of the hand ends in that of the arm;
    under a sleeve it ends sooner, by cut millimetres. */
 /* Chance numbers for the grain of the skin, in a picture: worked out in the material itself they kept the graphics card
    busy for most of a second before the first hand could be shown. The second channel is the layer above the first. */
 let dice=null;const grains=()=>{if(dice)return dice;const n=256,a=new Uint8Array(n*n),d=new Uint8Array(2*n*n);let r=20261228;for(let i=0;i<n*n;i++){r=(Math.imul(r,1664525)+1013904223)>>>0;a[i]=r>>>24}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;d[2*i]=a[i];d[2*i+1]=a[((y+239)&255)*n+((x+37)&255)]}
  dice=new T.DataTexture(d,n,n,T.RGFormat);dice.wrapS=dice.wrapT=T.RepeatWrapping;dice.magFilter=dice.minFilter=T.LinearFilter;dice.needsUpdate=true;return dice};
 const alive=(m,arm=0,cut=0)=>{if(!arm)m.transparent=true;m.onBeforeCompile=q=>{q.uniforms.grains={value:grains()};
  q.vertexShader=(arm?'':'attribute vec3 rest;attribute vec4 mark;attribute float inner;')+'varying vec3 vRest;varying vec4 vMark;varying float vInner;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(arm?`vRest=vec3(-50.-uv.y*${arm.toFixed(1)},38.*cos(uv.x*6.2831853),30.*sin(uv.x*6.2831853));vMark=vec4(50.,50.,50.,0.);vInner=0.;`:'vRest=rest*1000.;vMark=vec4(mark.xyz*1000.,mark.w);vInner=inner;'));
  q.fragmentShader=`varying vec3 vRest;varying vec4 vMark;varying float vInner;
uniform sampler2D grains;
float noise3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 q=textureLod(grains,(i.xy+vec2(37.,239.)*i.z+f.xy+.5)/256.,0.).rg;return mix(q.x,q.y,f.z);}
float bell(float x,float w){x/=w;return exp(-x*x);}
float wrinkle(float d,float side,float w){d=abs(d+w);return side>0.?.62*bell(d,.62)+.66*bell(d-2.1,.60)+.42*bell(d-4.3,.66)+.18*bell(d-6.4,.7):.95*bell(d,.70)+.34*bell(d-1.9,.55);}
// The fine lines that divide the skin into small fields: 0 on a line.
float web(vec3 p){return min(abs(2.*noise3(p)-1.),1.1*abs(2.*noise3(p.yzx*1.7+5.)-1.));}
`+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float nail=step(vMark.w,-.5),side=vInner,much=max(0.,vMark.w)*smoothstep(.05,.55,abs(side)),w=1.7*(noise3(vRest*.30)-.5)+.25*sin(vRest.y*.9+vRest.z),grain=length(fwidth(vRest));
float crease=(1.-smoothstep(.9,2.4,grain))*much*(.55+.8*noise3(vRest*vec3(.5,.35,.5)))*min(1.,(side>0.?.24:.85)*wrinkle(vMark.x,side,w)+wrinkle(vMark.y,side,w)+(side>0.?.55:.8)*wrinkle(vMark.z,side,w));
// Inside the hand: the long line round the ball of the thumb, and the lines across the wrist.
float palm=smoothstep(.10,.50,-side)*(1.-nail),long2=clamp((vRest.x-4.)/74.,0.,1.);
crease=min(1.,crease+(1.-smoothstep(.9,2.4,grain))*palm*(.45+.8*noise3(vRest*.22+4.))*(.60*bell(vRest.y-(1.+25.*pow(long2,1.8))-1.5*w,.75)*smoothstep(12.,24.,vRest.x)*step(vRest.x,76.)+.50*bell(vRest.x+1.-1.2*w+.02*vRest.y*vRest.y*.4,.62)+.30*bell(vRest.x+5.6-w,.6)));
float seen=1.-smoothstep(.35,.95,grain),cell=0.,patchy=noise3(vRest*.42+7.)-.5;if(seen>.02&&nail<.5){cell=1.-smoothstep(.0,.17,web(vRest*vec3(1.05,.86,.86)));cell*=seen*(.5+.5*smoothstep(-.3,.3,side))*(.6+1.6*max(0.,patchy));}
float fine=seen*((noise3(vRest*vec3(1.5,2.6,2.6))-.5)+.6*(noise3(vRest*vec3(3.4,5.2,5.2))-.5)),blood=noise3(vRest*.075)*.6+noise3(vRest*.19)*.4-.5;
// The back of the hand: the tendons that run to the four knuckles, a few veins between them, redder joints and finger tips.
float back=smoothstep(.15,.65,side)*(1.-nail),run=clamp((vRest.x-6.)/84.,0.,1.),field=back*smoothstep(8.,30.,vRest.x)*(1.-smoothstep(74.,92.,vRest.x));
float cords=0.;for(int i=0;i<4;i++){float k=float(i),end=k<.5?29.:k<1.5?8.5:k<2.5?-12.:-30.5;cords=max(cords,bell(vRest.y-mix(end*.34,end,run),2.5));}
float vein=bell(noise3(vRest*vec3(.040,.066,.05)+vec3(3.1,1.7,.4))-.5,.050)*(.35+.65*smoothstep(.35,.6,noise3(vRest*.022+9.)))*mix(field,.55*smoothstep(-.2,.6,side+.4),smoothstep(-8.,-46.,vRest.x));
float joint=(1.-nail)*max(back*.8*bell(vMark.y+1.,6.5),max(back*.6*bell(vMark.z,4.5),back*.5*bell(vMark.x,8.)))*step(vMark.x,49.),tip=(1.-nail)*smoothstep(7.,17.,vMark.z)*step(vMark.z,40.);
float skinHigh=(1.-nail)*(.000028*fine-.000030*cell-(side>0.?.00026:.00016)*crease+.00030*cords*field+.00014*vein),rim=nail*smoothstep(1.64,1.88,-vMark.w);
diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.34,.29),(1.-nail)*crease*(side>0.?.66:.72))*mix(vec3(1.),vec3(.80,.72,.68),.26*cell)*(1.+(1.-nail)*(.085*fine+vec3(.06,-.30,-.30)*blood+vec3(.02,-.10,-.13)*patchy))*mix(vec3(1.),vec3(.62,.44,.39),rim)*mix(vec3(1.),vec3(.80,.91,.98),.62*vein)*mix(vec3(1.),vec3(.96,.76,.70),.55*joint+.36*tip);`+(arm?'':'diffuseColor.a*=smoothstep('+(cut-51).toFixed(1)+','+(cut-39).toFixed(1)+',vRest.x);'))
  .replace('#include <normal_fragment_maps>',`vec3 sp=-vViewPosition,sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(max(abs(dt),.7*length(cross(sx,sy)))*normal-sign(dt)*(clamp(dFdx(skinHigh),-6e-5,6e-5)*r1+clamp(dFdy(skinHigh),-6e-5,6e-5)*r2));`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor-.10+.20*fine+.12*cell+.10*patchy,.20,nail);`)
  // Light goes a little way through skin: where it fades into shade the skin glows red.
  .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','reflectedLight.directDiffuse+=saturate((dot(geometryNormal,directLight.direction)+vec3(.20,.09,.06))/vec3(1.20,1.09,1.06))*directLight.color*BRDF_Lambert(material.diffuseColor);'))};m.customProgramCacheKey=()=>'skin4'+(arm||0)+'|'+cut;return m};
 return {load,hand,poses,bones,poseOf,alive};
})();
