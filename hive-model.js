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
  const black=color(0x271b15), gold=color(0xe4a046), honey=color(0xffbd3c);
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
      const side=v(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(.006);
      const pigment=tint(shade(t,a),(.55+.72*random())*(.85+.35*normal.y));
      const start=hair.point(q.clone().sub(side),tint(pigment,.53));
      hair.point(q.clone().add(side),pigment);hair.point(tip,tint(pigment,1.35));
      hair.indices.push(start,start+1,start+2);
    }
  }
  // Dark chitin head, golden thorax and six softly ridged abdominal segments.
  const head=v(-.83,.135,0),hr=v(.33,.35,.35);
  const thorax=v(-.22,.21,0),tr=v(.47,.425,.406);
  const abdomen=v(.695,.055,0),ar=v(.756,.367,.349);
  const crown=egg(body,head,hr,black,.055);
  const chest=egg(body,thorax,tr,(t,a)=>tint(gold,.58+.2*cos(a)));
  const band=t=>{const u=(1-cos(PI*t))*.5;return u>.88||((u*5.6+.15)%1)>.54};
  const belly=egg(body,abdomen,ar,(t,a)=>tint(band(t)?black:gold,.68+.27*cos(a)),-.17,74,19);
  fuzz(crown,head,hr,490,.041,()=>random()<.4?gold:black,.055);
  fuzz(chest,thorax,tr,2560,.091,()=>random()<.22?color(0x704522):honey);
  fuzz(belly,abdomen,ar,1510,.038,(t)=>band(t)?color(0x433329):color(0xf6b456),-.17);
  for(const s of [-1,1]){
    egg(eyes,v(-.94,.17,.26*s),v(.169,.257,.116),color(0x120f0d),.048);
    egg(eyes,v(-1.006,.282,.353*s),v(.021,.031,.009),color(0xffecd4));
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
      if(i===2)egg(body,v(.477+j,-.309,.517*s),v(.125,.10,.089),color(0xee9118),-.076,10,12);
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
      film.surface(28,8,(u,t)=>[pt(u,t*2-1),color(0xc2e6ec)]);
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
    film.mount(pivot,new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.54,roughness:.21,depthWrite:false}));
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
  const shade=mat(0x142e37),iron=mat(0x2d4750,.28,.25),silver=mat(0xc0d6d4,.34,.31);
  const chalk=mat(0xfff1c9),brass=mat(0xf0a334,.4,.14),dark=mat(0x321f16);
  const mint=flat(0x54ffce),snow=flat(0xf2ffff),glow=flat(0xffce44);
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
    return new T.MeshStandardMaterial({map:maple,roughness:.88});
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
  const field=node(hive,.414,-1.14,.013);
  const turf=batch(),leaf=batch(),buds=batch();
  // Tapered curved blades with brighter leaf tips and a shadow under the boxes.
  const soil=(a,r)=>.048*cos(a*5)*r+.022*sin(a*13)*r-.081*r*r;
  const length=a=>1+.054*sin(a*5)+.027*cos(a*7);
  turf.surface(13,84,(r,t)=>{
    const a=t*tau,u=r*length(a);
    return [v(u*cos(a)*1.44,soil(a,r),u*sin(a)*.991),tint(color(0x29462b),.31+.77*r)];
  });
  for(let i=0;i<1720;i++){
    const a=tau*random(),r=sqrt(random()),u=r*length(a);
    const x=u*cos(a)*1.44,y=soil(a,r),z=u*sin(a)*.991;
    const height=(.086+.296*random())*(.31+.69*r)*(x<.34?.62:1)*(1+.55*sin(5*a));
    const dx=.32*height*(random()-.5),dz=.37*height*(random()-.5);
    const blade=color([0x71852d,0x95af36,0x496d34,0xc5be67,0x529449][i%5]);
    for(let k=0;k<3;k++){
      const tilt=tau*random(),h=height*(.51+random()*.6),w=.006+random()*.008;
      leaf.surface(3,1,(f,t)=>{
        const curve=f*f*.52*h,spread=(t*2-1)*w*(1-f*f);
        return [v(x+dx*f+curve*sin(tilt)+spread*cos(tilt),y+h*f,z+dz*f+curve*cos(tilt)-spread*sin(tilt)),
          tint(blade,(.11+f*.98)*(.57+.43*cos(a)))];
      });
    }
  }
  for(let i=0;i<18;i++){
    const x=.788+.37*cos(i*.874)+random()*.24,z=.33+.32*sin(i*1.12);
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
  // Three individual foraging circuits: take off, bank outward, hover and land.
  const route=new T.CatmullRomCurve3([
    [0,-.642,.53],[0,-.64,.776],[.18,-.553,1.03],[.689,-.367,1.23],
    [1.234,-.185,1.316],[1.52,.023,1.27],[1.566,.509,1.006],
    [1.414,.843,.862],[1.131,.874,.992],[.98,.622,1.26],
    [.944,.518,1.28],[.619,.264,1.196],[.436,-.183,1.114],[.148,-.504,1.037],
    [.043,-.64,.796],[0,-.642,.53]
  ].map(p=>v(...p)));
  const bees=[bee,bee.clone(),bee.clone()].map((insect,i)=>{
    hive.add(insect);
    return {insect,wings:insect.children.slice(0,2),direction:v(),scale:[1,.667,.45][i]};
  });
  function fly(phase){
    bees.forEach(({insect,wings,direction,scale},i)=>{
      const f=(phase*(1+i/3)+[.628,.23,.91][i]+.024*sin(tau*phase*3+i))%1;
      route.getPoint(f,insect.position);route.getTangent(f,direction);
      const flight=sin(PI*f),air=smooth(.045,.29,f)*(1-smooth(.712,.96,f));
      insect.position.y+=flight*(sin(phase*tau*5+i)*.053-.155*i);
      insect.position.z-=flight*.125*i;
      insect.position.x+=(i===0?.09:-.107*i)*.9+.051*sin(phase*4*tau+i)*flight;
      insect.rotation.set(.21*sin(phase*tau*3+i),Math.atan2(direction.z,-direction.x),-.2*direction.y,'YXZ');
      insect.scale.setScalar(.038+scale*.203*air);
      wings.forEach((wing,k)=>{
        wing.rotation.x=(k?1:-1)*(.61+.722*sin(phase*tau*23+i));
        wing.rotation.z=.045+.22*cos(phase*tau*23+i)-.33*(1-air);
      });
    });
  }
  // A studio microphone with perforated grille, visible pick-up light and yoke.
  const mic=node(group);
  const grill=paint(384,192,(c,w,h)=>{
    c.fillStyle='#dbe7db';c.fillRect(0,0,w,h);
    c.fillStyle='#283638';
    for(let j=0;j<=21;j++)for(let i=0;i<39;i++){
      c.beginPath();c.arc((i+j%2*.5)*w/39,j*h/21,3.85,0,tau);c.fill();
    }
  });
  const meshwork=new T.MeshStandardMaterial({map:grill,roughness:.42,metalness:.26});
  drum(mic,.303,.305,.55,meshwork,0,.485,0,48);
  for(const [y,r1,r2] of [[.802,.25,.303],[.863,.15,.25],[.899,.05,.15]])drum(mic,r1,r2,.088,meshwork,0,y,0,48);
  for(const y of [.237,.748])drum(mic,.315,.315,.028,silver,0,y,0);
  for(const s of [-1,1])box(mic,.021,.523,.098,.008,iron,.299*s,.496,0);
  drum(mic,.318,.318,.07,iron,0,.205,0);
  drum(mic,.31,.31,.014,mint,0,.162,0);
  drum(mic,.3,.276,.498,iron,0,-.086,0);
  drum(mic,.276,.185,.09,iron,0,-.36,0);
  disk(mic,.086,.025,shade,0,-.076,.288);
  const rec=disk(mic,.033,.032,flat(0xff493c),0,-.076,.31);
  cord(mic,[[-.411,.11,0],[-.411,-.33,0],[-.307,-.498,0],[0,-.56,0],[.307,-.498,0],[.411,-.33,0],[.411,.11,0]],.048,silver);
  for(const s of [-1,1])drum(mic,.098,.098,.213,brass,s*.367,.044,0).rotation.z=PI/2;
  for(const y of [-.202,-.229,-.256,-.283])drum(mic,.289,.289,.011,shade,0,y,0);
  drum(mic,.061,.061,.338,silver,0,-.672,0);
  drum(mic,.071,.078,.099,iron,0,-.62,0);
  drum(mic,.065,.084,.196,iron,0,-.713,0);
  drum(mic,.282,.411,.085,silver,0,-.871,0);
  drum(mic,.412,.412,.066,shade,0,-.937,0);
  // The moving envelope is procedural, not a recording or inferred colony status.
  const receiver=node(group);
  box(receiver,1.47,1.24,.54,.072,silver,0,0,0);
  box(receiver,1.424,1.195,.182,.058,iron,0,0,.258);
  box(receiver,1.216,.76,.08,.031,flat(0x082434),0,.124,.329);
  const spectrogram=paint(480,280,(ctx,w,h)=>{
    ctx.fillStyle='#051b24';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#23505b';
    for(let x=0;x<w;x+=40)ctx.fillRect(x,0,2,h);
    for(let y=0;y<h;y+=35)ctx.fillRect(0,y,w,2);
    for(let x=0;x<w;x+=4)for(let y=207;y<h;y+=4){
      const lum=.29+.62*abs(sin(x*.09+y*.012)*sin(.11*x))+.22*random();
      ctx.fillStyle='hsl('+(236-lum*153)+',78%,'+(lum*50)+'%)';ctx.fillRect(x,y,4,4);
    }
  });
  mesh(receiver,new T.PlaneGeometry(1.148,.697),new T.MeshBasicMaterial({map:spectrogram}),0,.124,.372);
  for(const x of [-.646,.646])for(const y of [-.538,.538]){
    disk(receiver,.021,.036,silver,x,y,.338);
    box(receiver,.027,.006,.006,0,shade,x,y,.359).rotation.z=.7;
  }
  for(const x of [-.383,.413]){
    disk(receiver,.093,.078,shade,x,-.399,.353);
    disk(receiver,.079,.094,silver,x,-.399,.369);
    disk(receiver,.062,.101,iron,x,-.399,.371);
    box(receiver,.009,.045,.012,0,chalk,x,-.369,.423);
  }
  for(const y of [-.37,-.308,-.246,-.184])box(receiver,.015,.028,.272,.006,iron,.736,y,-.029);
  for(const side of [-1,1])box(receiver,.235,.09,.37,.03,shade,side*.43,-.646,0);
  for(let i=0;i<3;i++)disk(receiver,.039,.018,[mint,glow,silver][i],-.097+i*.101,-.39,.363);
  drum(receiver,.055,.071,.145,iron,.494,.672,-.024);
  drum(receiver,.03,.038,.361,iron,.494,.834,-.024);
  drum(receiver,.042,.042,.077,glow,.494,1.025,-.024);
  const waveform=(parent,n,step,width,x,y,z)=>{
    const geo=new T.BoxGeometry(width,1,.021);
    return Array.from({length:n},(_,i)=>mesh(parent,geo,i%3?mint:snow,x+(i-(n-1)*.5)*step,y,z));
  };
  const monitor=waveform(receiver,45,.024,.014,0,.203,.388);
  const link=waveform(group,8,.043,.023,-.186,.013,.765);
  const pulse=Array.from({length:3},(_,i)=>{
    const o=mesh(mic,new T.TorusGeometry(.408,.01,6,30,1.65),flat(0x89ffdc),-.03,.51,.047);
    o.rotation.z=PI-.825;o.material.transparent=true;return o;
  });
  // Modelled keeper. Head decimated from the CC0 MakeHuman hm08 base mesh, 2020.
  // https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj
  const keeper=node(group),hood=node(keeper,0,.166,0),faceMount=node(hood,0,-.074,-.026);
  const suit=mat(0xe6e2ca,.84),seam=mat(0xb4b39a,.84),leather=mat(0xc59854,.74);
  const strap=mat(0x5f4330,.78),skin=mat(0xeca982,.65);
  const orb=(parent,w,h,d,m,x,y,z)=>box(parent,w,h,d,Math.min(w,h,d)*.5,m,x,y,z);
  function read(data){
    const raw=atob(data),out=new Int16Array(raw.length/2);
    for(let i=0;i<out.length;i++)out[i]=raw.charCodeAt(2*i)|(raw.charCodeAt(2*i+1)<<8);
    return out;
  }
  const face=new T.PlaneGeometry(),Position=face.attributes.position.constructor;
  face.deleteAttribute('uv');face.deleteAttribute('normal');
  face.setAttribute('position',new Position(Float32Array.from(read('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'),u=>u/16000),3));
  face.setIndex(Array.from(read('cAFOAZ8BcAGfAZ0BLAEpAQ8BEAEsAQ8BFwEvARMBFwETAf0ATwEvARcBjADdANsAigDZAPkAjADbANkAjADZAIoAcwA4AEwAcwBMAIoAdgCMAIoAdgCKAHUAdQCKAEwAdgB1AEwA/QAUAd8A3wAUAfsA3QCMAI4AjAB3AI4AjAB2AHcAdgB5AHcA/wD9AN8A/wDfALYAFwH9AP8A3QCOALYABgLLAZ8BBgKfAdEBVAGhAdEBVAHRAZ8BoQFUAVYBuAD/ALYAuAC2AJAAkAC2AI4AJwIEAgYCJwIGAh8CAQEXAf8AAQH/ALgAVgFUARcBVgEXAQEBdwB6AI4AdwB5AE0AdwBNAHoAsQGhAVYBAQG4AKAATgB6AE0ATgBNAE8AfACQAE4AfABOAFEAAwEBAaAAkACOAHoAkAB6AE4A1QGxAVYB1QFWAXwBUQBOAE8AUQBPAEMAfAFWAQEBfAEBAQMBVQIuAg4CVQIOAhQCFAIOAuEAFALhABsBsQEGAtEBsQHRAaEBsQHVAQYCdQJTAlUCDgIuAlMCgwJ1ApoCVQPsAuQCVQPkAlsDAQAGAAwAFAAOAD0AJQAUAD0ANQA9AA4AEAAWAB0AEAAdAA4ADgAEAAEADgABAAwABgAQAA4ABgAOAAwAAgAIAAcAAgAHAAAACAARAAcAEQAAAAcAbQBKADMAIwAIADEALwAjADEASgAvADMACgAOABQAngDPAAsBngALAc0AMwAvADEAwwCsAJcAEgAzAAgAMQAIADMABwG/AMMAwwC/AKwALQAhACIALQAiAC8AxwBjAIIAxwCCAOsAHwBBACsAHwBpAEgAGAArACkAFwAYACkAFwAaABgAFwApADsAFwA7ACgAHwBIAEEAGgAXABsAXQBFAJcARQCZAJcAOwBFADkAOQCAAFoAXQA5AEUAGgAfACsAGgArABgAmQDDAJcARQBgAMUARQDFAJkAYABFADsAKQBkADsAKwBjAGQAKwBkACkAYADDAMUAwwCZAMUAKABlAEcAOwBkAGUAOwBlACgAYACZAMUAYADFAMMAmQBgADsAmQA7AGAAxwDJAGMAXAHDAMUAZABqAGgAZABoAGUAxwAJAe0AxwDtAMkAmQDBAMUAggHBADYBhAFcAcUAhAHFAMEAwQCZAGAAwQBgAJUAuwLNAvYCPAEJAWMBCQE8AfEACQHxAO0AaALNArsCNgGkAeABNgHgAYIBhAHBAIIBpwFeAbcBKQKQAZEBagCwAJsAagCbAGgANgHBAJUANgGVAOgAmwA/AT4BkAHoAOkAkAHpAJEBsABAAT8BsAA/AZsApAE2AegApAHoAJABEAKEAfYBqQE8AWMBqQFjAbsBPAGpAYYBPAGGAfEAXwDpAOgAXwDoAJUA9gHgAaQB9gGkATQC9gGEAYIB9gGCAeABlQBgAF8A+gGnAbcBYABhAF8APwEcAhsCPwEbAj4BYAA7AGEAQAEcAj8BNAKkAZABNAKQASkCIwKpAbsBIwK7ASoCqQEjAoYBOwAoAGEAQAEdAhwC9gE0Am0CwwKfAm0CbwL2AW0CaQL6AX0CHAJjAhsCHAJrAmMCbQI0AikCbQIpAmgCcQIQAvYBcQL2AW8CaQIjAioCIwJpAmsCHQJrAhwCYwKkAqMCawKtAqQCawKkAmMCwwJtAmgCwwJoArsCswJxAm8CswJvAp8CaQKpAqsCaQKrAmsCOwA5ACcAOwAnACgA/wKfAsMCnwJvAm0CtQJpAn0C4AKpAuoCqQLgAqsCrQLgAtUCAQOfAv8CpALVAqMCrQLVAqQC/wLDArsC/wK7AvYCAQOzAp8CDQPgAuoCEwPyAg0D/wL2AgMD/wIDAwED4AINAwYDBgPVAuACWgCAAKoABwEfAb8AvAAdAdwBvADcAdsBxQIjAysDHQPFAisDLwMdAysDLwMrAx0DOQMvAx0DOQMdAy8DVwM5Ay8DnwKxAsUC3gKfAsUCCQMLAzUDMwMJAzUDhQKhArEC3AE/Aj4C3AE+AtsBPwKOAp4CPwKeAj4CjgK9Ap4C5gLCAo4C3ALCAuYCwgK9Ao4CCQMzAycDCwMJA8ACewJdAoUCxQIdA94CHQMvAwsDHQMLA94CLwM5AzUDLwM1AwsDOQNXAzMDOQMzAzUDVwN+A3oDLwNuA34DLwN+A1cDHQNZA24DHQNuAy8DKwNLA1kDKwNZAx0DSwNmA3ADfgOMA54DfgOeA3oDSwNwA3QDSwN0A1kDWQN0A4ADWQOAA24DbgOAA4wDbgOMA34DZgOGA44DZgOOA3ADjAOmA54DcAOOA5ADcAOQA3QDdAOQA5oDdAOaA4ADgAOaA6YDgAOmA4wDpgOaA9UDpgPVA54DkAOOA64DkAOuA5oDhgO8A7oDhgO6A44DmgPQA+cDmgPnA9UDjgO6A8MDjgPDA64DrgPDA9ADrgPQA5oDvAPFA7oD0AP2A+cDugPFA8oDugPKA8MDwwPKA9AD0QPwA+8D6wOkA6wD6wOsA7QD6wO0AwAEqAOEA5wDqAOcA9MDUQNiA3wD0wOcA6QD0wOkA+sDfANiA3gDfAN4A5QDpQKDApoCBwNDAzcDBwM3A9ACggOIA6IDggOiA6ADTwP7AuwCTwPsAlUDQwMHA/sCQwP7Ak8DogPBA7cDogO3A6ADhQKHAqECKwMjA0sDZgNLAyMDZgMjA2QDhgNmA2QDhgNkA2YD6AGZAf4BbgGtAb8BbgG/AZsBBAK/AcUBmQGbAb8BmQG/AeoB/gGZAeoBnwFOAVQB+wDbAN0A/QDfALYA/QC2AN8A+wD5ANkA+wDZANsAxQHLAQYCxQEGAgQC3wD7AN0A3wDdALYATgFSAVQBUgEXAVQBsQKhAs4CeQKUAjgC8ALuAtwC8ALcAuYC5gKOArsC5gK7AvACOAKUAo4COAKOAj8COAI/AtwBOALcAfQBTQKFAl0CwAIJA/0CCQMnA+4CCQPuAv0CewKxAp8C6AIjA8UCewKfAnkC6AKxAs4CUwMtA1EDSQMhAy0DSQMtA1MDAAS0A7YDAAS2AwIElAN4A4QDlAOEA6gDzgKhAqcCzgKnAtYC2wPIA/QD2wP0A/4DTQNkAyMD6QP4A/sD6QP7A+ID4wPtA/gD4wP4A+kDhgO/A7wDcgOGA2YDcgNmA2QDBQQQBAsEiAOWA6IDaANqA5YDaAOWA4gDwQPyA+UD3gPbA/4D3gP+A/wDsAOyA9sDsAPbA94DFAQbBB4EFAQeBB0EmAOyA7AD/AP+Aw4E/AMOBAwE9APTA+sD9APrAwcEdgNRA3wDdgN8A4oDyAOoA9MDyAPTA/QDigOUA6gDigOoA8gDGAQABAIEGAQCBBoEigN8A5QDiwKNAtMCiwLTAtICmAKWAuQCmALkAuwCFAIwAl8CdwKJAlUCdwJVAhQCdwIUAl8C2gJdA1sD2gJbA+QCwQPlA9kDwQPZA7cD5QPtA9kDMAIUArMBMAKzARYC4wCmAOUAkAJ3Al8CkAJfAmQCkAKJAncC7QPlAwUE7QMFBPgD0AK+AgcDvgK3AvsCvgL7AgcDZAJfAjACZAIwAlcC+AMFBPsDhQKxAnsCxQKxAugCKQMjA+gCKQPoAs4CKQNNAyMDTQNyA2QDOwNqA2gDSQNTA1EDSQNRA3YDvgKQApICvgKSArcCvgLQArkCvgK5ApAC+wMFBAsEtwKSAmYCtwJmApgCxQO5A74DxQO+A8oD0wJhA18D0wJfA9ICiwKWAmECiwJhAksClgKYAmYClgJmAmECzAPHA7kDzAO5A8UDEgTrAwAEEgQABBgEtwKYAuwCtwLsAvsCIQIaAo0CIQKNAosC4APRA+8DFAQWBBsEygO+A9EDygPRA+ADiwLSAtoCVwIyAmECVwJhAmYCuACQAHwAuAB8AKAAqgCAAKwAqgCsAL8AOQBaAFsAOQBbACcA9AHcAR0BwAKfAt4ClAJ5ArsClAK7Ao4C3gILA8ACagM7A0cDRwNJA2wDbAN2A4oDbAOKA5gDMwHZAVgBWAHZARYCWAEWArMB0gJfA10D0gJdA9oCiwJLAiEC5QMQBAUEBwTrAxIE0APgA+8D0APvA/YDvAPMA8UDDAQOBBYEDAQWBBQEygPgA9ADlgKLAtoClgLaAuQCGgIhAksCGgJLAiECIQJLAmECIQJhAjICLwFPAU4BjAEpASwBjAEsAUoBzAFOAXABzAFwAccBLwF2AXQBLwF0ARMBTAEUARMBTAETAXQBTAF0AXkBcAFyAW4BbAGMAUoBbAFKAYoBeAF2AU4BdgF4AXkBdgF5AXQBrwFMAXkBwQFwAW4BBgLMAccBVAF4AU4BVAFOAdIBBgLHAQQC0gFOAcwByAFKAUwByAFMAc0BBALHAXABBAJwAccBCwJ4AVQBCwJUAQoC7AFMAa8BAAJsAYoBAAKKAQICCgJUAdIBCgLSAQYCCALNAUwBCAJMAewBBgLSAcwBAgLIAc0BAgLNAQgC7gF5AfABeAELAvABeAHwAXkB7AGvAXkB7AF5Ae4BCwIKAvABCALsAe4BCALuAQoCCgLuAfABwQEEAscBxwFwAcEBAAJDAgQCAgI6AkMCAgJDAgACBAJDAkUCBAJFAkkCBAJJAgYCBgI8AgoCBgJJAjwCQwI6AjwCPAI6AlECRQJDAjwCRQI8AkkCCAI8AlECAgJDAjoCOgICAggCOgIIAlECBAInAv4BBAL+AeoB6gG/AQQCnQG/Aa0BnQGtAW4BzgOeA9UDCQTvA/oD+gPvA/AD7wMJBAME7wMDBPYDAwTnA/YDzgPVA+cDzgPnAwME/QK7AsACeQI4AnsCXQI4Ak0CkwG3AV4BkwEQAvoBkwH6AbcBcQKzArUCcQK1An0CswIEA/ICswLyArUCBAMBAw0DBAMNA/ICDQPyAhMD8gKpArUCaQIqAvoB5AEqArsBYwHkAbsBYwFeAacBYwE6AV4B7gLwAv0C8AK7Av0CuwJ5Ap8CuwKfAsACXQJ7AjgCCgAUABIACgASAAgAXgHHAMMAXgHDAFwBXgFcAZMBXAGEAZMBhAEQApMBfQL6ARACfQIQAnECswIBAwQDEwMNAwEDEwMBAw0DDQPqAvIC6gKpAvICaQK1AqkC+gEqAuQBpwH6AeQBpwHkAWMBCQHHADoBCQE6AWMBxwBeAToBBwHDAMcABwHHAOsAHwISAiwCHwIsAkcC8gF8AY4BfAEDARkBfAEZAY4BAwGiABkBfgBTAFUAUwBEAFYAUwBWAFUAKwFwAUgBTgFPAVIBxQGdAZ8BxQGfAcsBbgFwAZ0BUgFPARcBFAH5APsADwEpAScB/QATARQBbQAlAG8A9QDRALQA9QC0ANMA1QCIAHMANwA4AD8A0wCIANUANwA/AA4ANwAOAB0AbQAzACUAFgA4ADcAFgA3AB0A0wC0AIgA9wDTABABfgBVAJIAogB+AJIAogCSALoAugAxARkBugAZAaIAnACGAG0AIwAvACIAIwAiABEACAAjABEACAACAAQACAAEAAoABAAOAAoAggCuAOsAAgAAAAEAAgABAAQA+QAQAdcAJQA9AHEAJQBxAG8AMQGOARkBngCyAG0AngBtAG8AnQHFAb8BDQH1ANMADQHTAPcA1gKnAq8C1gKvAscCEAEPAfcAigFKAcMBAgKKAcMBPAIIAgoCjgESAvIB+QAsARABWgBZAFsAJQAzABIAEgAUACUAbQCyAJwA5gCqAL8AvwAfAeYAcQCeAG8AWgEfAQcBBwE4AVoBIQE4AQcBIQEHAesAsgCeAM0AywAjAe8A1wBzAIoALALyARIC1wDVAHMA0wDVANcARwKDAoECRwKBAkECQQKBAn8CQQJ/Ak8CNgJPAlsC9AH4AU0C9AFNAjgCOABzAD8AvQC8AFgAowHeAX4BtQEQAt4BtQHeAaMBvQAdAbwAJQJPAjYCTwJ/AnMCTwJzAlsCiAA/AHMAJwIfAkcCJwJHAkECQQIlAicCJQL+AScCJQL+AegBJQLoAf4B4wCkAJQA4wCUAKYALgIOAtcBLgLXAQ4CDgLXATEBDgIxAeEAGwHhAKQAGwGkAOMAgwJTAnUCcwKHAlsCJwENAfcAJwH3AA8BWwJZAvwBvACnAFgAuQH4ATgBuQE4AWABqAC9AFgA+AEQArUB+AG1ATgBgAGjAX4BgAF+ATQBBQG9AKgANAF+Ab0ANAG9AAUBWgE4AbUBWgG1AaMBWgGjAYABtABxAIgAngC0ANEA8wDPAJ4A8wCeANEA8wALAc8AYAEjAWIB3gH0AX4BEAL0Ad4BWQJbAocCFAIbAbMBdQJVAokCLgJVAlMCswEbAeMAswHjAFgBfwKBAqUCfwKlAq8CgQKDAqUCWQKHAoUChwJzAqECWAHjAOUAWAHlADMBcwKnAqECcwJ/Aq8CcwKvAqcCNgJbAvwB7wAjAWIB7wBiASMB6wAjAWAB6wBgASEBYAE4ASEBtACeAHEAWgGAAR8BcQA9AIgAHwGAATQBPwA9ADUAPwA1AA4APwCIAD0A5gAfATQB5gA0AQUBqgDmAAUBqgAFAagAqABYAFoAqABaAKoAWABZAFoAywDvAK4AywCuAJwA8gEsAhIC1wPiA90DaANyA00DcgOSA4YDzAPXA90DzAPdA8cDqgO/A4YDkgOqA4YDvAO/A9cDvAPXA8wDTQMpA0UDrgDvACMBrgAjAesAlQFmAeIBYAFiAZUBYAGVAbkBZgGVAWIBZgFiASMBywAlAWYBywBmASMBlQHiARgClQEYArkBGAL4AbkBfgH0AR0BfgEdAb0AEAL4AfQB/AEYAuYBiAFCAZcBiAGXAb0BTQL4ARgCQgH1AGoBQgFqAZcBTQIYAlkC8wBCAYgB8wCIAQsB9QBCAfMA9QDzANEAGAL8AVkCTQJZAoUCEAHTANcAGALiAWYBGAJmAeYBvQGXAegBvQHoAf4BmQHoAZcBmQGXAWoBagFEAZkBRAGbAZkBbgGbAUQBbgFEAUYBbgFGAScBJwErAXABJwFwAW4BSAFwASsBUwKDAkcCUwJHAiwCBALBAUYBBAJGAQACwQFuAUYBbgFyAUYBLAISAg4CLAIOAlMC1wEOAhIC1wESAo4BMQHXAY4B4QAxAboAugCSAKQAugCkAOEAkgBVAJQAkgCUAKQAVQBWAJQARAFqAfUARAH1AA0BRgFEAQ0BRgENAScB1wCKAPkAAAJGAWwBjAFsAUYBjAFGAXIBKQGMAXIBKQFyASsBJwEpASsB+QBKASwBSgHIAcMBAgLDAcgB/AElAjYCZgElAWgB5gFmAWgB5gFoAasB5gGrAfwBnACuAIQAhACuAIIAGgAbACEAGgAtAB8AOQBdAIAAlwCsAIAAlwCAAF0AggArAEEAggBBAEgAhACCAEgAhABIAGkAnACEAIYAhABpAIYAnACyAMsAsgDNAMsAzQALASUBzQAlAcsACwFoASUBCwGIAasBCwGrAWgB/AGrAYgB/AGIAb0BvQH+ASUCvQElAvwBGgAhAC0ASgAfAC0ASgAtAC8AYwBpAGoAYwBqAGQAaQDxALAAaQCwAGoA8QCGAUAB8QBAAbAAhgEjAh0ChgEdAkABIwJrAh0CawKrAq0CqwLgAq0CaQAfAEoAhgBKAG0AhgBpAEoAAQMGAw0DAQMDAwYD7QDxAGkAaQBjAMkAaQDJAO0AggBjACsATwIlAkECHwIGAhIC8gESAgYC8gEGAtUB1QF8AfIBAwGgAKIAoAB8AH4AoAB+AKIAfABRAFMAfABTAH4AUQBDAEQAUQBEAFMA/gP0AwcE/gMHBA4EsgOKA8gDsgPIA9sDGwQYBBoEGwQaBB4EmAOKA7IDSQN2A2wDFgQSBBgEFgQYBBsEDgQHBBIEDgQSBBYEaAOIA4IDuQLQAuICywK5AuICywLiAvQC2ALLAvQCRQMfAzsDHwNFAykDKQPOAtYCKQPWAh8DnAKaAnUC9AItAyED0AI3AzED0AIxA+ICMQMtA/QCMQP0AuICdQKJApwCGQMVAz0DxwKvAqUCxwKlAskC1gIPAxUD1gIVAx8DGQM9AxcD+QLJAtgC9wLHAskC9wLJAscCFQMXAz0DEQP5AtgCIQNBAz8DxwL3AtYCFQMPA9YCFQPWAscC9wLHAtYC+QLHAvcCFwPHAhkDIQMbAxEDGwP5AhED+QL3AscC+QLHAskC1wPpA+IDvwPjA+kDvwPpA9cDkAJkApICkAK5AokCkgJkAlcCkgJXAmYCTQNFAzsDTQM7A2gDMAIWAjICMAIyAlcCMwEaAiECMwEhAtkB2QEhAjIC2QEyAhYC2QPtA+MD2QPjA78DtwPZA78DtwO/A6oDoAO3A6oDoAOqA5IDggOgA5IDggOSA3IDaAOCA3IDuQKcAokCuQLLApwCywLYApoCywKaApwCFQPHAhcDIQM/AxsD+QIbAxkDFwMZAxsDPwM9AxsDGwM9AxcD+QIZA8cCPwNBAyEDFQMZAx8DGQMXAzsDPwNHAzsDPwM7Az0DPQM7AxcDSQM/AyEDmgLJAqUCHwMZAzsDIQMRA/QC9AIRA9gCmgLYAskCRwM/A0kDRwNsA2oDbAOYA5YDbAOWA2oDmAOwA6IDmAOiA5YDUQMtAzEDYgNRAzEDYgMxAzcDeANiAzcDeAM3A0MDhAN4A0MDhANDA08DnAOEA08DnANPA1UDpAOcA1UDpANVA1sDrAOkA1sDrANbA10DtAOsA10DtANdA18DtgO0A18DtgNfA2EDsAPeA8EDsAPBA6ID3gP8A/ID3gPyA8ED/AMMBOUD/APlA/IDEATlAwwEEAQMBBQEFAQdBAsEFAQLBBAEdgEvAU4BFAFMAUoBFAFKAfkAcAErAXIBcQGeAaABcQGgAVEBLQESASoBEQESAS0BGAH+ABYBGAEWATABUAEYATABjQDcAN4AiwD6ANoAjQCLANoAjQDaANwAdACLAEwAdABMADgAdgB1AIsAdgCLAI0AdQBMAIsAdgBMAHUA/gDgABUB4AD8ABUB3gCPAI0AjQCPAHgAjQB4AHYAdgB4AHkAAAG3AOAAAAHgAP4AGAEAAf4A3gC3AI8ABwLUAaABBwKgAdABVQGgAdQBVQHUAaIBogFXAVUBuQCRALcAuQC3AAABkQCPALcAKAIgAgcCKAIHAgUCAgG5AAABAgEAARgBVwECARgBVwEYAVUBeACPAHsAeAB7AE0AeABNAHkAsgFXAaIBAgGhALkAfQBSAFAAfQBQAJEABAGhAAIBkQBQAHsAkQB7AI8A1gF9AVcB1gFXAbIBUgBDAE8AUgBPAFAAfQEEAQIBfQECAVcBVgIVAg8CVgIPAi8CFQIcAeIAFQLiAA8CsgGiAdQBsgHUAQcCsgEHAtYBdgJWAlQCDwJUAi8ChAKbAnYCVgNcA+UCVgPlAu0CAQANAAYAFQA+AA8AJgA+ABUANgAPAD4AEAAPAB4AEAAeABYADwANAAEADwABAAUABgANAA8ABgAPABAAAwAAAAcAAwAHAAkACQAHABEAEQAHAAAAbgA0AEsAJAAyAAkAMAAyACQASwA0ADAACwAVAA8AnwDOAAwBnwAMAdAANAAyADAAxACYAK0AEwAJADQAMgA0AAkACAHEAMAAxACtAMAALgAwACIALgAiACEAyACDAGcAyADsAIMAIAAsAEIAIABJAGwAGQAqACwAFwAqABkAFwAZABwAFwAoADwAFwA8ACoAIABCAEkAHAAbABcAXgCYAEYARgCYAJoAPAA6AEYAOgBcAIEAXgBGADoAHAAZACwAHAAsACAAmgCYAMQARgCaAMYARgDGAGIAYgA8AEYAKgA8AGYALAAqAGYALABmAGcAYgDGAMQAxADGAJoAKABHAGUAPAAoAGUAPABlAGYAYgDEAMYAYgDGAJoAmgBiADwAmgA8AGIAyABnAMoAXQHGAMQAZgBlAGgAZgBoAGsAyADKAO4AyADuAAoBmgDGAMIAgwE3AcIAhQHCAMYAhQHGAF0BwgCWAGIAwgBiAJoAvAL2As0CPQFkAQoBCgHuAPIACgHyAD0BaAK8As0CNwGDAeEBNwHhAaUBhQGDAcIAqAG4AV8BKQKRAZIBawCbALEAawBoAJsANwHqAJYANwGWAMIAmwA+AT8BkgGRAekAkgHpAOoAsQCbAD8BsQA/AUEBpQGSAeoApQHqADcBEQL3AYUBqgG8AWQBqgFkAT0BPQHyAIcBPQGHAaoBXwCWAOoAXwDqAOkA9wE1AqUB9wGlAeEB9wHhAYMB9wGDAYUBlgBfAGIA+wG4AagBYgBfAGEAPwE+ARsCPwEbAhwCYgBhADwAQQE/ARwCNQIpApIBNQKSAaUBJAIrArwBJAK8AaoBqgGHASQCQQEcAh4C9wFuAjUCxAJuAqACcAJuAvcBPAAoACcAPAAnADoAagJ+AvsBHAIbAmMCHAJjAmwCbgJoAikCbgIpAjUCcgJwAvcBcgL3ARECagIrAiQCJAJsAmoCHgIcAmwCYwKjAqQCbAJjAqQCbAKkAq4CxAK8AmgCxAJoAm4CtAKgAnACtAJwAnICagJsAqwCagKsAqoCAAPEAqACoAJuAnACOgAnAFsAOgBbAFwAtgJ+AmoC4QLrAqoCqgKsAuECrgLVAuECAgMAA6ACpAKjAtUCrgKkAtUCAAP2ArwCAAO8AsQCAgOgArQCDgPrAuECFAMOA/MCAAMCAwMDAAMDA/YC4QIGAw4DBgPhAtUCXACrAIEACAHAACABvADbAd0BvADdAR4BxgIsAyQDHgMsA8YCMAMeAywDMAMsAx4DOgMwAx4DOgMeAzADWAMwAzoDoALGArIC3wLGAqACCgM2AwwDNAM2AwoDhgKyAqIC3QHbAT4C3QE+AkACQAI+Ap4CQAKeAo8CjwKeAr0C5wKPAsIC3QLnAsICwgKPAr0CCgMoAzQDDAPBAgoDfAKGAl4CxgLfAh4DHgPfAgwDHgMMAzADMAMMAzYDMAM2AzoDOgM2AzQDOgM0A1gDWAN7A38DMANYA38DMAN/A28DHgMwA28DHgNvA1oDLAMeA1oDLANaA0wDTANxA2cDfwN7A58DfwOfA40DTANaA3UDTAN1A3EDWgNvA4EDWgOBA3UDbwN/A40DbwONA4EDZwNxA48DZwOPA4cDjQOfA6cDcQN1A5EDcQORA48DdQOBA5sDdQObA5EDgQONA6cDgQOnA5sDpwOfA9YDpwPWA5sDkQObA68DkQOvA48DhwOPA7sDhwO7A70DmwPWA+gDmwPoA9IDjwOvA8QDjwPEA7sDrwObA9IDrwPSA8QDvQO7A8YD0gPoA/cDuwPEA8sDuwPLA8YDxAPSA8sD0QPxA/AD7AOtA6UD7AMBBLUD7AO1A60DqQPUA50DqQOdA4UDUgN9A2MD1APsA6UD1AOlA50DfQOVA3kDfQN5A2MDpgKbAoQCCAPRAjgDCAM4A0QDgwOhA6MDgwOjA4kDUANWA+0CUAPtAvwCRANQA/wCRAP8AggDowOhA7gDowO4A8IDhgKiAogCLANMAyQDZwNlAyQDZwMkA0wDhwNnA2UDhwNlA2cD6QH/AZoBbwGcAcABbwHAAa4BBQLGAcABmgHrAcABmgHAAZwB/wHrAZoBoAFVAVEB/ADeANwA/gDgALcA/gC3AOAA/ADcANoA/ADaAPoAxgEFAgcCxgEHAtAB4AC3AN4A4ADeAPwAUQFVAVMBUwFVARgBsgLPAqICegI5ApUC8QLnAt0C8QLdAu8C5wLxArwC5wK8Ao8COQJAAo8COQKPApUCOQL1Ad0BOQLdAUACTgJeAoYCwQL+AgoDCgP+Au8CCgPvAigDfAKgArIC6QLGAiQDfAJ6AqAC6QLPArICVANSAy4DSgNUAy4DSgMuAyIDAQQCBLYDAQS2A7UDlQOpA4UDlQOFA3kDzwLXAqgCzwKoAqIC3AP/A/UD3AP1A8kDTgMkA2UD6gPiA/sD6gP7A/kD5APqA/kD5AP5A+4DhwO9A8ADcwNlA2cDcwNnA4cDBgQLBBEEiQOjA5cDaQOJA5cDaQOXA2sDwgPmA/MD3wP9A/8D3wP/A9wDsQPfA9wDsQPcA7MDFQQdBB4EFQQeBBwEmQOxA7MD/QMNBA8E/QMPBP8D9QMIBOwD9QPsA9QDdwOLA30DdwN9A1IDyQP1A9QDyQPUA6kDiwPJA6kDiwOpA5UDGQQaBAIEGQQCBAEEiwOVA30DjALUAtMCjALTAo0CmQLtAuUCmQLlApcCFQJgAjECeAJWAooCeAJgAhUCeAIVAlYC2wLlAlwD2wJcA14DwgO4A9oDwgPaA+YD5gPaA+4DMQIXArQBMQK0ARUC5ADlAKYAkQJlAmACkQJgAngCkQJ4AooC7gP5AwYE7gMGBOYD0QIIA78CvwIIA/wCvwL8ArgCZQJYAjECZQIxAmAC+QP7AwYEhgJ8ArICxgLpArICKgPPAukCKgPpAiQDKgMkA04DTgNlA3MDPANpA2sDSgN3A1IDSgNSA1QDvwK4ApMCvwKTApECvwKRAroCvwK6AtEC+wMLBAYEuAKZAmcCuAJnApMCxgPLA74DxgO+A7kD0wLUAmAD0wJgA2EDjAJMAmICjAJiApcClwJiAmcClwJnApkCzQPGA7kDzQO5A8cDEwQZBAEEEwQBBOwDuAL8Au0CuALtApkCIgKMAo0CIgKNAhoC4QPxA9EDFQQcBBcEywPhA9EDywPRA74DjALbAtQCWAJnAmICWAJiAjMCuQChAH0AuQB9AJEAqwDAAK0AqwCtAIEAXABbAFkA9QEeAd0BwQLfAqAClQKPArwClQK8AnoC3wLBAgwDawNIAzwDSANtA0oDbQOZA4sDbQOLA3cDMwFZAdoBWQG0ARcCWQEXAtoB1ALbAl4D1AJeA2ADjAIiAkwC5gMGBBEECAQTBOwD0gP3A/ED0gPxA+EDvQPGA80DDQQVBBcEDQQXBA8EywPSA+EDlwLlAtsClwLbAowCGgIiAkwCGgJMAiICIgIzAmICIgJiAkwCMAFRAVABjQFLAS0BjQEtASoBzwHKAXEBzwFxAVEBMAEWAXUBMAF1AXcBTQF1ARYBTQEWARUBTQF6AXUBcQFvAXMBbQGLAUsBbQFLAY0BewFRAXcBdwF1AXoBdwF6AXsBsAF6AU0BwgFvAXEBBwLKAc8BVQHTAVEBVQFRAXsBBwIFAsoB0wHPAVEByQHOAU0ByQFNAUsBBQLKAXEBBQJxAcoBDAINAlUBDAJVAXsB7QGwAU0BAQIDAosBAQKLAW0BDQIHAtMBDQLTAVUBCQLtAU0BCQJNAc4BBwLPAdMBAwIJAs4BAwLOAckB7wHxAXoBewF6AfEBewHxAQwC7QHvAXoB7QF6AbABDALxAQ0CCQINAu8BCQLvAe0BDQLxAe8BwgHKAQUCygHCAXEBAQIFAkQCAwIBAkQCAwJEAjsCBQJGAkQCBQIHAkoCBQJKAkYCBwINAj0CBwI9AkoCRAI9AjsCPQJSAjsCRgJKAj0CRgI9AkQCCQJSAj0CAwI7AkQCOwJSAgkCOwIJAgMCBQL/ASgCBQLrAf8B6wEFAsABngFvAa4BngGuAcABzwPWA58DCgT6A/ED+gPwA/ED8QP3AwQE8QMEBAoEBAT3A+gDzwMEBOgDzwPoA9YD/gLBArwCegJ8AjkCXgJOAjkClAFfAbgBlAG4AfsBlAH7ARECcgJ+ArYCcgK2ArQCtAK2AvMCtALzAgUDBQPzAg4DBQMOAwIDDgMUA/MC8wK2AqoCagL7ASsC5QG8ASsCZAG8AeUBZAGoAV8BZAFfATsB7wL+AvEC8QL+ArwCvALBAqACvAKgAnoCXgI5AnwCCwAJABMACwATABUAXwFdAcQAXwHEAMgAXwGUAV0BXQGUAYUBhQGUARECfgJyAhECfgIRAvsBtAIFAwIDFAMOAwIDFAMCAw4DDgPzAusC6wLzAqoCagKqArYC+wHlASsCqAFkAeUBqAHlAfsBCgFkATsBCgE7AcgAyAA7AV8BCAHsAMgACAHIAMQAIAJIAi0CIAItAhMC8wGPAX0BfQGPARoBfQEaAQQBBAEaAaMAfwBXAFQALgFJAXEBUQFTAVABxgHQAaABxgGgAZ4BbwGeAXEBUwEYAVABFQH8APoAEgEoASoB/gAVARYBbgBwACYA9gDUALUA9gC1ANIA1gB0AIkANwBAADgA1ADWAIkANwAeAA8ANwAPAEAAbgAmADQAFgA3ADgAFgAeADcA1ACJALUA+AARAdQAfwCTAFcAowC7AJMAowCTAH8AuwCjABoBuwAaATIBnQBuAIcAJAARACIAJAAiADAACQARACQACQALAAUACQAFAAMABQALAA8AgwDsAK8AAwAFAAEAAwABAAAA+gDYABEBJgBwAHIAJgByAD4AMgEaAY8BnwBwAG4AnwBuALMAngHAAcYBDgH4ANQADgHUAPYA1wLIArAC1wKwAqgCEQH4ABIBiwHEAUsBAwLEAYsBPQINAgkCjwHzARMC+gARAS0BJgATADQAEwAmABUAbgCdALMA5wDAAKsAwADnACABcgBwAJ8AWwEIASABCAFbATkBIgHsAAgBIgEIATkBswDOAJ8AzADwACQB2ACLAHQALQITAvMB2AB0ANYA1ADYANYASAJCAoICSAKCAoQCQgJQAoACQgKAAoICNwJcAlAC9QE5Ak4C9QFOAvkBOABAAHQAvgBYALwApgF/Ad8BtgGmAd8BtgHfARECvgC8AB4BJgI3AlACUAJcAnQCUAJ0AoACiQB0AEAAKAJCAkgCKAJIAiACQgIoAiYCJgIoAv8BJgL/AekBJgLpAf8B5ACmAJQA5ACUAKUALwIPAtgBLwLYAQ8CDwLiADIBDwIyAdgBHAHkAKUAHAGlAOIAhAJ2AlQCdAJcAogCKAESAfgAKAH4AA4BXAL9AVoCugFhATkBugE5AfkBqQBYAL4A+QE5AbYB+QG2ARECgQE1AX8BgQF/AaYBBgGpAL4ANQEGAb4ANQG+AH8BWwG2ATkBWwGBAaYBWwGmAbYBtQCJAHIAnwDSALUA9ADSAJ8A9ACfANAA9ADQAAwBYQFlASQB3wF/AfUBEQLfAfUBWgKIAlwCFQK0ARwBdgKKAlYCLwJUAlYCtAFZAeQAtAHkABwBgAKwAqYCgAKmAoICggKmAoQCWgKGAogCiAKiAnQCWQEzAeUAWQHlAOQAdAKiAqgCdAKoArACdAKwAoACNwL9AVwC8AAkAWUB8ABlASQB7AAiAWEB7ABhASQBYQEiATkBtQByAJ8AWwEgAYEBcgCJAD4AIAE1AYEBQAA2AD4AQAAPADYAQAA+AIkA5wAGATUB5wA1ASABqwCpAAYBqwAGAecAqQCrAFwAqQBcAFgAzACdAK8AzACvAPAA8wETAi0C2APdA+IDaQNOA3MDcwOHA5MDzQPHA90DzQPdA9gDqwOHA8ADkwOHA6sDvQPNA9gDvQPYA8ADTgNGAyoDrwDsACQBrwAkAfAAlgHjAWcBYQG6AZYBYQGWAWUBZwEkAWUBZwFlAZYBzAAkAWcBzABnASYBlgG6ARkClgEZAuMBGQK6AfkBfwG+AB4BfwEeAfUBEQL1AfkB/QHnARkCiQG+AZgBiQGYAUMBTgIZAvkBQwGYAWsBQwFrAfYATgJaAhkC9AAMAYkB9ACJAUMB9gDSAPQA9gD0AEMBGQJaAv0BTgKGAloCEQHYANQAGQLnAWcBGQJnAeMBvgH/AekBvgHpAZgBmgFrAZgBmgGYAekBawGaAUUBRQGaAZwBbwFHAUUBbwFFAZwBbwEoAUcBKAFvAXEBKAFxAS4BSQEuAXEBVAJIAoQCVAItAkgCBQIBAkcBBQJHAcIBwgFHAW8BbwFHAXMBLQJUAg8CLQIPAhMC2AGPARMC2AETAg8CMgGPAdgB4gC7ADIBuwDiAKUAuwClAJMAkwClAJQAkwCUAFcAUgBUAEQAUgBEAEMARQEOAfYARQH2AGsBRwEoAQ4BRwEOAUUB2AD6AIsAAQJtAUcBjQFzAUcBjQFHAW0BKgEuAXMBKgFzAY0BKAEuASoB+gAtAUsBSwHEAckBAwLJAcQB/QE3AiYCZwFpASYB5wGsAWkB5wFpAWcB5wH9AawBnQCFAK8AhQCDAK8AHAAhABsAHAAgAC4AOgCBAF4AmABeAIEAmACBAK0AgwBCACwAgwBJAEIAhQBsAEkAhQBJAIMAnQCHAIUAhQCHAGwAnQDMALMAswDMAM4AzgDMACYBzgAmAQwBDAEmAWkBDAFpAawBDAGsAYkB/QG+AYkB/QGJAawBvgH9ASYCvgEmAv8BHAAuACEASwAwAC4ASwAuACAAZwBmAGsAZwBrAGwAbABrALEAbACxAPIA8gCxAEEB8gBBAYcBhwFBAR4ChwEeAiQCJAIeAmwCbAKuAqwCrAKuAuECbABLACAAhwBuAEsAhwBLAGwAAgMOAwYDAgMGAwMD7gBsAPIAbADuAMoAbADKAGcAgwAsAGcAUAJCAiYCIAITAgcC8wHWAQcC8wEHAhMC1gHzAX0BBAGjAKEAoQCjAH8AoQB/AH0AfQB/AFQAfQBUAFIA/wMPBAgE/wMIBPUDswPcA8kDswPJA4sDHAQeBBoEHAQaBBkEmQOzA4sDSgNtA3cDFwQcBBkEFwQZBBMEDwQXBBMEDwQTBAgEaQODA4kDugLjAtECzAL1AuMCzALjAroC2QL1AswCRgM8AyADIAMqA0YDKgMgA9cCKgPXAs8CnQJ2ApsC9QIiAy4D0QLjAjID0QIyAzgDMgPjAvUCMgP1Ai4DdgKdAooCGgM+AxYDyALKAqYCyAKmArAC1wIgAxYD1wIWAxADGgMYAz4D+gLZAsoC+ALIAsoC+ALKAsgCFgM+AxgDEgPZAvoCIgNAA0IDyALXAvgCFgPIAtcCFgPXAhAD+ALXAsgC+gL4AsgCGAMaA8gCIgMSAxwDHAMSA/oC+gLKAsgC+gLIAvgC2APiA+oDwAPYA+oDwAPqA+QDkQKTAmUCkQKKAroCkwJnAlgCkwJYAmUCTgNpAzwDTgM8A0YDMQJYAjMCMQIzAhcCMwHaASICMwEiAhoC2gEXAjMC2gEzAiIC2gPAA+QD2gPkA+4DuAOrA8ADuAPAA9oDoQOTA6sDoQOrA7gDgwNzA5MDgwOTA6EDaQNzA4MDugKKAp0CugKdAswCzAKdApsCzAKbAtkCFgMYA8gCIgMcA0AD+gIaAxwDGAMcAxoDQAMcAz4DHAMYAz4D+gLIAhoDQAMiA0IDFgMgAxoDGgM8AxgDQAM+AzwDQAM8A0gDPgMYAzwDSgMiA0ADmwKmAsoCIAM8AxoDIgP1AhID9QLZAhIDmwLKAtkCSANKA0ADSANrA20DbQNrA5cDbQOXA5kDmQOXA6MDmQOjA7EDUgMyAy4DYwM4AzIDYwMyA1IDeQNEAzgDeQM4A2MDhQNQA0QDhQNEA3kDnQNWA1ADnQNQA4UDpQNcA1YDpQNWA50DrQNeA1wDrQNcA6UDtQNgA14DtQNeA60DtgNhA2ADtgNgA7UDsQOjA8IDsQPCA98D3wPCA/MD3wPzA/0D/QPzA+YD/QPmAw0EEQQVBA0EEQQNBOYDFQQRBAsEFQQLBB0EdwFRATABFQH6AEsBFQFLAU0BcQFzAS4BVABXAFYAVABWAEQAUABPAE0AUABNAHsAPABhACgAWABcAFkAvABYAKcAVwCUAFYA')));
  face.computeVertexNormals();skin.vertexColors=true;skin.side=T.DoubleSide;
  const tone=[],coords=face.attributes.position;
  for(let i=0;i<coords.count;i++){
    const x=coords.getX(i),y=coords.getY(i),z=coords.getZ(i);
    const mouth=Math.exp(-((x/.149)**4+((y-.609)/.033)**2));
    const stubble=.38*Math.max(0,Math.min(1,(.716-y)*13))*Math.max(0,Math.min(1,(z-.018)*8));
    const socket=.3*Math.exp(-(((abs(x)-.149)/.129)**2+((y-.922)/.067)**2));
    const shade=1-stubble-socket-.38*Math.max(0,Math.min(1,(y-.891)*4));
    tone.push(shade,shade-.38*mouth,shade-.29*mouth);
  }
  face.setAttribute('color',new Position(new Float32Array(tone),3));mesh(faceMount,face,skin);
  faceMount.scale.setScalar(.644);
  const lashes=mat(0x34241e),eye=mat(0xf0d9c7),iris=mat(0x2c1c16);
  for(const s of [-1,1]){
    orb(faceMount,.135,.095,.129,eye,s*.145,.905,.33);
    orb(faceMount,.061,.055,.028,iris,s*.144,.894,.391);
    cord(faceMount,[[s*.051,.962,.445],[s*.14,.991,.435],[s*.231,.961,.372]],.016,lashes);
  }
  // Curved profile surfaces for a cotton jacket, sleeves, straw hat and net.
  function sewn(parent,profile,material,fold=0){
    const surface=batch(),rail=new T.CatmullRomCurve3(profile.map(([y,w,d])=>v(w,y,d||w)));
    surface.surface(52,profile.length*4,(a,t)=>{
      const {x,y,z}=rail.getPoint(t),u=a*tau,k=fold*(sin(14*u+y*.77)*.57+.41*cos(24*u-3*y)+.43*sin(9*u+15*y));
      return [v((x+k)*sin(u),y,(z+k)*cos(u)),tint(color(0xffffff),.95+k*5)];
    });
    const m=material.clone();m.vertexColors=true;m.side=T.DoubleSide;return surface.mount(parent,m);
  }
  sewn(keeper,[[-1.164,.03],[-1.155,.495,.292],[-1.103,.546,.303],[-.66,.586,.357],[-.33,.647,.36],[-.15,.678,.326],[-.012,.628,.29],[.061,.424,.26],[.105,.296,.241],[.224,.258,.231]],suit,.013);
  cord(keeper,[[0,.095,.27],[0,-.251,.364],[0,-.61,.366],[0,-1.154,.309]],.023,seam);
  cord(keeper,[[.01,.095,.272],[.01,-.251,.37],[.01,-.61,.374],[.01,-1.154,.328]],.01,iron);
  for(const s of [-1,1]){
    const sleeve=node(keeper,s*.583,-.053,0);
    sleeve.rotation.set(-.46,0,s*.209);
    sewn(sleeve,[[-.85,.127],[-.78,.182],[-.71,.207],[-.652,.184],[-.446,.182],[-.226,.213],[-.073,.205],[.046,.16],[.088,.051]],suit,.015);
    box(keeper,.238,.254,.024,.01,seam,.325*s,-.39,.31).rotation.y=.28*s;
    box(keeper,.252,.075,.042,.011,suit,.325*s,-.288,.332).rotation.y=.28*s;
    cord(keeper,[[s*.725,-.738,.341],[s*.65,-.725,.442],[s*.499,-.614,.573],[s*.267,-.468,.632]],.123,leather);
    orb(keeper,.289,.258,.242,leather,s*.716,-.726,.345);
    orb(keeper,.211,.267,.166,leather,s*.214,-.434,.66);
  }
  const handheld=node(keeper,.016,-.415,.692);
  handheld.rotation.set(-.286,-.152,-.095);
  box(handheld,.283,.482,.045,.019,iron,0,0,0);
  disk(handheld,.036,.012,shade,-.085,.17,.026);
  for(const s of [-1,1])for(let i=0;i<4;i++){
    orb(handheld,.121,.047,.081,leather,s*.142,-.114+i*.048,.022);
  }
  const straw=paint(768,148,(c,w,h)=>{
    c.fillStyle='#d9ad6f';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=9){
      c.fillStyle=random()>.56?'#eacab0':'#a87539';c.fillRect(x+(y%8?3:0),y,6,2);
    }
  });
  const hat=new T.MeshStandardMaterial({map:straw,roughness:.88,side:T.DoubleSide});
  const gauze=paint(640,224,(c,w,h)=>{
    c.fillStyle='#17221d2a';c.fillRect(0,0,w,h);
    c.fillStyle='#1b282668';
    for(let x=0;x<w;x+=5)c.fillRect(x,0,.9,h);
    for(let y=0;y<h;y+=5)c.fillRect(0,y,w,.9);
  });
  const veil=new T.MeshStandardMaterial({map:gauze,transparent:true,opacity:.74,depthWrite:false,side:T.DoubleSide,roughness:.87});
  drum(hood,.509,.478,.623,veil,0,.281,0,64);
  drum(hood,.482,.369,.079,seam,0,-.056,0,54);
  drum(hood,.48,.486,.025,strap,0,-.025,0,54);
  for(const s of [-1,1])cord(hood,[[s*.47,.627,.181],[s*.46,.356,.178],[s*.438,-.028,.169]],.012,strap);
  drum(hood,.575,.614,.045,hat,0,.607,0,60);
  drum(hood,.372,.582,.084,hat,0,.663,0,60);
  drum(hood,.34,.375,.189,hat,0,.79,0,60);
  drum(hood,.372,.38,.057,strap,0,.739,0,60);
  drum(hood,.262,.34,.045,hat,0,.902,0,60);
  // The alert, trend and label are illustrations; no live data or device access.
  const phone=node(group);

  box(phone,1.303,2.54,.138,.065,silver,0,0,0);
  box(phone,1.291,2.53,.12,.059,shade,0,0,.02);
  for(const y of [.56,.29])box(phone,.026,.202,.059,.009,tin,-.657,y,0);
  box(phone,.026,.346,.059,.009,tin,.657,.436,0);
  const screen=paint(432,864,(c,w,h)=>{
    function panel(x,y,b,d,r,fill){
      c.fillStyle=fill;c.beginPath();c.roundRect(x,y,b,d,r);c.fill();
    }
    const grad=c.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#124038');grad.addColorStop(1,'#071e26');
    panel(0,0,w,h,29,grad);panel(148,18,136,31,22,'#031113');
    panel(333,21,46,19,5,'#d3f6df');panel(379,25,4,10,2,'#d3f6df');
    for(let i=0;i<4;i++)panel(44+9*i,36-5*i,6,4+5*i,2,'#d3f6df');
    panel(141,830,151,9,5,'#e1fff6');
    panel(39,94,125,9,5,'#cef2e0');panel(39,119,82,8,4,'#7ba99c');
    // Tiny cut honeycomb mark in the header.
    for(const [x,y] of [[356,96],[387,96],[371,123]]){
      c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+15*sin(i*PI/3),y+15*cos(i*PI/3));
      c.closePath();c.strokeStyle='#ffd273';c.lineWidth=4;c.stroke();
    }
    panel(22,176,388,425,27,'#0e2c35');
    panel(47,204,30,20,7,'#54ffce');panel(92,209,108,9,4,'#77b8aa');
    for(let y=257;y<554;y+=59)panel(48,y,330,2,1,'#2c4e51');
    for(let x=48;x<392;x+=66)panel(x,257,2,239,1,'#2c4e51');
    for(let i=0;i<56;i++){
      const a=10+44*abs(sin(i*.521)*sin(i*1.34));
      panel(48+i*6,544-a*.5,4,a,2,'#58af9f');
    }
  });
  mesh(phone,new T.PlaneGeometry(1.218,2.419),new T.MeshBasicMaterial({map:screen,transparent:true}),0,0,.083);
  const message=paint(440,158,(c,w,h)=>{
    c.fillStyle='#fff7dd';c.beginPath();c.roundRect(0,0,w,h,27);c.fill();
    c.fillStyle='#dd601c';c.beginPath();c.arc(67,79,44,0,tau);c.fill();
    c.fillStyle='#fff';c.fillRect(61,51,12,35);c.beginPath();c.arc(67,99,7,0,tau);c.fill();
    c.fillStyle='#395950';c.fillRect(136,53,142,13);c.fillRect(136,86,97,10);
    c.lineWidth=7;c.strokeStyle='#447366';c.beginPath();c.roundRect(311,49,84,60,7);c.stroke();
    c.beginPath();c.moveTo(313,51);c.lineTo(353,81);c.lineTo(394,51);c.stroke();
  });
  const badge=mesh(phone,new T.PlaneGeometry(1.117,.401),new T.MeshBasicMaterial({map:message,transparent:true}),0,-.761,.113);
  const graph=[[0,.08],[.12,.21],[.182,.105],[.26,.23],[.36,.188],[.415,.384],[.51,.09],[.56,.23],[.646,.124],[.717,.331],[.764,.279],[.826,.42],[.92,.317],[1,.536]];
  const chart=cord(phone,graph.map(([x,y])=>[(x-.5)*.914,y-.17,.102]),.014,mint);
  const lastDot=disk(phone,.036,.018,glow,.458,.366,.108);
  const packet=disk(group,.075,.061,glow,0,0,0);
  const radio=[.115,.2,.292].map(r=>{
    const o=mesh(receiver,new T.TorusGeometry(r,.013,6,18,1.44),mint,.495,1.037,.018);
    o.rotation.z=-.2;return o;
  });
  const smooth=(a,b,x)=>{
    const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u);
  };
  function place(o,x,y,z,s,rx,ry,rz=0){
    o.visible=s>.052;o.scale.setScalar(Math.max(.001,s));
    o.position.set(x,y,z);o.rotation.set(rx,ry,rz);
  }
  function pointAt(part,x,y,z){
    focus.set(x,y,z).multiply(part.scale).applyQuaternion(part.quaternion).add(part.position);
  }
  function tick(t,phase=(t%9)/3){
    const p=(phase%3+3)%3;
    const b=smooth(.83,1.14,p)-smooth(1.80,2.16,p);
    const c=smooth(1.80,2.16,p)-smooth(2.79,3,p),a=1-b-c;
    const pulseTime=p*tau;
    const sway=sin(pulseTime);
    place(hive,-.355*a-1.125*b-1.24*c,.144*a+.932*b+.89*c,-.348*a-.93*b-c,a+.406*b,.22,-.4+.045*sway);
    field.visible=a>.14;field.scale.setScalar(Math.max(.001,a));
    if(hive.visible)fly(p);
    place(mic,-.831-.39*a-.51*c,-.397-1.22*(1-b),.342,.889*b,.08,.22+.087*sway,-.044);
    place(receiver,.96*a+.729*b-.894*c,-.19*b-.69*c-1.12*a,-.45*a+.018*b-.43*c,b+.584*c,.128,-.26+.038*sway);
    receiver.scale.multiplyScalar(Math.max(.001,1-smooth(2.04,2.335,p)));
    // Clear the keeper before the hive returns to the same side of the stage.
    const readout=smooth(2.068,2.365,p)*(1-smooth(2.689,2.817,p));
    place(keeper,-.773,.061,-.49,1.04*c*readout,.034,.156+.042*sway);
    hood.rotation.set(.194+.089*readout+.03*sway,.071+.035*sway,.033);
    handheld.rotation.x=-.34+.059*sway;
    const arrive=smooth(2.225,2.437,p);
    const ring=sin((p-2.33)*tau*9)*Math.exp(-Math.max(0,p-2.33)*11)*arrive;
    place(phone,.687+.713*(1-c),-.041+.036*sway,.352,1.057*c,.036,-.182+.07*sway,-.063+.041*ring);
    badge.visible=arrive>.01;badge.material.opacity=arrive;badge.position.y=-.973+.195*arrive+.052*ring;
    chart.visible=p>2.025;
    const progress=smooth(2.025,2.43,p);
    lastDot.visible=progress>.95;
    chart.geometry.setDrawRange(0,Math.floor(progress*24)*7*6);
    rec.material.color.setHex(cos(pulseTime*3)>.2?0xff3a21:0xffad67);
    for(const [i,band] of monitor.entries()){
      band.scale.y=.021+.43*abs(sin(.447*i-pulseTime*2)*sin(.837*i+pulseTime*3));
    }
    for(const [i,bar] of link.entries()){
      bar.visible=b>.68;bar.scale.y=b*(.04+.32*abs(sin(.84*i-pulseTime*3))*sin(PI*i/7));
    }
    pulse.forEach((o,i)=>{
      const f=(p*2+i/3)%1;
      o.scale.setScalar(.88+.834*f);o.material.opacity=.91*(1-f);
    });
    radio.forEach((o,i)=>o.visible=p>1.57&&p<2.59&&(p*3%1)>i*.24);
    const send=smooth(1.975,2.268,p);
    packet.visible=send>0&&send<1;
    packet.position.set(-.603+.94*send,-.088-.706*send+.21*sin(PI*send),.772);
    if(p<1)pointAt(hive,.035,-.64,.73);
    else if(p<2)pointAt(receiver,0,.136,.43);
    else if(send<1)focus.copy(packet.position);
    else pointAt(phone,-.379,-.771,.134);
  }
  tick(0);
  return {group,tick,focus};
};
