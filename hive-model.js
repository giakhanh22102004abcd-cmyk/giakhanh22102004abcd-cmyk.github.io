/* Procedural honeybee. The animated audio bars are illustrative. */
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
  const body=batch(),eyes=batch(),hair=batch(),wax=batch(),bars=batch();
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
  const belly=egg(body,abdomen,ar,(t,a)=>tint(band(t)?black:gold,.68+.27*cos(a)),-.17,100,32);
  fuzz(crown,head,hr,850,.036,()=>random()<.4?gold:black,.055);
  fuzz(chest,thorax,tr,5100,.077,()=>random()<.22?color(0x704522):honey);
  fuzz(belly,abdomen,ar,3200,.035,(t)=>band(t)?color(0x433329):color(0xf6b456),-.17);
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
  group.add(bee);bee.rotation.y=.32;
  // Honeycomb cell walls and recessed amber interiors.
  const radius=.199;
  for(let j=-3;j<=3;j++)for(let k=-5;k<=5;k++){
    const x=radius*sqrt(3)*(k+j*.5),z=radius*1.5*j;
    if((x/1.43)**2+(z/1.04)**2>1)continue;
    const depth=.18+.17*random(),light=(.76+.3*random())*(1-.56*Math.exp(-1.2*x*x-2.7*z*z));
    const rings=[[1,-1.047,0x75401b],[1,-.66,0xc9802a],[.95,-.633,0xffbf47],[.837,-.637,0xffd96a],[.79,-.684,0xc17818],[.75,-.64-depth,0x7b3609],[0,-.65-depth,0x9c480d]];
    wax.surface(rings.length-1,6,(t,u)=>{
      const [r,y,h]=rings[Math.round(t*(rings.length-1))],a=tau*u+PI/6;
      return [v(x+r*radius*cos(a),y,z+r*radius*sin(a)),tint(color(h),light)];
    });
  }
  wax.mount(group,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.49}));
  // Vertical bars follow the front edge, so the sound graphic rotates with the model.
  const count=47,centers=[];
  for(let i=0;i<count;i++){
    const a=(i/(count-1)-.5)*2.02;
    const x=1.66*sin(a),z=1.306*cos(a),y=-.80;
    centers.push(y);
    bars.surface(1,5,(t,u)=>[v(x+.016*cos(u*tau),y+.10*(2*t-1),z+.016*sin(u*tau)),color(0x61ffe0)]);
  }
  const wave=bars.mount(group,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),true);
  const pos=wave.geometry.attributes.position;
  function tick(t){
    wings.forEach((w,i)=>{w.rotation.z=(i ? .03 : -.09)+.022*sin(4*t+i*.29)+.042*pow(.5+.5*sin(2.3*t),10)*sin(37*t);});
    for(let i=0;i<count;i++){
      const h=.019+.15*abs(sin(.46*i+2.4*t)*cos(.71*i-3*t))*(.77+.23*sin(.37*i-t));
      for(let j=0;j<12;j++)pos.setY(i*12+j,centers[i]+(j<6?-h:h));
    }
    pos.needsUpdate=true;
  }
  tick(0);group.rotation.x=.20;
  return {group,tick};
};
