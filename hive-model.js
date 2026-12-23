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
  const body=batch(),eyes=batch(),hair=batch(),wax=batch();
  const black=color(0x271b15), gold=color(0xd79030), honey=color(0xffbd3c);
  function egg(b,p,r,c,slant=0,n=16,m=20){
    function at(t,a){
      const u=-cos(t*PI),w=sin(t*PI);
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
      const side=v(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(.004);
      const pigment=tint(shade(t,a),(.55+.72*random())*(.85+.35*normal.y));
      const start=hair.point(q.clone().sub(side),tint(pigment,.53));
      hair.point(q.clone().add(side),pigment);hair.point(tip,tint(pigment,1.35));
      hair.indices.push(start,start+1,start+2);
    }
  }
  // Dark chitin head, golden thorax and six softly ridged abdominal segments.
  const head=v(-.83,.135,0),hr=v(.33,.35,.35);
  const thorax=v(-.22,.21,0),tr=v(.47,.425,.406);
  const abdomen=v(.695,.055,0),ar=v(.725,.367,.371);
  const crown=egg(body,head,hr,black,.055);
  const chest=egg(body,thorax,tr,(t,a)=>tint(gold,.58+.2*cos(a)));
  const band=t=>{const u=(1-cos(PI*t))*.5;return u>.88||((u*5.6+.15)%1)>.54};
  const belly=egg(body,abdomen,ar,(t,a)=>tint(band(t)?black:gold,.68+.27*cos(a)),-.17,54,16);
  fuzz(crown,head,hr,370,.036,()=>random()<.4?gold:black,.055);
  fuzz(chest,thorax,tr,1900,.077,()=>random()<.22?color(0x704522):honey);
  fuzz(belly,abdomen,ar,1140,.035,(t)=>band(t)?color(0x433329):color(0xf6b456),-.17);
  for(const s of [-1,1]){
    egg(eyes,v(-.94,.17,.26*s),v(.165,.24,.116),color(0x120f0d),.048);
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
  const wings=[];
  for(const s of [-1,1]){
    const pivot=new T.Group();pivot.position.set(-.28,.53,s*.21);
    const film=batch(),veins=batch();
    for(const rear of [false,true]){
      const pt=(u,t)=>{
        const w=pow(Math.max(0,sin(PI*u)),.55)*(.16+.15*u)*t;
        const k=rear ? .78 : 1;
        return v((1.43*u-w*.45)*k,(.73*u+w+.08*sin(PI*u))*k-(rear ? .18*u : 0),s*(.29*u-.38*w+.048*sin(PI*t)));
      };
      film.surface(28,8,(u,t)=>[pt(u,t*2-1),color(0xc2e6ec)]);
      const vein=(a,b,c,d,r)=>{
        const points=Array.from({length:10},(_,i)=>pt(a+(b-a)*i/9,c+(d-c)*i/9));
        tube(veins,points,points.map(()=>r),color(0x946636),4);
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
    film.mount(pivot,new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.47,roughness:.21,depthWrite:false}));
    bee.add(pivot);wings.push(pivot);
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
  const amber=mat(0xbb6125),oil=mat(0xfbc665);
  const wood=paint(512,192,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#ab5223');grad.addColorStop(.2,'#ffc46d');grad.addColorStop(.9,'#cc702e');grad.addColorStop(1,'#8e3812');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<165;i++){
      const y=random()*h,x=random()*w;
      c.beginPath();c.moveTo(x-w,y);c.bezierCurveTo(x*.6,y+22,x,y-13,x+w,y+5);
      c.lineWidth=1+random()*2;c.strokeStyle=i%2?'#ffe29222':'#6c30131c';c.stroke();
    }
  });
  const oak=new T.MeshStandardMaterial({map:wood,roughness:.78});
  const hive=node(group);
  // Stacked wooden supers, folded metal roof, landing board and recessed entrance.
  for(const x of [-.56,.56])for(const z of [-.35,.35])box(hive,.21,.24,.20,.025,amber,x,-.98,z);
  box(hive,1.71,.135,1.43,.034,oak,0,-.835,.12);
  box(hive,1.66,.04,1.39,.015,amber,0,-.91,.12);
  box(hive,1.45,.22,1.02,.015,dark,0,-.67,-.09);
  for(const s of [-1,1])box(hive,.255,.21,1.12,.018,oak,.61*s,-.67,0);
  box(hive,1.47,1.46,1.03,.016,dark,0,.14,-.02);
  for(const y of [-.36,.11,.58]){
    box(hive,1.50,.451,1.1,.025,oak,0,y,0);
    for(const s of [-1,1]){
      box(hive,.03,.097,.45,.014,amber,s*.75,y+.01,0);
      box(hive,.076,.083,.52,.022,oil,s*.75,y+.061,0);
      for(const dy of [-.11,.11])disk(hive,.024,.016,dark,.673*s,y+dy,.55);
    }
  }
  box(hive,1.57,.078,1.12,.013,amber,0,.842,0);
  box(hive,1.72,.145,1.31,.032,silver,0,.937,0);
  box(hive,1.755,.064,1.35,.018,chalk,0,1.007,0);
  // Individual cell bevels catch the light independently of the face boards.
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    if(abs(k+j)>1)continue;
    const r=.19,x=r*sqrt(3)*(k+j*.5),y=.11+r*1.5*j;
    const rings=[[1,.553,0x6e2d0e],[1,.636,0xe69019],[.92,.67,0xffed8c],[.80,.67,0xffcd36],[.75,.625,0xc2630b],[.7,.587,0x622908],[0,.576,j===0?0xb65705:0xff8f08]];
    wax.surface(rings.length-1,6,(t,u)=>{
      const [a,z,h]=rings[Math.round(t*(rings.length-1))],q=tau*u+PI/6;
      return [v(x+a*r*cos(q),y+a*r*sin(q),z),color(h)];
    });
  }
  wax.mount(hive,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.43}));
  const route=new T.CatmullRomCurve3([
    [0,-.66,.48],[.04,-.64,.87],[.49,-.57,1.18],[1.32,-.39,1.05],
    [1.58,.08,.96],[1.735,.59,.71],[1.55,.99,.7],[1.15,.73,.72],
    [1.28,.37,.92],[.99,-.07,1.08],[.52,-.32,1.13],[.12,-.62,.83],[0,-.66,.48]
  ].map(p=>v(...p)));
  const bees=[bee,bee.clone(),bee.clone()].map((insect,i)=>{
    hive.add(insect);
    return {insect,wings:insect.children.slice(0,2),direction:v(),scale:[1,.84,.67][i]};
  });
  function fly(phase){
    bees.forEach(({insect,wings,direction,scale},i)=>{
      const f=(phase*2+i*.343+.675)%1;
      route.getPoint(f,insect.position);
      route.getTangent(f,direction);
      const flight=sin(PI*f);
      insect.position.y+=flight*(sin(phase*tau*6+i)*.061-.13*i);
      insect.position.z+=flight*.11*i;
      insect.rotation.set(.07,Math.atan2(direction.z,-direction.x),-.24*direction.y,'YXZ');
      insect.scale.setScalar(scale*(.042+.209*flight));
      wings.forEach((wing,k)=>{
        wing.rotation.x=(k?1:-1)*(.54+.75*sin(phase*tau*17+i));
        wing.rotation.z=.09+.14*cos(phase*tau*17+i);
      });
    });
  }
  // A studio microphone with perforated grille, visible pick-up light and yoke.
  const mic=node(group);
  const grill=paint(384,192,(c,w,h)=>{
    c.fillStyle='#dbe7db';c.fillRect(0,0,w,h);
    c.fillStyle='#283638';
    for(let j=0;j<=22;j++)for(let i=0;i<40;i++){
      c.beginPath();c.arc((i+j%2*.5)*w/40,j*h/22,3.64,0,tau);c.fill();
    }
  });
  const meshwork=new T.MeshStandardMaterial({map:grill,roughness:.42,metalness:.26});
  drum(mic,.303,.305,.55,meshwork,0,.485,0,48);
  for(const [y,r1,r2] of [[.802,.25,.303],[.863,.15,.25],[.899,.05,.15]])drum(mic,r1,r2,.088,meshwork,0,y,0,48);
  drum(mic,.318,.318,.07,iron,0,.205,0);
  drum(mic,.31,.31,.04,mint,0,.162,0);
  drum(mic,.3,.276,.466,shade,0,-.086,0);
  drum(mic,.276,.185,.09,iron,0,-.36,0);
  disk(mic,.073,.03,iron,0,-.076,.288);
  const rec=disk(mic,.049,.032,flat(0xff493c),0,-.076,.31);
  cord(mic,[[-.411,.11,0],[-.411,-.33,0],[-.307,-.498,0],[0,-.56,0],[.307,-.498,0],[.411,-.33,0],[.411,.11,0]],.048,silver);
  for(const s of [-1,1])drum(mic,.098,.098,.213,brass,s*.367,.044,0).rotation.z=PI/2;
  drum(mic,.065,.084,.286,iron,0,-.713,0);
  drum(mic,.282,.411,.085,silver,0,-.871,0);
  drum(mic,.412,.412,.066,shade,0,-.937,0);
  // The moving envelope is procedural, not a recording or inferred colony status.
  const receiver=node(group);
  box(receiver,1.38,1.39,.64,.14,silver,0,0,0);
  box(receiver,1.30,1.30,.214,.099,iron,0,0,.258);
  box(receiver,1.18,.896,.11,.05,flat(0x082434),0,.126,.344);
  for(const side of [-1,1])box(receiver,.235,.09,.37,.03,shade,side*.43,-.71,0);
  for(let i=0;i<3;i++)disk(receiver,.039,.018,[mint,glow,silver][i],-.472+i*.132,-.46,.373);
  for(let i=0;i<6;i++)box(receiver,.036,.136,.024,.009,shade,.138+.076*i,-.46,.371);
  drum(receiver,.03,.038,.361,iron,.494,.834,-.024);
  drum(receiver,.042,.042,.077,glow,.494,1.025,-.024);
  const waveform=(parent,n,step,width,x,y,z)=>{
    const geo=new T.BoxGeometry(width,1,.021);
    return Array.from({length:n},(_,i)=>mesh(parent,geo,i%3?mint:snow,x+(i-(n-1)*.5)*step,y,z));
  };
  const monitor=waveform(receiver,17,.059,.038,0,.139,.42);
  const link=waveform(group,8,.058,.033,-.116,.076,.638);
  const pulse=Array.from({length:3},(_,i)=>{
    const o=mesh(mic,new T.TorusGeometry(.408,.018,6,30,1.65),flat(0x89ffdc),-.03,.51,.047);
    o.rotation.z=PI-.825;o.material.transparent=true;return o;
  });
  // A softly shaded keeper wearing a mesh veil, wide-brimmed hat and work jacket.
  const keeper=node(group);
  const suit=mat(0xf2ebce,.8),hat=mat(0xf5b844,.74),strap=mat(0x734e2c,.71);
  const veil=mat(0x183239,.7);
  const fabric=paint(256,128,(c,w,h)=>{
    c.fillStyle='#172c32';c.fillRect(0,0,w,h);
    c.fillStyle='#456461';
    for(let i=0;i<w;i+=5)c.fillRect(i,0,1,h);
    for(let i=0;i<h;i+=5)c.fillRect(0,i,w,1);
  });
  veil.map=fabric;
  drum(keeper,.57,.566,.079,iron,0,-.56,0);
  drum(keeper,.315,.567,.405,suit,0,-.33,0);
  drum(keeper,.32,.357,.077,hat,0,-.122,0);
  drum(keeper,.416,.302,.564,veil,0,.185,0);
  for(const s of [-1,1])cord(keeper,[[s*.34,.45,.22],[s*.31,.22,.2],[s*.245,-.103,.185]],.022,brass);
  drum(keeper,.56,.604,.054,hat,0,.48,0);
  drum(keeper,.347,.563,.095,hat,0,.544,0);
  drum(keeper,.319,.357,.187,hat,0,.679,0);
  drum(keeper,.347,.358,.063,strap,0,.615,0);
  drum(keeper,.236,.32,.069,hat,0,.804,0);
  cord(keeper,[[0,-.155,.341],[0,-.51,.552]],.013,strap);
  box(keeper,.148,.132,.036,.014,hat,.217,-.384,.43).rotation.set(-.52,.39,0);
  // The phone and report are a single local illustration; no device APIs.
  const phone=node(group);
  box(phone,1.32,2.51,.179,.087,silver,0,0,0);
  box(phone,1.30,2.49,.15,.073,shade,0,0,.032);
  const screen=paint(432,864,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#1c4e53');grad.addColorStop(1,'#061723');
    c.beginPath();c.roundRect(0,0,w,h,37);c.fillStyle=grad;c.fill();
    const line=(x,y,w,h,fill)=>{
      c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,h/2);c.fill();
    };
    line(148,18,136,31,'#04131c');
    line(140,818,152,10,'#e1fff6');
    c.fillStyle='#eafff4';c.beginPath();c.roundRect(25,99,382,278,32);c.fill();
    c.fillStyle='#0a343b';c.beginPath();c.roundRect(25,397,382,281,32);c.fill();
    for(let y=457;y<665;y+=59)line(56,y,318,2,'#345b60');
    line(37,727,115,15,'#4deec2');line(170,727,204,15,'#74a2a6');
    line(37,766,223,11,'#599296');
    // Bee emblem on the notification, with wings and alternating abdominal bands.
    c.save();c.translate(166,233);c.rotate(-.27);
    c.lineWidth=11;c.strokeStyle='#0f3036';c.fillStyle='#b8e9e4';
    for(const s of [-1,1]){
      c.beginPath();c.ellipse(s*47,-40,29,49,s*.57,0,tau);c.fill();c.stroke();
    }
    c.beginPath();c.ellipse(0,9,57,79,0,0,tau);c.fillStyle='#ffbe32';c.fill();c.stroke();
    c.clip();c.fillStyle='#122c32';c.fillRect(-58,-81,116,70);c.fillRect(-59,11,118,18);c.fillRect(-59,48,118,17);
    c.restore();
  });
  mesh(phone,new T.PlaneGeometry(1.206,2.368),new T.MeshBasicMaterial({map:screen,transparent:true}),0,0,.112);
  const badge=node(phone,.365,.565,.148);
  disk(badge,.355,.056,snow,0,0,0);
  disk(badge,.322,.074,flat(0xff531e),0,0,.021);
  box(badge,.077,.247,.044,.021,snow,0,.059,.077);
  disk(badge,.045,.046,snow,0,-.151,.078);
  const graph=[[0,.1],[.15,.27],[.3,.214],[.46,.46],[.56,.22],[.66,.31],[.77,.205],[.89,.477],[1,.55]];
  const chart=cord(phone,graph.map(([x,y])=>[(x-.5)*.87,y-.57,.132]),.023,mint);
  const lastDot=disk(phone,.044,.024,glow,.437,-.02,.14);
  const packet=disk(group,.075,.061,glow,0,0,0);
  const radio=[.148,.306,.464].map(r=>{
    const o=mesh(receiver,new T.TorusGeometry(r,.019,6,18,1.44),mint,.495,1.037,.018);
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
    place(hive,-.51*a-1.02*b-1.24*c,.068*a+.71*b+.89*c,-.28*a-.93*b-c,a+.51*b,.184,-.26+.073*sway);
    if(hive.visible)fly(p);
    place(mic,-.82-.39*a-.51*c,-.274-1.22*(1-b),.342,.98*b,.08,.22+.087*sway,-.044);
    place(receiver,.96*a+.729*b-.984*c,-.19*b-.69*c-1.12*a,-.45*a+.018*b-.43*c,b+.584*c,.128,-.26+.038*sway);
    place(keeper,-.94,.54,-.58,.95*c,.091,.43+.09*sway);
    const arrive=smooth(2.09,2.33,p);
    const ring=sin((p-2.33)*tau*9)*Math.exp(-Math.max(0,p-2.33)*11)*arrive;
    place(phone,.544+.82*(1-c),-.041+.036*sway,.352,1.018*c,.036,-.182+.07*sway,-.063+.041*ring);
    badge.scale.setScalar(.01+arrive*(1+.174*ring));
    chart.visible=arrive>.1;
    const progress=smooth(2.24,2.55,p);
    lastDot.visible=progress>.95;
    chart.geometry.setDrawRange(0,Math.floor(progress*24)*7*6);
    rec.material.color.setHex(cos(pulseTime*3)>.2?0xff3a21:0xffad67);
    for(const [i,band] of monitor.entries()){
      band.scale.y=.058+.592*abs(sin(.447*i-pulseTime*2)*sin(.837*i+pulseTime*3));
    }
    for(const [i,bar] of link.entries()){
      bar.visible=b>.68;bar.scale.y=b*(.04+.32*abs(sin(.84*i-pulseTime*3))*sin(PI*i/7));
    }
    pulse.forEach((o,i)=>{
      const f=(p*2+i/3)%1;
      o.scale.setScalar(.88+.834*f);o.material.opacity=.91*(1-f);
    });
    radio.forEach((o,i)=>o.visible=p>1.57&&p<2.59&&(p*3%1)>i*.24);
    const send=smooth(1.975,2.286,p);
    packet.visible=send>0&&send<1;
    packet.position.set(-.603+1.51*send,-.088+.575*send+.241*sin(PI*send),.772);
    if(p<1)pointAt(hive,.035,-.65,.63);
    else if(p<2)pointAt(receiver,0,.136,.43);
    else if(send<1)focus.copy(packet.position);
    else pointAt(phone,.365,.565,.25);
  }
  tick(0);
  return {group,tick,focus};
};
