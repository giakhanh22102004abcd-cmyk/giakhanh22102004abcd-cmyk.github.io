/* An illustrated journey from hive to beekeeper. Sound and report are synthetic. */
window.buildHiveModel = function (T) {
  'use strict';
  const group = new T.Group(), bee = new T.Group();
  const {PI,sin,cos,pow,sqrt,abs} = Math, tau=PI*2;
  let seed=15263;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const color=hex=>new T.Color(hex);
  const tint=(c,f)=>c.clone().multiplyScalar(f);
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  // The site's reduced Three.js bundle only exports a subset of primitives.
  // Batch the static parts by material instead of creating one mesh per hair.
  function batch(){
    const xyz=[],rgb=[],indices=[];
    function point(p,c){
      xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);
      return xyz.length/3-1;
    }
    function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
    function surface(n,m,at){
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
        const k=point(...at(i/n,j/m));
        if(i&&j)quad(k-m-2,k-m-1,k,k-1);
      }
    }
    function mount(parent,material,dynamic=false){
      const g=new T.PlaneGeometry(),Attribute=g.attributes.position.constructor;
      g.deleteAttribute('uv');g.deleteAttribute('normal');
      g.setAttribute('position',new Attribute(new Float32Array(xyz),3));
      g.setAttribute('color',new Attribute(new Float32Array(rgb),3));
      g.setIndex(indices);if(!material.isMeshBasicMaterial)g.computeVertexNormals();
      const mesh=new T.Mesh(g,material);
      if(dynamic)mesh.frustumCulled=false;
      parent.add(mesh);return mesh;
    }
    return {surface,point,quad,indices,mount};
  }
  const body=batch(),eyes=batch(),hair=batch();
  const black=color(0x261a11), gold=color(0xe1a851), honey=color(0xf5bf64);
  function egg(b,p,r,c,slant=0,n=16,m=20){
    function at(t,a){
      const u=-cos(t*PI),w=sin(t*PI)*(r.x>.7 ? (1-.157*u)*(.974+.026*cos(PI*u*5.72)) : 1);
      return v(p.x+r.x*u,p.y+r.y*w*cos(a)+u*slant,p.z+r.z*w*sin(a));
    }
    b.surface(n,m,(t,a)=>[at(t,a*tau),typeof c==='function'?c(t,a*tau):c]);
    return at;
  }
  function tube(b,points,radii,c,count=7){
    let axis=v(0,0,1);
    const rings=points.map((p,i)=>{
      const tangent=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      if(abs(axis.dot(tangent))>.98)axis=v(0,1,0);
      const normal=axis.clone().cross(tangent).normalize();
      axis=tangent.clone().cross(normal).normalize();
      return [normal,axis];
    });
    b.surface(points.length-1,count,(t,u)=>{
      const i=Math.round(t*(points.length-1)),[normal,side]=rings[i],r=radii[i];
      return [points[i].clone().addScaledVector(normal,r*cos(tau*u)).addScaledVector(side,r*sin(tau*u)),c];
    });
  }
  function fuzz(at,p,r,n,length,shade,slope=0){
    for(let i=0;i<n;i++){
      const t=Math.acos(1-2*random())/PI,a=tau*random();
      const q=at(t,a),normal=q.clone().sub(p);
      normal.y-=slope*normal.x/r.x;
      normal.set(normal.x/(r.x*r.x),normal.y/(r.y*r.y),normal.z/(r.z*r.z)).normalize();
      const tip=q.clone().addScaledVector(normal,length*(.3+.8*random()));
      tip.x+=length*(.25+.45*random());tip.y+=length*(random()-.54);
      const side=v(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(.0078);
      const pigment=tint(shade(t,a),(.445+.635*random())*(.85+.35*normal.y));
      const start=hair.point(q.clone().sub(side),tint(pigment,.53));
      hair.point(q.clone().add(side),pigment);hair.point(tip,tint(pigment,1.13));
      hair.indices.push(start,start+1,start+2);
    }
  }
  // Dark chitin head, golden thorax and six softly ridged abdominal segments.
  const head=v(-.83,.135,0),hr=v(.33,.35,.35);
  const thorax=v(-.22,.21,0),tr=v(.47,.425,.406);
  const abdomen=v(.695,.055,0),ar=v(.749,.353,.346);
  const crown=egg(body,head,hr,black,.055);
  const chest=egg(body,thorax,tr,(t,a)=>tint(gold,.64+.24*cos(a)));
  const band=t=>{const u=(1-cos(PI*t))*.5;return u>.867||((u*5.4+.11)%1)>(.708-.37*u)};
  const belly=egg(body,abdomen,ar,(t,a)=>tint(band(t)?black:gold,.73+.225*cos(a)+.071*sin(32*t)),-.17,74,19);
  fuzz(crown,head,hr,490,.041,()=>random()<.4?gold:black,.055);
  fuzz(chest,thorax,tr,3380,.108,()=>random()<.22?color(0x704522):honey);
  fuzz(belly,abdomen,ar,1940,.041,(t)=>band(t)?color(0x433329):color(0xf6b456),-.17);
  for(const s of [-1,1]){
    egg(eyes,v(-.94,.17,.26*s),v(.169,.257,.116),(t,a)=>tint(color(0x282116),.592+.24*cos(a*11)*sin(t*21)),.048);
    egg(eyes,v(-1.006,.282,.353*s),v(.027,.034,.012),color(0xffecd4));
    const antenna=[v(-1.08,.28,.104*s),v(-1.22,.445,.173*s),v(-1.37,.472,.262*s),v(-1.52,.373,.35*s)];
    tube(body,antenna,[.023,.021,.014,.009],black);
    egg(body,antenna[3],v(.033,.017,.018),black,.014,6,8);
    tube(body,[v(-1.04,-.035,.062*s),v(-1.16,-.148,.061*s),v(-1.18,-.247,0)],[.054,.037,.008],black);
    // Coxa, femur, tibia, segmented tarsus and a small pollen load on the hind leg.
    for(let i=0;i<3;i++){
      const j=s<0 ? .13 : 0;
      const leg=[
        [[-.52,-.02,.19],[-.67,-.193,.31],[-.94,-.16,.39],[-1.05,-.50,.43],[-1.16,-.625,.47],[-1.29,-.638,.48]],
        [[-.28,-.04,.2],[-.30,-.205,.3],[-.15,-.14,.48],[-.40,-.514,.57],[-.48,-.623,.60],[-.602,-.635,.60]],
        [[-.01,-.045,.17],[.03,-.194,.29],[.29,-.097,.42],[.61,-.445,.54],[.705,-.611,.55],[.863,-.638,.58]]
      ][i].map(([x,y,z])=>v(x+j,y,s*z));
      tube(body,leg,[.063,.054,.044,.032,.022,.008],black);
      for(const k of [2,3]){
        const p=leg[k-1],q=leg[k];
        tube(body,[p,p.clone().lerp(q,.45),q],[.035,i===2 ? .082 : .055,.032],color(0x472815));
      }
      if(i===2)egg(body,v(.477+j,-.309,.517*s),v(.139,.106,.094),color(0xef9d28),-.076,10,12);
    }
  }
  // Slightly cambered membrane with a branching venation network on each wing.

  for(const s of [-1,1]){
    const pivot=new T.Group();pivot.position.set(-.28,.53,s*.21);
    const film=batch(),veins=batch();
    for(const rear of [false,true]){
      const pt=(u,t)=>{
        const w=pow(Math.max(0,sin(PI*u)),.55)*(.175+.165*u)*t;
        const k=rear ? .78 : 1;
        return v((1.59*u-w*.45)*k,(.73*u+w+.08*sin(PI*u))*k-(rear ? .18*u : 0),s*(.46*u-.38*w+.048*sin(PI*t)));
      };
      film.surface(28,8,(u,t)=>[pt(u,t*2-1),color(0xe0e7d8)]);
      const vein=(a,b,c,d,r)=>{
        const points=Array.from({length:10},(_,i)=>pt(a+(b-a)*i/9,c+(d-c)*i/9));
        tube(veins,points,points.map(()=>r),color(0x805b35),4);
      };
      vein(0,1,1,1,.010);vein(0,1,-1,-1,.006);
      vein(.01,.95,.1,.32,.008);vein(0,.77,-.1,-.53,.006);
      for(let i=0;i<4;i++){
        const u=.25+.17*i;
        vein(u,u+.08,.17,1,.005);
        vein(u,u+.13,.2,-.95,.004);
      }
    }
    veins.mount(pivot,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62}));
    film.mount(pivot,new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.433,roughness:.21,depthWrite:false}));
    bee.add(pivot);
  }
  body.mount(bee,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.6}));
  eyes.mount(bee,new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.16,clearcoat:1}));
  hair.mount(bee,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const focus=v(0,0,0);
  const node=(parent,x=0,y=0,z=0)=>{
    const part=new T.Group();parent.add(part);part.position.set(x,y,z);return part;
  };
  const mat=(color,roughness=.52,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const flat=color=>new T.MeshBasicMaterial({color});
  function mesh(parent,geo,material,x=0,y=0,z=0){
    const o=new T.Mesh(geo,material);o.position.set(x,y,z);parent.add(o);return o;
  }
  const box=(p,w,h,d,r,m,x,y,z)=>mesh(p,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
  const drum=(p,a,b,h,m,x,y,z,n=36)=>mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);
  const disk=(p,r,d,m,x,y,z)=>{const o=drum(p,r,r,d,m,x,y,z);o.rotation.x=PI/2;return o};
  const cord=(p,points,r,m)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>v(...a))),24,r,7,false),m);
  function paint(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
    return texture;
  }
  const shade=mat(0x192528),iron=mat(0x293337,.31,.21),silver=mat(0xbcc3bd,.29,.29);
  const chalk=mat(0xfff1c9);
  const mint=flat(0x54ffce),glow=flat(0xffce44);
  // Three pine boards with different grain, knots, end-grain fingers and a
  // scoop cut into each handhold. Darkened edges simulate contact between boxes.
  const pine=(tier,side=false)=>{
    const maple=paint(640,224,(c,w,h)=>{
      const tone=c.createLinearGradient(0,0,0,h);
      for(const [p,col] of [[0,'#5b3d29'],[tier===2?.18:.058,'#c8945d'],[.48,['#e2b573','#e6bc8b','#e4bc81'][tier]],[.94,'#cc9b64'],[1,'#976336']])tone.addColorStop(p,col);
      c.fillStyle=tone;c.fillRect(0,0,w,h);
      const kx=[139,492,195][tier]+(side?88:0),ky=[82,150,164][tier],slope=(random()-.5)*.028;
      for(let i=0;i<275;i++){
        const y=i-25,dx=ky-y,a=2+random()*4;
        c.beginPath();
        for(let x=-4;x<w+8;x+=5){
          const u=(x-kx)/92,bend=dx*.67*Math.exp(-u*u-dx*dx/1930);
          c.lineTo(x,y+x*slope+a*sin(y*.043+x*.015)+1.6*sin(.061*x+y*.068)-bend+random()*.76);
        }
        c.strokeStyle=i%4?'#67402242':'#fff2bd80';c.lineWidth=.3+random()*1.6;c.stroke();
      }
      for(let i=11;i>=1;i--){
        c.beginPath();c.ellipse(kx,ky,i*3+random()*4,i*1.26,-.14,0,tau);
        c.fillStyle=i%2?'#48230934':'#efa14a22';c.fill();
        c.strokeStyle='#58351675';c.stroke();
      }
      for(let i=0;i<4200;i++){
        c.fillStyle=random()<.5?'#e9dbb84d':'#40221739';
        c.fillRect(random()*w,random()*h,random()*9,.65+random()*.73);
      }
      for(const x of [0,605])for(let i=0;i<5;i++){
        const y=i*h/5;
        if(i%2===Number(side)){
          c.fillStyle='#5f3a2066';c.fillRect(x,y,35,h/5);
          c.strokeStyle='#41250c94';c.strokeRect(x,y,35,h/5);
          for(let k=0;k<12;k++)c.fillRect(x+k*3,y,.67,h/5);
        }
        if(i%2===0){
          c.beginPath();c.arc(x+18,y+21,4,0,tau);c.fillStyle='#342f28';c.fill();
          c.beginPath();c.arc(x+18,y+20,2,0,tau);c.fillStyle='#b4a593';c.fill();
        }
      }
      const recess=c.createLinearGradient(0,66,0,119);
      for(const [p,tone] of [[0,'#291506'],[.28,'#6f3c18'],[.67,'#b98752'],[1,'#f8d59a']])recess.addColorStop(p,tone);
      c.beginPath();c.moveTo(202,66);c.quadraticCurveTo(320,62,438,66);
      c.bezierCurveTo(425,130,215,130,202,66);c.closePath();
      c.fillStyle=recess;c.fill();
      c.strokeStyle='#78431d92';c.lineWidth=2;c.stroke();
    });
    return new T.MeshStandardMaterial({map:maple,bumpMap:maple,bumpScale:.006,roughness:.83});
  };
  const hive=node(group),walnut=mat(0x715033),raw=mat(0xb4844c);
  const trim=mat(0x61422f),tin=mat(0xbcc7c2,.51,.35);
  const oak=paint(512,96,(c,w,h)=>{
    c.fillStyle='#b88955';c.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){
      c.strokeStyle=i%3?'#5c32164b':'#ffda8f69';c.beginPath();
      const y=h*random();
      c.moveTo(0,y);c.bezierCurveTo(136,y+9,420,y-6,512,y+3);c.stroke();
    }
  });
  const plank=new T.MeshStandardMaterial({map:oak,roughness:.83});
  for(const s of [-1,1]){
    for(const z of [-.446,.446])box(hive,.15,.36,.15,.008,walnut,s*.6,-.967,z);
    box(hive,.169,.108,1.34,.009,plank,.6*s,-.87,0);
    box(hive,.24,.11,1.32,.01,plank,s*.643,-.632,0);
  }
  box(hive,1.54,.105,1.66,.012,plank,0,-.736,.17);
  box(hive,1.34,.148,1.04,.003,flat(0x120e09),0,-.616,-.038);
  box(hive,1.479,1.366,1.296,.004,trim,0,.09,0);
  for(let i=0;i<3;i++){
    const front=pine(i),side=pine(i,true);
    box(hive,1.50,.454,1.33,.012,[side,side,raw,trim,front,front],0,-.346+.46*i,0);
  }
  // A lipped, galvanized telescoping cover and the thin rim of the inner cover.
  box(hive,1.578,.073,1.367,.009,walnut,0,.837,0);
  box(hive,1.622,.129,1.437,.011,plank,0,.933,0);
  box(hive,1.677,.088,1.483,.011,tin,0,1.007,0);
  box(hive,1.691,.017,1.501,.006,silver,0,.966,0);
  for(const x of [-.77,-.36,.36,.77])disk(hive,.013,.008,iron,x,1.009,.744);
  const field=node(hive,.588,-1.252,.201);
  const turf=batch(),leaf=batch(),buds=batch();
  // Tapered curved blades with brighter leaf tips and a shadow under the boxes.
  const soil=(a,r)=>.016*cos(a*5)*r+.022*sin(a*13)*r-.081*r*r;
  const length=a=>1+.054*sin(a*5)+.027*cos(a*7);
  turf.surface(13,84,(r,t)=>{
    const a=t*tau,u=r*length(a);
    return [v(u*cos(a)*2.58,soil(a,r),u*sin(a)*1.426),tint(color(0x1f331b),(.21+.32*r)*(.7+.23*cos(a)))];
  });
  for(let i=0;i<1210;i++){
    const a=tau*random(),r=sqrt(random()),u=r*length(a);
    const x=u*cos(a)*2.58,y=soil(a,r),z=u*sin(a)*1.426;
    const height=(.108+.318*random())*(.46+.54*r)*(x<.34?.69:1)*(1+.39*sin(5*a));
    const dx=.32*height*(random()-.5),dz=.37*height*(random()-.5);
    const blade=color([0x77832d,0x8ba535,0x416739,0xceba6d,0x5b9248][i%5]);
    for(let k=0;k<4;k++){
      const tilt=tau*random(),h=height*(.51+random()*.6),w=.006+random()*.008;
      leaf.surface(3,1,(f,t)=>{
        const curve=f*f*.52*h,spread=(t*2-1)*w*(1-f*f);
        return [v(x+dx*f+curve*sin(tilt)+spread*cos(tilt),y+h*f,z+dz*f+curve*cos(tilt)-spread*sin(tilt)),
          tint(blade,(.11+f*.98)*(.79+.21*cos(a)))];
      });
    }
  }
  for(let i=0;i<18;i++){
    const x=.896+.59*cos(i*.874)+random()*.38,z=.772+.51*sin(i*1.12);
    const h=.2+random()*.38,cy=h-.051;
    tube(buds,[v(x-.044,-.071,z),v(x-.04,h*.61,z),v(x,cy,z+.019)],[.007,.005,.003],color(0x79913d),4);
    for(let k=0;k<7;k++){
      const angle=k*tau/7;
      egg(buds,v(x+.023*cos(angle),cy+.017*sin(angle),z+.019+.012*sin(angle)),v(.018,.009,.009),color(0xfff4ce),.004,4,5);
    }
    egg(buds,v(x,cy,z+.031),v(.015,.014,.013),color(0xffbb29),0,5,6);
  }
  turf.mount(field,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  leaf.mount(field,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  buds.mount(field,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  // Small workers emerge from under the lower super, crossing the landing board.
  const workers=batch(),feet=batch();
  for(let i=0;i<11;i++){
    const x=-.43+(i%7)*.139+.031*random(),y=-.652,z=i<7?.574+random()*.161:.869+.05*random();
    const dir=i%2?1:-1;
    egg(workers,v(x,y,z),v(.02,.021,.044),black,0,7,9);
    for(let j=0;j<3;j++)egg(workers,v(x,y,z+dir*(j-1)*.018),v(.021,.021,.0045),gold,0,4,7);
    egg(workers,v(x,y+.004,z-.042*dir),v(.017,.017,.021),black,0,6,7);
    for(const s of [-1,1])egg(workers,v(x+s*.017,y+.021,z+.013),v(.011,.004,.03),color(0xbac4b5),0,4,6);
    egg(feet,v(x,-.68,z),v(.031,.002,.068),color(0x553416),0,4,8);
  }
  feet.mount(hive,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  workers.mount(hive,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.48}));
  // Follow three flights from the entrance into the macro foreground. Height,
  // approach and bank come from each spline. Flight yaw eases before landing.
  const returnTrip=new T.CatmullRomCurve3([
    [0,-.646,.535],[.045,-.634,.89],[.264,-.45,1.197],[.81,-.233,1.454],
    [1.315,.074,1.472],[1.644,.261,1.573],[1.732,.511,1.619],
    [1.762,.769,1.846],[1.678,.85,2.048],[1.484,.759,2.18],
    [1.375,.641,2.159],[1.294,.625,2.126],[1.076,.474,2.061],
    [.858,.355,1.976],[.643,.159,1.91],[.494,-.163,1.652],
    [.274,-.477,1.219],[.104,-.638,.892],[.018,-.642,.54]
  ].map(p=>v(...p)));
  const bees=[bee,bee.clone(),bee.clone()].map((insect,i)=>{
    hive.add(insect);
    const wings=insect.children.slice(0,2);
    // Short translucent sweeps soften the high-speed edge between wingbeats.
    if(!i)for(const wing of wings){
      const blur=wing.children[1].clone();
      blur.material=blur.material.clone();blur.material.opacity=.094;
      blur.rotation.z=-.216;wing.add(blur);
    }
    return {insect,wings,direction:v(),scale:[1,.882,.588][i]};
  });
  function fly(phase,zoom){
    bees.forEach(({insect,wings,direction,scale},i)=>{
      const rate=[2/3,1,5/3][i];
      const f=(phase*rate+[.501,.703,.398][i]+.009*sin(tau*phase*4+i))%1;
      const flight=sin(PI*f);
      const air=smooth(.061,.297,f)*(1-smooth(.751,.957,f));
      returnTrip.getPoint(f,insect.position);
      returnTrip.getTangent(f,direction);
      insect.position.x+=[.066,.174,-.246][i]+flight*(.049*sin(phase*tau*4+i)-i*.057);
      insect.position.y+=flight*(sin(phase*tau*5+i)*.032-.206*i);
      insect.position.z-=flight*.379*i;
      // At macro focus the flights skim the landing board, below the pickup.
      const near=zoom*zoom*(3-2*zoom);
      insect.position.y+=near*(-.64+(insect.position.y+.64)*.087-insect.position.y);
      insect.position.z+=near*(.62+(insect.position.z-.62)*.206-insect.position.z);
      const cast=landingShadow[i];
      cast.visible=air<.55&&abs(insect.position.x)<.637;
      if(cast.visible){
        cast.position.x=insect.position.x+.019;
        cast.material.opacity=.69*(1-smooth(.013,.44,air));
      }
      const yaw=Math.atan2(direction.z,-direction.x);
      const pitch=-.19*direction.y+.075*sin(phase*tau*3+i);
      insect.rotation.set(.182*sin(phase*tau*2+i),yaw,pitch,'YXZ');
      insect.scale.setScalar(.039+scale*.134*air*(1-.91*near));
      const beat=phase*tau*23+i;
      wings.forEach((wing,k)=>{
        wing.rotation.x=(k?1:-1)*(.54+.845*sin(beat));
        wing.rotation.z=.02+.232*cos(beat)-.358*(1-air);
        wing.rotation.y=(k?1:-1)*(.183+.234*air+.16*cos(beat+.48));
      });
    });
  }
  // The recorder is bolted to the hive. Its downward-facing capsule is
  // suspended above the flight board, with the cable clear of the entrance.
  const station=node(hive),mic=node(station,-.324,-.196,.804),receiver=node(station,.242,.077,.795);
  mic.scale.setScalar(.28);mic.rotation.z=PI;
  receiver.scale.setScalar(.276);
  const shellMat=mat(0x202526,.34,.28),rubber=mat(0x141816,.82),alloy=mat(0x9b9d96,.37,.32);
  const copper=mat(0xb87f38,.32,.26),led=flat(0x80f3b1);
  const grill=paint(768,384,(ctx,w,h)=>{
    const sheen=ctx.createLinearGradient(0,0,w,h*.12);
    for(const [stop,tone] of [[0,'#8d8b7c'],[.168,'#dfdfd5'],[.392,'#81887e'],[.491,'#ffffef'],[.62,'#96968e'],[.73,'#c8c6b2'],[.91,'#77786e'],[1,'#8d8b7c']])sheen.addColorStop(stop,tone);
    ctx.fillStyle=sheen;ctx.fillRect(0,0,w,h);
    for(let i=0;i<54;i++)for(let j=0;j<31;j++){
      const x=(i+.5*(j%2))*w/54,y=h*j/31;
      ctx.fillStyle='#eee4c6';ctx.beginPath();ctx.arc(x,y+1.4,5.7,0,tau);ctx.fill();
      ctx.fillStyle='#18201b';ctx.beginPath();ctx.arc(x,y+.2,5.9,0,tau);ctx.fill();
    }
  });
  const meshwork=new T.MeshStandardMaterial({map:grill,bumpMap:grill,bumpScale:.0019,roughness:.51,metalness:.1,emissive:0x1f211f});
  const capsule=new T.PlaneGeometry(1,1,54,24);
  const capsulePos=capsule.attributes.position;
  for(let i=0;i<=24;i++)for(let j=0;j<=54;j++){
    const u=tau*j/54,t=i/24;
    const angle=PI*.5*smoothCap(.65,t);
    const r=.297*cos(angle);
    capsulePos.setXYZ(i*55+j,r*sin(u),.231+.49*Math.min(1,t/.65)+.212*sin(angle),r*cos(u));
  }
  function smoothCap(a,x){return Math.max(0,(x-a)/(1-a))}
  capsule.computeVertexNormals();meshwork.side=T.DoubleSide;mesh(mic,capsule,meshwork);
  for(const y of [.239,.714])drum(mic,.307,.307,.023,alloy,0,y,0);
  cord(mic,[[-.3,.224,0],[-.3,.681,0],[-.245,.851,0],[0,.94,0],[.245,.851,0],[.30,.681,0],[.302,.224,0]],.017,alloy);
  drum(mic,.311,.312,.057,shellMat,0,.203,0);
  drum(mic,.305,.305,.018,copper,0,.166,0);
  drum(mic,.303,.29,.518,iron,0,-.102,0);
  drum(mic,.292,.241,.062,shellMat,0,-.392,0);
  disk(mic,.079,.029,shellMat,0,-.029,.292);
  const rec=disk(mic,.052,.036,flat(0xf02c16),0,-.029,.309);
  for(const y of [-.228,-.257,-.286,-.315])drum(mic,.299,.298,.01,shade,0,y,0);
  cord(mic,[[-.414,.015,0],[-.414,-.373,0],[-.332,-.532,0],[0,-.577,0],[.332,-.532,0],[.414,-.373,0],[.414,.015,0]],.046,alloy);
  for(const s of [-1,1]){
    drum(mic,.103,.103,.177,alloy,s*.37,-.034,0).rotation.z=PI/2;
    drum(mic,.092,.092,.045,shellMat,s*.462,-.034,0).rotation.z=PI/2;
    drum(mic,.059,.059,.048,copper,s*.483,-.034,0).rotation.z=PI/2;
  }
  // Backplate and steel saddle connect the microphone yoke to the front plank.
  box(station,.322,.252,.032,.016,iron,-.324,-.159,.682);
  box(station,.302,.221,.018,.013,alloy,-.324,-.159,.701);
  box(station,.194,.136,.105,.016,rubber,-.324,-.159,.751);
  drum(mic,.052,.046,.142,iron,0,-.492,0);
  box(station,.618,.28,.029,.012,iron,.242,.062,.681);
  box(station,.591,.248,.021,.012,tin,.242,.062,.701);
  for(const [x,y] of [[-.444,-.162],[-.204,-.162],[-.026,.063],[.51,.063]]){
    disk(station,.019,.012,iron,x,y,.718);
    disk(station,.014,.014,silver,x,y,.722);
    box(station,.019,.003,.002,0,shade,x,y,.73).rotation.z=.72;
  }
  const contact=paint(128,128,(ctx,w,h)=>{
    const falloff=ctx.createRadialGradient(64,64,4,64,64,64);
    falloff.addColorStop(0,'#1d1004f8');falloff.addColorStop(.53,'#261306c8');falloff.addColorStop(1,'#30180600');
    ctx.fillStyle=falloff;ctx.fillRect(0,0,w,h);
  });
  const shadow=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false});
  // Cast shadows follow the wood and stay behind the recording hardware.
  for(const [x,y,w,h] of [[-.305,-.227,.46,.69],[.268,.043,.837,.665]]){
    mesh(station,new T.PlaneGeometry(w,h),shadow,x,y,.675);
  }
  const wire=[[-.324,-.049,.804],[-.324,.031,.799],[-.29,.086,.78],
    [-.178,.081,.763],[-.121,-.001,.764],[-.098,-.164,.77],
    [-.024,-.246,.811],[.076,-.212,.896],[.11,-.101,.951],[.11,-.055,.932]];
  cord(station,wire,.014,rubber);
  cord(station,wire.map(([x,y])=>[x+.022,y-.022,.679]),.012,walnut);
  box(receiver,1.601,1.369,.712,.075,alloy,0,-.045,-.038);
  box(receiver,1.564,1.323,.134,.056,shellMat,0,-.035,.296);
  box(receiver,1.395,.849,.105,.032,rubber,0,.124,.343);
  for(const s of [-1,1]){

    for(const y of [-.595,.506])box(receiver,.145,.221,.736,.037,shellMat,.75*s,y,-.044);
  }
  for(const x of [-.739,.739])for(const y of [-.604,.515]){
    disk(receiver,.027,.035,alloy,x,y,.365);
    box(receiver,.035,.007,.005,0,shade,x,y,.386).rotation.z=.725;
  }
  // A real-time illustrative oscilloscope trace and scrolling frequency history.
  const trace=paint(512,282,()=>{});
  const output=trace.image.getContext('2d');
  const waterfall=paint(1024,85,(ctx,w,h)=>{
    for(let x=0;x<w;x+=2)for(let y=0;y<h;y+=2){
      const q=sin(x*.021+1.2*sin(x*.061)),mod=sin(.13*x);
      const power=.046+.133*random()+(.5+.24*mod+.11*q)*Math.exp(-(((y-60-7*q)/7)**2))
         +(.39+.27*q)*Math.exp(-(((y-35-11*q)/8)**2))+.16*abs(mod)*sin(.42*y);
      ctx.fillStyle='hsl('+(207-160*power)+',79%,'+(13+52*power)+'%)';ctx.fillRect(x,y,2,2);
    }
  });
  mesh(receiver,new T.PlaneGeometry(1.302,.735),new T.MeshBasicMaterial({map:trace}),0,.124,.402);
  function sound(t){
    const c=output;c.fillStyle='#061b22';c.fillRect(0,0,512,282);
    c.fillStyle='#18464d';
    for(let x=14;x<510;x+=48)c.fillRect(x,0,1,196);
    for(let y=8;y<186;y+=24)c.fillRect(0,y,512,1);
    c.drawImage(waterfall.image,Math.floor((t*.736%1)*512),0,512,85,0,197,512,85);
    c.beginPath();
    for(let x=0;x<512;x++){
      const u=x+t*310;
      const signal=.52*sin(.296*u+1.42*cos(.21*u))+.248*sin(.741*u)+.167*sin(1.24*u)+.118*sin(.042*u);
      const envelope=37+24*sin(.021*u)+13*cos(.043*u);
      c.lineTo(x,96+signal*envelope);
    }
    c.strokeStyle='#42eac8';c.lineWidth=6;c.stroke();
    c.strokeStyle='#d2fff2';c.lineWidth=1;c.stroke();
    c.fillStyle='#ebc059';c.fillRect((t*217)%512,8,2,274);
    trace.needsUpdate=true;
  }
  for(const x of [-.021,.481]){
    disk(receiver,.143,.091,rubber,x,-.480,.359);
    disk(receiver,.121,.107,silver,x,-.480,.371);
    disk(receiver,.107,.123,iron,x,-.48,.384);
    box(receiver,.009,.069,.016,.003,chalk,x,-.425,.445).rotation.z=.33;
  }
  for(const y of [-.333,-.258,-.183,-.108,-.033,.042])box(receiver,.011,.025,.419,.005,rubber,.802,y,-.069);
  disk(receiver,.097,.124,alloy,-.475,-.478,.35);
  disk(receiver,.072,.173,rubber,-.475,-.478,.381);
  disk(receiver,.05,.208,iron,-.475,-.478,.393);
  for(let i=0;i<3;i++)disk(receiver,.024,.014,[led,glow,iron][i],.241,-.415-i*.068,.367);
  drum(receiver,.058,.071,.125,iron,.572,.691,-.168);
  drum(receiver,.037,.047,.474,rubber,.572,.924,-.168);
  drum(receiver,.041,.042,.046,alloy,.572,1.16,-.168);
  const radio=[.128,.216,.302].map(r=>{
    const o=mesh(receiver,new T.TorusGeometry(r,.012,6,18,1.5),flat(0xb6ffdb),.571,1.19,-.169);
    o.rotation.z=.51;o.material.transparent=true;return o;
  });
  const landingShadow=bees.map(()=>{
    const shade=mesh(hive,new T.PlaneGeometry(.301,.165),shadow.clone(),0,-.68,.84);
    shade.rotation.x=-PI/2;return shade;
  });
  // The lid and end grain pick up patches of dappled evening light.
  const lidPatina=paint(384,96,(ctx,w,h)=>{
    const steel=ctx.createLinearGradient(0,0,0,h);
    for(const [p,c] of [[0,'#fffdf5'],[.08,'#cdd2c9'],[.54,'#a6aba5'],[.9,'#c5cdc7'],[1,'#67655f']])steel.addColorStop(p,c);
    ctx.fillStyle=steel;ctx.fillRect(0,0,w,h);
    for(let i=0;i<6200;i++){
      ctx.fillStyle=i%2?'#5b543826':'#f4fff340';ctx.fillRect(random()*w,random()*h,random()*3,1+random()*2);
    }
  });
  tin.map=lidPatina;
  // A soft patch of shade follows the grain across the three supers.
  const canopy=paint(384,384,(c,w,h)=>{
    for(let i=0;i<28;i++){
      const x=random()*w,y=random()*h;
      const g=c.createRadialGradient(x,y,0,x,y,.175*w);
      g.addColorStop(0,'#2b291a53');g.addColorStop(.6,'#4636202f');g.addColorStop(1,'#291d1000');
      c.fillStyle=g;c.fillRect(0,0,w,h);
    }
  });
  const dapple=mesh(hive,new T.PlaneGeometry(1.49,1.368),new T.MeshBasicMaterial({map:canopy,transparent:true,opacity:.64,depthWrite:false}),0,.114,.672);
  // A close-up of the keeper's gloved right hand. Profile sections follow the
  // finger bones and the wrist so the back of the grasp works in the 3D view.
  const phone=node(group);
  const glove=node(phone);
  const hide=mat(0xa06939,.8),suede=mat(0xd2a05e,.81);
  const thread=mat(0xeac98e,.8),welt=mat(0x83552a,.76);
  const cuff=mat(0xe2d7b4,.88);
  const pores=paint(256,256,(c,w,h)=>{
    c.fillStyle='#c0b4a3';c.fillRect(0,0,w,h);
    for(let i=0;i<16000;i++){
      c.fillStyle=random()<.5?'#66411845':'#ffefd790';
      c.fillRect(w*random(),h*random(),1,random()*2.5);
    }
  });
  function sheath(points,m,wrinkles=.01){
    // Cross sections in a plane perpendicular to the sweep.
    const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>v(x,y,z)));
    const radii=new T.CatmullRomCurve3(points.map(([,,,a,b])=>v(a,b,0)));
    const geo=new T.PlaneGeometry(1,1,28,38),pos=geo.attributes.position;
    const axis=v(1,0,0),stitch=[],hem=[];
    for(let i=0;i<=38;i++){
      const t=i/38,p=curve.getPoint(t),size=radii.getPoint(t);
      const tangent=curve.getTangent(t);
      axis.addScaledVector(tangent,-axis.dot(tangent)).normalize();
      const x=axis,z=x.clone().cross(tangent).normalize();
      for(let j=0;j<=28;j++){
        const u=j*tau/28;
        const ridge=.45*sin(13*u+t*4)+.26*sin(87*t+3*cos(u))+.26*sin(34*t-7*u);
        const crease=.36*Math.pow(.5+.5*cos(54*t+1.3*sin(3*u)),8);
        const offset=wrinkles*(ridge-crease)*sin(t*PI);
        const q=p.clone().addScaledVector(x,(size.x+offset)*cos(u)).addScaledVector(z,(size.y+offset)*sin(u));
        pos.setXYZ(i*29+j,q.x,q.y,q.z);
        if(j===4&&i>2&&i<37)stitch.push([q.x,q.y,q.z]);
        if(j===5&&i>4&&i<36)hem.push([q.x,q.y,q.z]);
      }
    }
    if(m===suede){
      cord(glove,stitch,.0045,thread);
      cord(glove,hem,.0025,welt);
    }
    geo.computeVertexNormals();
    const material=m.clone();material.side=T.DoubleSide;material.bumpMap=pores;material.bumpScale=.0018;
    return mesh(glove,geo,material);
  }
  sheath([[1.14,-2.39,-.33,.46,.27],[.867,-1.695,-.265,.468,.295],[.551,-1.127,-.248,.563,.217],[.196,-.682,-.269,.73,.211],[-.081,-.217,-.285,.648,.212],[-.169,.127,-.277,.464,.161],[-.2,.336,-.266,.033,.044]],hide,.033);
  sheath([[1.37,-2.71,-.244,.474,.321],[1.175,-2.128,-.218,.509,.377],[.93,-1.743,-.203,.523,.357],[.891,-1.665,-.21,.539,.36],[.85,-1.617,-.222,.495,.349]],cuff,.032);
  for(let j=0;j<4;j++){
    const y=.189-j*.257-.008*j*j;
    const x=[-.738,-.781,-.76,-.72][j];
    const r=.126-j*.005;
    sheath([[-.089,y-.138,-.333,r*1.34,r*1.1],[-.542,y-.091,-.273,r,r],
      [x,y-.068,-.142,r,r],[x-.022,y-.027,.014,r*.99,r*.969],
      [x+.033,y+.018,.077,r*.88,r*.88],[x+.092,y+.046,.098,r*.597,r*.586],[x+.127,y+.05,.092,.008,.009]],suede,.005);

  }
  // Rolled cuff and stitched hem across the wrist.
  cord(glove,[[.395,-1.561,-.12],[.527,-1.45,.069],[.802,-1.379,.143],[1.018,-1.291,.11],[1.197,-1.268,.022]],.01,thread);
  // The thumb wraps over the right rim without hiding the report.
  sheath([[.756,-1.187,-.14,.206,.137],[.876,-.879,-.014,.224,.184],[.91,-.597,.103,.19,.163],
    [.879,-.341,.166,.156,.158],[.803,-.137,.19,.148,.153],[.703,.021,.191,.146,.145],
    [.618,.102,.176,.115,.117],[.564,.146,.175,.016,.021]],suede,.009);
  const caseMetal=mat(0xabb9b9,.24,.47),glassEdge=mat(0x0c1316,.18,.33);
  // Extruded rim, glass and narrow metal side keys.
  function shell(w,h,r,z,depth,m){
    const shape=new T.Shape(),x=w/2,y=h/2;
    shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
    shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);
    shape.quadraticCurveTo(-x,y,-x,y-r);shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
    mesh(phone,new T.ExtrudeGeometry(shape,{curveSegments:12,depth,bevelThickness:.009,bevelSize:.009,bevelSegments:3}),m,0,0,z);
  }
  shell(1.35,2.656,.173,-.092,.138,caseMetal);
  shell(1.333,2.641,.168,.039,.031,glassEdge);
  for(const y of [.618,.337])box(phone,.023,.216,.059,.008,tin,-.689,y,0);
  box(phone,.022,.335,.058,.007,tin,.688,.378,0);
  const panel=(ctx,x,y,w,h,r,fill)=>{
    ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  };
  const screen=paint(512,1024,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#164241');grad.addColorStop(.56,'#071e23');grad.addColorStop(1,'#0d3133');
    panel(c,0,0,w,h,52,grad);
    panel(c,175,17,162,39,22,'#03090d');
    c.fillStyle='#143141';c.beginPath();c.arc(312,36,10,0,tau);c.fill();
    panel(c,411,27,49,20,6,'#defff7');panel(c,460,31,5,11,2,'#defff7');
    for(let i=0;i<4;i++)panel(c,53+10*i,40-i*5,7,5+i*5,2,'#defff7');
    panel(c,170,994,172,8,4,'#e9f5f1');
    // Honeycomb mark, live link indicator and a time-frequency display.
    for(const [x,y] of [[68,119],[110,119],[89,155]]){
      c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+21*sin(i*PI/3),y+21*cos(i*PI/3));
      c.closePath();c.strokeStyle='#ffc952';c.lineWidth=5;c.stroke();
    }
    for(let i=0;i<17;i++){
      const h=10+41*abs(sin(.467*i)*cos(.263*i));panel(c,165+i*11,133-h/2,6,h,3,'#8ef0cf');
    }
    panel(c,402,107,61,38,22,'#237c69');panel(c,426,112,28,28,21,'#bcffe9');
    panel(c,23,216,466,399,33,'#0b292e');
    for(let y=263;y<539;y+=55)panel(c,51,y,410,2,1,'#235054');
    for(let x=51;x<470;x+=68)panel(c,x,263,2,279,1,'#235054');
    for(let i=0;i<82;i++){
      const level=6+40*abs(sin(i*.36)*sin(i*1.34));
      panel(c,51+i*5,577-level*.5,3,level,1.5,'#51bfab');
    }
    for(let i=0;i<5;i++)panel(c,69+i*85,918,32,10,5,i===1?'#78e1b8':'#6a9491');
  });
  mesh(phone,new T.PlaneGeometry(1.267,2.558),new T.MeshBasicMaterial({map:screen,transparent:true}),0,0,.088);
  const message=paint(512,208,(c,w,h)=>{
    panel(c,0,0,w,h,28,'#fcf7ea');
    panel(c,29,39,112,117,32,'#c75617');
    c.fillStyle='#fffaee';c.beginPath();c.moveTo(85,53);c.lineTo(126,134);c.lineTo(44,134);c.closePath();c.fill();
    panel(c,80,81,10,27,6,'#a84510');panel(c,80,114,10,10,6,'#a84510');
    panel(c,166,46,148,15,6,'#254942');
    for(let i=0;i<3;i++)panel(c,166,90+i*24,[177,133,79][i],9,4,'#63837a');
    c.strokeStyle='#37645b';c.lineWidth=6;c.beginPath();c.roundRect(374,62,106,77,11);c.stroke();
    c.beginPath();c.moveTo(377,68);c.lineTo(427,108);c.lineTo(477,68);c.stroke();
    panel(c,215,184,82,6,3,'#baa98d');
  });
  const badge=mesh(phone,new T.PlaneGeometry(1.143,.462),new T.MeshBasicMaterial({map:message,transparent:true}),0,-.632,.118);
  const graph=[[0,.08],[.074,.12],[.116,.08],[.179,.155],[.237,.098],[.292,.242],[.324,.221],[.376,.43],[.42,.063],[.49,.155],[.54,.091],[.607,.26],[.672,.222],[.688,.295],[.749,.405],[.794,.249],[.853,.19],[.904,.291],[.94,.492],[1,.53]];
  const chart=mesh(phone,new T.TubeGeometry(new T.CatmullRomCurve3(graph.map(([x,y])=>v((x-.5)*1.016,y-.048,.105))),84,.009,7,false),mint);
  const lastDot=disk(phone,.03,.018,glow,.507,.482,.112);
  const glint=paint(512,1024,(ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,w,h*.52);
    for(const [stop,shade] of [[0,'#fffffc2c'],[.332,'#fffdea05'],[.341,'#e0ffe518'],[.623,'#efffff01'],[1,'#a9ffee07']])gradient.addColorStop(stop,shade);
    panel(ctx,0,0,w,h,54,gradient);
  });
  const reflection=mesh(phone,new T.PlaneGeometry(1.284,2.583),new T.MeshBasicMaterial({map:glint,transparent:true,depthWrite:false}),0,0,.128);
  reflection.renderOrder=2;
  function smooth(a,b,x){
    const f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f);
  }
  function pose(o,x,y,z,s,rx,ry,rz=0){
    o.scale.setScalar(s);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);
  }
  function pointAt(part,x,y,z){
    focus.set(x,y,z).multiply(part.scale).applyQuaternion(part.quaternion).add(part.position);
  }
  function tick(seconds,phase=(seconds%9)/3){
    const p=(phase%3+3)%3,theta=p*tau,shake=sin(theta*3);
    const zoom=smooth(.72,1.284,p)*(1-smooth(1.766,1.985,p));
    const lift=smooth(1.867,2.112,p),lower=smooth(2.816,3,p);
    const outbound=lift-lower;
    // Dolly toward the same capsule and waveform, then pan to the alert.
    // All of the equipment stays in hive space, including during manual orbit.
    hive.visible=outbound<.988;
    if(hive.visible){
      dapple.material.opacity=.57+.13*cos(theta*2.2);
      const scale=1.09+1.806*zoom;
      const yaw=-.304-.041*cos(theta)+.196*zoom;
      pose(hive,-.298-4.03*outbound+.035*sin(theta)+.363*zoom,
        .047+.039*sin(theta-.33)+.273*zoom,-.292+.09*cos(theta)-1.827*zoom,
        scale,.119+.024*sin(theta)-.053*zoom,yaw);
      // Let the returning bee clear the lens before the close-up.
      fly(p,zoom);
      field.rotation.z=.016*sin(theta*2);
      field.position.y=-1.238-.979*outbound;
      field.rotation.x=-.032+.01*cos(theta*3);
      sound(p);
      rec.material.color.setHex(cos(theta*3)>.2?0xff371b:0xff8e50);
      radio.forEach((o,i)=>{
        o.visible=p>1.5&&p<1.985;
        o.material.opacity=.91*Math.max(0,sin((p-1.50)*tau*3-i*.73));
      });
    }
    const raise=smooth(1.939,2.193,p)-lower;
    phone.visible=raise>.014;
    const deliver=smooth(2.244,2.405,p);
    if(phone.visible){
      const buzz=deliver*sin((p-2.372)*tau*13)*Math.exp(-Math.max(0,p-2.37)*11);
      pose(phone,-.078+.656*(1-raise)+.052*sin(theta),.066-3.376*(1-raise)+.024*shake,.394-.328*(1-raise),.977,
        -.114+.043*cos(theta)+.057*(1-raise),.166+.075*sin(theta),-.127+.019*shake-.187*(1-raise)+.028*buzz);
      glove.rotation.z=-.017-.013*sin(theta);
      badge.visible=deliver>.01;
      badge.material.opacity=deliver;
      badge.position.y=-.992+.34*deliver+.023*buzz;
      const progress=smooth(2.087,2.374,p);
      lastDot.visible=progress>.948;
      chart.geometry.setDrawRange(0,Math.floor(progress*84)*7*6);
      reflection.material.opacity=.649+.301*cos(theta);
    }
    if(p<1)pointAt(hive,.154,-.612,.743);
    else if(p<2)pointAt(hive,-.324,-.338,.892);
    else pointAt(phone,-.374,-.632,.134);
    focus.x=Math.max(-1.42,Math.min(1.42,focus.x));
    focus.y=Math.max(-1.24,Math.min(1.32,focus.y));
  }
  tick(0);return {group,tick,focus};
};
